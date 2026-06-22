/**
 * Design tokens. Premium, sporty, high-contrast. Drives light + dark themes.
 * Components read colors via useTheme() so dark mode is a single source of truth.
 */
export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  accent: string;
  live: string;
  success: string;
  warning: string;
  danger: string;
  overlay: string;
};

const palette = {
  brand: '#19E37D', // electric green CTA
  brandDeep: '#0E9F58',
  electricBlue: '#2D7CFF',
  amber: '#FFB020',
  red: '#FF4D4F',
};

export const darkColors: ThemeColors = {
  background: '#0B0F1A',
  surface: '#131826',
  surfaceAlt: '#1B2233',
  border: '#27304A',
  text: '#F5F7FC',
  textMuted: '#9AA6C0',
  primary: palette.brand,
  primaryText: '#04130B',
  accent: palette.electricBlue,
  live: palette.red,
  success: palette.brand,
  warning: palette.amber,
  danger: palette.red,
  overlay: 'rgba(0,0,0,0.6)',
};

export const lightColors: ThemeColors = {
  background: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F8',
  border: '#E2E7F0',
  text: '#0B0F1A',
  textMuted: '#5B6478',
  primary: palette.brandDeep,
  primaryText: '#FFFFFF',
  accent: palette.electricBlue,
  live: palette.red,
  success: palette.brandDeep,
  warning: palette.amber,
  danger: palette.red,
  overlay: 'rgba(15,23,42,0.45)',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  pill: 999,
} as const;

export const typography = {
  display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 20, fontWeight: '700' as const },
  heading: { fontSize: 16, fontWeight: '700' as const },
  body: { fontSize: 14, fontWeight: '500' as const },
  caption: { fontSize: 12, fontWeight: '600' as const },
} as const;
