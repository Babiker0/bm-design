import { getDb } from '../storage/db';
import { ProjectSettings } from '../types';
import { DesignElement } from '../types';

export interface ProjectRecord {
  id: string;
  name: string;
  project: ProjectSettings;
  elements: DesignElement[];
  updatedAt: number;
  deleted: boolean;
  thumbnail: string | null;
}

export async function saveProject(record: ProjectRecord): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO projects (id,name,data,thumbnail,createdAt,updatedAt,deleted)
     VALUES (?,?,?,?,?,?,?)
     ON CONFLICT(id) DO UPDATE SET name=excluded.name, data=excluded.data, thumbnail=excluded.thumbnail, updatedAt=excluded.updatedAt, deleted=excluded.deleted`,
    [record.id, record.name, JSON.stringify({ project: record.project, elements: record.elements }), record.thumbnail, record.project.createdAt, record.updatedAt, record.deleted ? 1 : 0]
  );
}

export async function loadProject(id: string): Promise<ProjectRecord | null> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT * FROM projects WHERE id=?', [id]);
  if (!row) return null;
  const parsed = JSON.parse(row.data);
  return {
    id: row.id,
    name: row.name,
    project: parsed.project,
    elements: parsed.elements,
    updatedAt: row.updatedAt,
    deleted: !!row.deleted,
    thumbnail: row.thumbnail,
  };
}

export async function listProjects(includeDeleted = false): Promise<ProjectRecord[]> {
  const db = await getDb();
  const rows: any[] = await db.getAllAsync(
    `SELECT id,name,data,thumbnail,createdAt,updatedAt,deleted FROM projects ${includeDeleted ? '' : 'WHERE deleted=0'} ORDER BY updatedAt DESC`
  );
  return rows.map((row) => {
    const parsed = JSON.parse(row.data);
    return {
      id: row.id,
      name: row.name,
      project: parsed.project,
      elements: parsed.elements,
      updatedAt: row.updatedAt,
      deleted: !!row.deleted,
      thumbnail: row.thumbnail,
    };
  });
}

export async function deleteProject(id: string, hard = false): Promise<void> {
  const db = await getDb();
  if (hard) await db.runAsync('DELETE FROM projects WHERE id=?', [id]);
  else await db.runAsync('UPDATE projects SET deleted=1 WHERE id=?', [id]);
}

export async function restoreProject(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE projects SET deleted=0 WHERE id=?', [id]);
}

export async function renameProject(id: string, name: string): Promise<void> {
  const db = await getDb();
  const row: any = await db.getFirstAsync('SELECT data FROM projects WHERE id=?', [id]);
  if (!row) return;
  const parsed = JSON.parse(row.data);
  parsed.project.name = name;
  await db.runAsync('UPDATE projects SET name=?, data=? WHERE id=?', [name, JSON.stringify(parsed), id]);
}

export async function copyProject(id: string): Promise<string | null> {
  const rec = await loadProject(id);
  if (!rec) return null;
  const newId = `${id}-copy-${Date.now()}`;
  rec.project.id = newId;
  rec.project.name = rec.project.name + ' Copy';
  rec.project.createdAt = Date.now();
  rec.project.updatedAt = Date.now();
  await saveProject({ ...rec, id: newId, deleted: false });
  return newId;
}
