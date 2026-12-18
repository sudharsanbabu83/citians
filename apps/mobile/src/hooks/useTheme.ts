import { useThemeStore } from '@/src/lib/themeStore';

export function useTheme() {
  const theme = useThemeStore((s) => s.theme);
  const isReady = useThemeStore((s) => s.isReady);

  return {
    ...theme,
    isReady,
  };
}
