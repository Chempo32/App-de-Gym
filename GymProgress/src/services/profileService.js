import AsyncStorage from '@react-native-async-storage/async-storage';

// Dedicated key for user profile so the historical 'ejercicios' key is never touched.
export const USER_PROFILE_STORAGE_KEY = 'gymprogress_user_profile';

/**
 * Loads the persisted user profile from AsyncStorage.
 * Returns null if no valid profile name is stored yet.
 */
export async function loadUserProfile() {
  try {
    const rawValue = await AsyncStorage.getItem(USER_PROFILE_STORAGE_KEY);
    if (rawValue === null) {
      return null;
    }

    const parsed = JSON.parse(rawValue);
    if (
      parsed === null ||
      typeof parsed !== 'object' ||
      typeof parsed.name !== 'string' ||
      parsed.name.trim().length === 0
    ) {
      return null;
    }

    return {
      name: parsed.name.trim(),
      createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : null,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch (error) {
    console.log('Error reading user profile from device storage:', error);
    return null;
  }
}

/**
 * Persists or updates the user's display name under a dedicated AsyncStorage key.
 */
export async function saveUserProfile(rawName) {
  const cleanedName = typeof rawName === 'string' ? rawName.trim() : '';
  if (!cleanedName) {
    return {
      ok: false,
      profile: null,
      error: new Error('User name cannot be empty.'),
    };
  }

  try {
    const existing = await loadUserProfile();
    const nowIso = new Date().toISOString();
    const profile = {
      name: cleanedName,
      createdAt: existing?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    await AsyncStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    return { ok: true, profile, error: null };
  } catch (error) {
    console.log('Error saving user profile to device storage:', error);
    return { ok: false, profile: null, error };
  }
}
