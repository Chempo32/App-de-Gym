import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  DEFAULT_THEME_ID,
  THEME_LIST,
  VALID_THEME_IDS,
  getThemeById,
} from '../theme/theme';
import { loadSavedThemeId, saveThemeId } from '../services/themeService';

const defaultTheme = getThemeById(DEFAULT_THEME_ID);

const ThemeContext = createContext({
  themeId: DEFAULT_THEME_ID,
  theme: defaultTheme,
  colors: defaultTheme.colors,
  typography: defaultTheme.typography,
  navigationTheme: defaultTheme.navigationTheme,
  statusBarStyle: defaultTheme.statusBarStyle,
  isDark: defaultTheme.isDark,
  themes: THEME_LIST,
  setTheme: async () => ({ ok: false }),
});

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);

  useEffect(() => {
    let isMounted = true;

    async function hydrateTheme() {
      const savedId = await loadSavedThemeId(VALID_THEME_IDS, DEFAULT_THEME_ID);
      if (isMounted) {
        setThemeId(savedId);
      }
    }

    hydrateTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  const setTheme = useCallback(async (nextThemeId) => {
    if (!VALID_THEME_IDS.includes(nextThemeId)) {
      return { ok: false, error: new Error(`Unknown theme id: ${nextThemeId}`) };
    }

    // Update UI immediately without waiting for storage write
    setThemeId(nextThemeId);
    return saveThemeId(nextThemeId, VALID_THEME_IDS);
  }, []);

  const activeTheme = useMemo(() => getThemeById(themeId), [themeId]);

  const contextValue = useMemo(
    () => ({
      themeId: activeTheme.id,
      theme: activeTheme,
      colors: activeTheme.colors,
      typography: activeTheme.typography,
      navigationTheme: activeTheme.navigationTheme,
      statusBarStyle: activeTheme.statusBarStyle,
      isDark: activeTheme.isDark,
      themes: THEME_LIST,
      setTheme,
    }),
    [activeTheme, setTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
