import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppSettings } from '../types';

const defaultSettings: AppSettings = {
  theme: 'dark',
  language: 'ar',
  recoveryCopies: 20,
  autoSaveDelay: 1500,
  gridEnabled: true,
  gridSize: 20,
  snapToGrid: true,
  snapToCenter: true,
  snapToEdges: true,
  rulersEnabled: true,
  guidesEnabled: true,
  measureDistances: false,
  undoLimit: 100,
};

interface SettingsState extends AppSettings {
  set: (patch: Partial<AppSettings>) => void;
  toggleTheme: () => void;
  toggleLanguage: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      ...defaultSettings,
      set: (patch) => set(patch),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      toggleLanguage: () => set({ language: get().language === 'ar' ? 'en' : 'ar' }),
    }),
    { name: 'bm-settings', storage: createJSONStorage(() => AsyncStorage) }
  )
);
