import { useColorScheme } from 'react-native';
import { usePreferencesStore } from '@/store/preferencesStore';
import { darkColors, lightColors, radius, spacing, typography } from '@/config/theme';

export function useTheme() {
  const mode = usePreferencesStore((s) => s.themeMode);
  const system = useColorScheme();
  const resolved = mode === 'system' ? system ?? 'dark' : mode;
  const colors = resolved === 'light' ? lightColors : darkColors;
  return { colors, isDark: resolved === 'dark', spacing, radius, typography };
}
