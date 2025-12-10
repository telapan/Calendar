import { promises as fs } from 'fs';
import path from 'path';
import { AppData } from '@/types';
import { createDefaultData } from '@/lib/defaultData';

const DB_PATH = path.join(process.cwd(), 'data/db.json');

async function ensureDirectory() {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
}

export async function readDb(): Promise<AppData> {
  await ensureDirectory();

  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw) as AppData;
  } catch (error: any) {
    if (error?.code === 'ENOENT') {
      const defaultData = createDefaultData();
      await writeDb(defaultData);
      return defaultData;
    }

    throw error;
  }
}

export async function writeDb(data: AppData): Promise<void> {
  await ensureDirectory();
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}


