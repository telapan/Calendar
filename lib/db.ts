import { sql } from '@vercel/postgres';
import { AppData } from '@/types';
import { createDefaultData } from '@/lib/defaultData';

export async function readDb(): Promise<AppData> {
  try {
    const { rows } = await sql`SELECT data FROM app_data WHERE id = 1`;
    if (rows.length === 0) {
      const defaultData = createDefaultData();
      await writeDb(defaultData);
      return defaultData;
    }
    return rows[0].data as AppData;
  } catch (error: any) {
    // If table doesn't exist yet, return default data
    if (error?.code === '42P01') {
      return createDefaultData();
    }
    throw error;
  }
}

export async function writeDb(data: AppData): Promise<void> {
  await sql`
    INSERT INTO app_data (id, data) VALUES (1, ${JSON.stringify(data)})
    ON CONFLICT (id) DO UPDATE SET data = ${JSON.stringify(data)}
  `;
}
