import { getDb } from '../storage/db';

export async function saveSession(projectId: string, data: any): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO sessions (id,projectId,data,updatedAt) VALUES (?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET projectId=excluded.projectId, data=excluded.data, updatedAt=excluded.updatedAt`,
    ['last', projectId, JSON.stringify(data), Date.now()]
  );
}

export async function loadSession(): Promise<{ projectId: string; data: any } | null> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT * FROM sessions WHERE id=?', ['last']);
  if (!row) return null;
  return { projectId: row.projectId, data: JSON.parse(row.data) };
}

export async function clearSession(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM sessions WHERE id=?', ['last']);
}
