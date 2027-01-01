export const palette = {
  // brand: white, blue, green
  white: '#FFFFFF',
  blue: '#2563EB',
  blueLight: '#60A5FA',
  blueDark: '#1E40AF',
  green: '#10B981',
  greenLight: '#34D399',
  greenDark: '#059669',
  // neutrals
  bgDark: '#0B1220',
  bgDark2: '#111A2E',
  surfaceDark: '#16203A',
  borderDark: '#24325A',
  textDark: '#E6ECFF',
  textMutedDark: '#9AA9D6',
  bgLight: '#F5F7FB',
  surfaceLight: '#FFFFFF',
  borderLight: '#DCE3F2',
  textLight: '#0B1220',
  textMutedLight: '#5A6A92',
  danger: '#EF4444',
  warning: '#F59E0B',
};

export function getTheme(mode: 'dark' | 'light') {
  const isDark = mode === 'dark';
  return {
    isDark,
    bg: isDark ? palette.bgDark : palette.bgLight,
    bg2: isDark ? palette.bgDark2 : palette.bgLight,
    surface: isDark ? palette.surfaceDark : palette.surfaceLight,
    border: isDark ? palette.borderDark : palette.borderLight,
    text: isDark ? palette.textDark : palette.textLight,
    muted: isDark ? palette.textMutedDark : palette.textMutedLight,
    primary: palette.blue,
    primaryLight: palette.blueLight,
    accent: palette.green,
    accentLight: palette.greenLight,
    white: palette.white,
    danger: palette.danger,
  };
}
export type Theme = ReturnType<typeof getTheme>;
