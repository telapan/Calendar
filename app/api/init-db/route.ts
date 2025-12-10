import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import { createDefaultData } from '@/lib/defaultData';

export async function GET() {
  try {
    // Create the app_data table if it doesn't exist
    await sql`
      CREATE TABLE IF NOT EXISTS app_data (
        id INTEGER PRIMARY KEY,
        data JSONB NOT NULL
      )
    `;

    // Check if data exists
    const { rows } = await sql`SELECT id FROM app_data WHERE id = 1`;
    
    if (rows.length === 0) {
      // Insert default data
      const defaultData = createDefaultData();
      await sql`
        INSERT INTO app_data (id, data) VALUES (1, ${JSON.stringify(defaultData)})
      `;
      return NextResponse.json({ 
        success: true, 
        message: 'Database initialized with default data' 
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Database already initialized' 
    });
  } catch (error: any) {
    console.error('Database initialization error:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
