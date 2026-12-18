import { create } from 'zustand';

import { buildShadows, buildTypography } from '@/src/theme/builders';
import { lightColors, type ThemeColors } from '@/src/theme/palettes';

export interface AppTheme {
  colors: ThemeColors;
  shadows: ReturnType<typeof buildShadows>;
  typography: ReturnType<typeof buildTypography>;
  isDark: boolean;
}

function buildTheme(): AppTheme {
  const colors = lightColors;
  return {
    colors,
    shadows: buildShadows(colors, false),
    typography: buildTypography(colors),
    isDark: false,
  };
}

interface ThemeState {
  theme: AppTheme;
  isReady: boolean;
  initializeTheme: () => () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: buildTheme(),
  isReady: false,

  initializeTheme: () => {
    set({ theme: buildTheme(), isReady: true });
    return () => undefined;
  },
}));
