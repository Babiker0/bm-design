import { getDb } from '../storage/db';

export async function addSnapshot(projectId: string, label: string, data: string): Promise<void> {
  const db = await getDb();
  const id = `${projectId}-${Date.now()}`;
  await db.runAsync('INSERT INTO recovery (id,projectId,label,data,createdAt) VALUES (?,?,?,?,?)', [id, projectId, label, data, Date.now()]);
  // trim to limit
  const rows: any[] = await db.getAllAsync('SELECT id FROM recovery WHERE projectId=? ORDER BY createdAt DESC', [projectId]);
  const limit = 20;
  if (rows.length > limit) {
    const toDelete = rows.slice(limit).map((r) => r.id);
    for (const d of toDelete) await db.runAsync('DELETE FROM recovery WHERE id=?', [d]);
  }
}

export async function listSnapshots(projectId: string): Promise<{ id: string; label: string; createdAt: number }[]> {
  const db = await getDb();
  const rows: any[] = await db.getAllAsync('SELECT id,label,createdAt FROM recovery WHERE projectId=? ORDER BY createdAt DESC', [projectId]);
  return rows;
}

export async function loadSnapshot(id: string): Promise<string | null> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT data FROM recovery WHERE id=?', [id]);
  return row ? row.data : null;
}
