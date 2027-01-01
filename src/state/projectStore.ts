import { create } from 'zustand';
import { DesignElement, ProjectSettings, HistoryEntry } from '../types';

interface ProjectState {
  project: ProjectSettings | null;
  elements: DesignElement[];
  selectedIds: string[];
  zoom: number;
  panX: number;
  panY: number;
  rotation: number;
  history: HistoryEntry[];
  historyIndex: number;
  dirty: boolean;

  setProject: (p: ProjectSettings | null) => void;
  setElements: (els: DesignElement[]) => void;
  addElement: (el: DesignElement) => void;
  updateElement: (id: string, patch: Partial<DesignElement>) => void;
  removeElements: (ids: string[]) => void;
  setSelected: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  clearSelection: () => void;
  setZoom: (z: number) => void;
  setPan: (x: number, y: number) => void;
  setRotation: (r: number) => void;
  pushHistory: (label: string) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  reset: () => void;
}

const MAX_HISTORY = 100;

const snapshot = (project: ProjectSettings | null, elements: DesignElement[]) =>
  JSON.stringify({ project, elements });

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: null,
  elements: [],
  selectedIds: [],
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  history: [],
  historyIndex: -1,
  dirty: false,

  setProject: (p) => set({ project: p, dirty: true }),
  setElements: (els) => set({ elements: els, dirty: true }),

  addElement: (el) => {
    set((s) => ({ elements: [...s.elements, el], dirty: true }));
    get().pushHistory('add element');
  },
  updateElement: (id, patch) => {
    set((s) => ({
      elements: s.elements.map((e) => (e.id === id ? ({ ...e, ...patch } as DesignElement) : e)),
      dirty: true,
    }));
  },
  removeElements: (ids) => {
    set((s) => ({ elements: s.elements.filter((e) => !ids.includes(e.id)), selectedIds: [], dirty: true }));
    get().pushHistory('remove elements');
  },
  setSelected: (ids) => set({ selectedIds: ids }),
  toggleSelect: (id) => set((s) => ({
    selectedIds: s.selectedIds.includes(id) ? s.selectedIds.filter((x) => x !== id) : [...s.selectedIds, id],
  })),
  clearSelection: () => set({ selectedIds: [] }),
  setZoom: (z) => set({ zoom: Math.max(0.1, Math.min(8, z)) }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  setRotation: (r) => set({ rotation: r }),

  pushHistory: (label) => {
    const s = get();
    const entry: HistoryEntry = { timestamp: Date.now(), label, snapshot: snapshot(s.project, s.elements) };
    const newHistory = s.history.slice(0, s.historyIndex + 1);
    newHistory.push(entry);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    set({ history: newHistory, historyIndex: newHistory.length - 1 });
  },

  undo: () => {
    const s = get();
    if (s.historyIndex <= 0) return;
    const prev = s.history[s.historyIndex - 1];
    const parsed = JSON.parse(prev.snapshot);
    set({ project: parsed.project, elements: parsed.elements, historyIndex: s.historyIndex - 1, dirty: true });
  },
  redo: () => {
    const s = get();
    if (s.historyIndex >= s.history.length - 1) return;
    const next = s.history[s.historyIndex + 1];
    const parsed = JSON.parse(next.snapshot);
    set({ project: parsed.project, elements: parsed.elements, historyIndex: s.historyIndex + 1, dirty: true });
  },
  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
  reset: () => set({ project: null, elements: [], selectedIds: [], zoom: 1, panX: 0, panY: 0, rotation: 0, history: [], historyIndex: -1, dirty: false }),
}));
