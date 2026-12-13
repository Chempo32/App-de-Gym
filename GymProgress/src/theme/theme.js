import { DarkTheme } from '@react-navigation/native';

export const colors = {
  // Deep dark backgrounds and elevated surfaces
  background: '#0B0D12',
  surface: '#141821',
  surfaceElevated: '#1C2230',
  surfaceHighlight: '#252D3F',

  // Subtle borders
  border: '#262D3D',
  borderStrong: '#364057',

  // High-contrast typography for gym legibility
  textPrimary: '#F5F7FA',
  textSecondary: '#A3AEC2',
  textMuted: '#6E7B91',

  // High-contrast accent colors
  primary: '#FF5722',
  primaryPressed: '#E64A19',
  primarySoft: 'rgba(255, 87, 34, 0.16)',
  onPrimary: '#FFFFFF',

  // Semantic accents
  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.16)',
  warning: '#F59E0B',
  danger: '#EF4444',
  dangerMuted: '#F87171',
  dangerSoft: 'rgba(239, 68, 68, 0.14)',
};

export const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
};

export const typography = {
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  body: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  caption: {
    fontSize: 13,
    color: colors.textMuted,
  },
};

// React Navigation v7 dark theme synchronized with GymProgress colors
export const navigationTheme = {
  ...DarkTheme,
  dark: true,
  colors: {
    ...DarkTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.primary,
  },
};

export const theme = {
  colors,
  spacing,
  radii,
  typography,
  navigationTheme,
};

export default theme;
