import { useProjectStore } from '../state/projectStore';
import { saveProject } from '../projects/projectStorage';
import { addSnapshot } from '../recovery/snapshots';
import { saveSession } from '../recovery/session';
import { useSettingsStore } from '../state/settingsStore';

let timer: any = null;
let snapshotCounter = 0;

export function scheduleAutoSave(label = 'auto') {
  const delay = useSettingsStore.getState().autoSaveDelay;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => runAutoSave(label), delay);
}

export async function runAutoSave(label = 'auto') {
  const s = useProjectStore.getState();
  if (!s.project) return;
  const record = {
    id: s.project.id,
    name: s.project.name,
    project: { ...s.project, updatedAt: Date.now() },
    elements: s.elements,
    updatedAt: Date.now(),
    deleted: false,
    thumbnail: null,
  };
  await saveProject(record);
  await saveSession(s.project.id, { project: record.project, elements: record.elements, zoom: s.zoom, panX: s.panX, panY: s.panY, rotation: s.rotation });
  // periodic recovery snapshot every few saves
  snapshotCounter++;
  if (snapshotCounter % 5 === 0) {
    await addSnapshot(s.project.id, label, JSON.stringify({ project: record.project, elements: record.elements }));
  }
  useProjectStore.setState({ dirty: false });
}
