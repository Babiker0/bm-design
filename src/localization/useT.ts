import { useSettingsStore } from '../state/settingsStore';
import { strings, Lang } from './strings';

export function useT() {
  const lang = useSettingsStore((s) => s.language) as Lang;
  return (key: keyof typeof strings.ar) => strings[lang][key] ?? key;
}

export function useLang() {
  return useSettingsStore((s) => s.language) as Lang;
}

export function useTheme() {
  const mode = useSettingsStore((s) => s.theme);
  const resolved = mode === 'auto' ? 'dark' : mode;
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { getTheme } = require('../theme/colors');
  return getTheme(resolved);
}
