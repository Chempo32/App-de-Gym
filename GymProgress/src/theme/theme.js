import { DarkTheme, DefaultTheme } from '@react-navigation/native';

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

export function buildTypography(paletteColors) {
  return {
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: paletteColors.textPrimary,
    },
    subtitle: {
      fontSize: 18,
      fontWeight: '700',
      color: paletteColors.textPrimary,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: paletteColors.textSecondary,
    },
    body: {
      fontSize: 15,
      color: paletteColors.textPrimary,
    },
    caption: {
      fontSize: 13,
      color: paletteColors.textMuted,
    },
  };
}

export function buildNavigationTheme(paletteColors, isDark) {
  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  return {
    ...baseTheme,
    dark: isDark,
    colors: {
      ...baseTheme.colors,
      primary: paletteColors.primary,
      background: paletteColors.background,
      card: paletteColors.surface,
      text: paletteColors.textPrimary,
      border: paletteColors.border,
      notification: paletteColors.primary,
    },
  };
}

function createThemeDefinition({
  id,
  name,
  description,
  isDark,
  statusBarStyle,
  colors: paletteColors,
}) {
  return {
    id,
    name,
    description,
    isDark,
    statusBarStyle,
    previewColors: [paletteColors.background, paletteColors.surfaceElevated, paletteColors.primary],
    colors: paletteColors,
    spacing,
    radii,
    typography: buildTypography(paletteColors),
    navigationTheme: buildNavigationTheme(paletteColors, isDark),
  };
}

export const THEMES = {
  obsidian_neon: createThemeDefinition({
    id: 'obsidian_neon',
    name: 'Obsidian Neon',
    description: 'Negro profundo + Verde neón deportivo',
    isDark: true,
    statusBarStyle: 'light',
    colors: {
      background: '#080A0D',
      surface: '#11151B',
      surfaceElevated: '#192029',
      surfaceHighlight: '#222C38',
      border: '#232C38',
      borderStrong: '#344154',
      textPrimary: '#F4F7FA',
      textSecondary: '#A3B0C2',
      textMuted: '#6D7C91',
      primary: '#22E55B',
      primaryPressed: '#19C44B',
      primarySoft: 'rgba(34, 229, 91, 0.16)',
      onPrimary: '#061408',
      success: '#22E55B',
      successSoft: 'rgba(34, 229, 91, 0.16)',
      warning: '#F59E0B',
      danger: '#EF4444',
      dangerMuted: '#F87171',
      dangerSoft: 'rgba(239, 68, 68, 0.14)',
      overlay: 'rgba(0, 0, 0, 0.74)',
      chartStrokeRgb: '34, 229, 91',
      chartLabelRgb: '163, 176, 194',
    },
  }),

  crimson_iron: createThemeDefinition({
    id: 'crimson_iron',
    name: 'Crimson Iron',
    description: 'Gris carbón + Rojo intenso',
    isDark: true,
    statusBarStyle: 'light',
    colors: {
      background: '#121316',
      surface: '#1B1D22',
      surfaceElevated: '#252830',
      surfaceHighlight: '#30343F',
      border: '#313540',
      borderStrong: '#454B5A',
      textPrimary: '#F5F6F8',
      textSecondary: '#B0B5C0',
      textMuted: '#7B8291',
      primary: '#E53935',
      primaryPressed: '#C62828',
      primarySoft: 'rgba(229, 57, 53, 0.18)',
      onPrimary: '#FFFFFF',
      success: '#22C55E',
      successSoft: 'rgba(34, 197, 94, 0.16)',
      warning: '#F59E0B',
      danger: '#EF4444',
      dangerMuted: '#FCA5A5',
      dangerSoft: 'rgba(239, 68, 68, 0.16)',
      overlay: 'rgba(0, 0, 0, 0.74)',
      chartStrokeRgb: '229, 57, 53',
      chartLabelRgb: '176, 181, 192',
    },
  }),

  cyber_blue: createThemeDefinition({
    id: 'cyber_blue',
    name: 'Cyber Blue',
    description: 'Azul medianoche + Cian eléctrico',
    isDark: true,
    statusBarStyle: 'light',
    colors: {
      background: '#070D1A',
      surface: '#0F1A2E',
      surfaceElevated: '#16243E',
      surfaceHighlight: '#1E3154',
      border: '#223557',
      borderStrong: '#334E7D',
      textPrimary: '#F0F6FF',
      textSecondary: '#9CB2D4',
      textMuted: '#6880A8',
      primary: '#00E5FF',
      primaryPressed: '#00B8D4',
      primarySoft: 'rgba(0, 229, 255, 0.16)',
      onPrimary: '#04131A',
      success: '#22C55E',
      successSoft: 'rgba(34, 197, 94, 0.16)',
      warning: '#F59E0B',
      danger: '#EF4444',
      dangerMuted: '#F87171',
      dangerSoft: 'rgba(239, 68, 68, 0.15)',
      overlay: 'rgba(3, 8, 18, 0.78)',
      chartStrokeRgb: '0, 229, 255',
      chartLabelRgb: '156, 178, 212',
    },
  }),

  light_clean: createThemeDefinition({
    id: 'light_clean',
    name: 'Light Clean',
    description: 'Modo claro de alto contraste al aire libre',
    isDark: false,
    statusBarStyle: 'dark',
    colors: {
      background: '#F4F6F9',
      surface: '#FFFFFF',
      surfaceElevated: '#EBF0F5',
      surfaceHighlight: '#DCE4EE',
      border: '#D0D8E2',
      borderStrong: '#B4C0CF',
      textPrimary: '#0F172A',
      textSecondary: '#475569',
      textMuted: '#64748B',
      primary: '#EA580C',
      primaryPressed: '#C2410C',
      primarySoft: 'rgba(234, 88, 12, 0.12)',
      onPrimary: '#FFFFFF',
      success: '#15803D',
      successSoft: 'rgba(21, 128, 61, 0.12)',
      warning: '#B45309',
      danger: '#DC2626',
      dangerMuted: '#DC2626',
      dangerSoft: 'rgba(220, 38, 38, 0.10)',
      overlay: 'rgba(15, 23, 42, 0.50)',
      chartStrokeRgb: '234, 88, 12',
      chartLabelRgb: '71, 85, 105',
    },
  }),
};

export const DEFAULT_THEME_ID = 'obsidian_neon';
export const THEME_LIST = Object.values(THEMES);
export const VALID_THEME_IDS = Object.keys(THEMES);

export function getThemeById(themeId) {
  if (typeof themeId === 'string' && Object.prototype.hasOwnProperty.call(THEMES, themeId)) {
    return THEMES[themeId];
  }
  return THEMES[DEFAULT_THEME_ID];
}

// Backward-compatible default exports for legacy static imports
const defaultTheme = THEMES[DEFAULT_THEME_ID];
export const colors = defaultTheme.colors;
export const typography = defaultTheme.typography;
export const navigationTheme = defaultTheme.navigationTheme;
export const theme = defaultTheme;

export default defaultTheme;
