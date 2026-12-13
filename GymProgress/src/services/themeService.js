import AsyncStorage from '@react-native-async-storage/async-storage';

// Dedicated storage key for the selected theme so workout data ('ejercicios') stays untouched.
export const THEME_STORAGE_KEY = '@gymprogress_theme';

/**
 * Loads the persisted theme id from AsyncStorage.
 * Falls back safely to `fallbackId` if unset, invalid, or unreadable.
 */
export async function loadSavedThemeId(validIds = [], fallbackId = 'obsidian_neon') {
  try {
    const storedId = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (typeof storedId === 'string' && validIds.includes(storedId)) {
      return storedId;
    }
    return fallbackId;
  } catch (error) {
    console.log('Error reading theme preference from device storage:', error);
    return fallbackId;
  }
}

/**
 * Persists the user's selected theme id under '@gymprogress_theme'.
 */
export async function saveThemeId(themeId, validIds = []) {
  if (typeof themeId !== 'string' || (validIds.length > 0 && !validIds.includes(themeId))) {
    return {
      ok: false,
      error: new Error(`Invalid theme id: "${themeId}"`),
    };
  }

  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, themeId);
    return { ok: true, error: null };
  } catch (error) {
    console.log('Error saving theme preference to device storage:', error);
    return { ok: false, error };
  }
}
