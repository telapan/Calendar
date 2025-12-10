import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { AppData } from '@/types';

export const revalidate = 0;

const KEY_MAP: Record<string, keyof AppData> = {
  'calendar-events': 'calendarEvents',
  'todos': 'todos',
  'todo-lists': 'todoLists',
  'meals': 'meals',
  'grocery-items': 'groceryItems',
  'photos': 'photos',
  'albums': 'albums',
  'family-members': 'familyMembers',
};

type ParamsPromise = Promise<{ key: string }>;

const getKey = (param: string): keyof AppData | null => KEY_MAP[param] ?? null;

export async function GET(
  _request: NextRequest,
  context: { params: ParamsPromise }
) {
  const { key: keyParam } = await context.params;
  const key = getKey(keyParam);
  if (!key) {
    return NextResponse.json({ error: 'Invalid resource key' }, { status: 400 });
  }

  const data = await readDb();
  return NextResponse.json(data[key]);
}

export async function PATCH(
  request: NextRequest,
  context: { params: ParamsPromise }
) {
  const { key: keyParam } = await context.params;
  const key = getKey(keyParam);
  if (!key) {
    return NextResponse.json({ error: 'Invalid resource key' }, { status: 400 });
  }

  const payload = await request.json();
  const data = await readDb();

  (data as AppData)[key] = payload;
  await writeDb(data);

  return NextResponse.json(payload);
}


