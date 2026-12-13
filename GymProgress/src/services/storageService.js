import AsyncStorage from '@react-native-async-storage/async-storage';

// Preserve the existing storage key so historical user workout data is never lost.
export const EXERCISES_STORAGE_KEY = 'ejercicios';

/**
 * Validates that a parsed entry is a plain record object compatible with stored exercises.
 */
function isValidExerciseEntry(entry) {
  return entry !== null && typeof entry === 'object' && !Array.isArray(entry);
}

/**
 * Reads raw persisted exercise records from AsyncStorage without mutating stored data.
 */
async function readStoredExercises() {
  try {
    const rawValue = await AsyncStorage.getItem(EXERCISES_STORAGE_KEY);
    if (rawValue === null) {
      return { exists: false, exercises: [], corrupted: false, error: null };
    }

    const parsedValue = JSON.parse(rawValue);
    if (!Array.isArray(parsedValue)) {
      console.warn(
        `Unexpected data format in AsyncStorage key "${EXERCISES_STORAGE_KEY}"; expected an array.`
      );
      return {
        exists: true,
        exercises: [],
        corrupted: true,
        error: new Error('Stored exercises payload is not an array.'),
      };
    }

    const validExercises = parsedValue.filter(isValidExerciseEntry);
    return { exists: true, exercises: validExercises, corrupted: false, error: null };
  } catch (error) {
    console.log('Error reading exercises from device storage:', error);
    return { exists: false, exercises: [], corrupted: true, error };
  }
}

/**
 * Loads exercises from AsyncStorage.
 * Falls back to `fallbackExercises` only when no persisted records exist (or if reading fails),
 * without overwriting the stored key.
 */
export async function loadExercises(fallbackExercises = []) {
  const result = await readStoredExercises();
  if (!result.exists || result.corrupted) {
    return fallbackExercises;
  }
  return result.exercises;
}

/**
 * Persists the complete exercises array under the existing AsyncStorage key.
 */
export async function saveExercises(exercises) {
  if (!Array.isArray(exercises)) {
    const error = new Error('Cannot save exercises: expected an array.');
    console.log(error.message);
    return { ok: false, error };
  }

  try {
    const serialized = JSON.stringify(exercises);
    await AsyncStorage.setItem(EXERCISES_STORAGE_KEY, serialized);
    return { ok: true, error: null };
  } catch (error) {
    console.log('Error saving exercises to device storage:', error);
    return { ok: false, error };
  }
}

/**
 * Safely appends a new exercise by reading the latest persisted list first,
 * preventing accidental overwrites if called before initial hydration finishes.
 */
export async function appendExercise(newExercise, fallbackExercises = []) {
  const readResult = await readStoredExercises();

  // Never overwrite the stored key if reading failed or existing data could not be parsed.
  if (readResult.corrupted || readResult.error) {
    return {
      exercises: [...fallbackExercises, newExercise],
      ok: false,
      error: readResult.error || new Error('Existing storage data could not be read safely.'),
    };
  }

  const baseExercises = readResult.exists ? readResult.exercises : fallbackExercises;
  const updatedExercises = [...baseExercises, newExercise];
  const saveResult = await saveExercises(updatedExercises);

  return {
    exercises: updatedExercises,
    ok: saveResult.ok,
    error: saveResult.error,
  };
}

/**
 * Safely deletes a single exercise by id from AsyncStorage under the existing 'ejercicios' key.
 * Persists an empty array if the last item is removed so deleted defaults do not reappear.
 */
export async function deleteExerciseById(exerciseId, fallbackExercises = []) {
  const readResult = await readStoredExercises();

  // Never overwrite the stored key if reading failed or existing data could not be parsed.
  if (readResult.corrupted || readResult.error) {
    return {
      exercises: fallbackExercises,
      ok: false,
      error: readResult.error || new Error('Existing storage data could not be read safely.'),
    };
  }

  const baseExercises = readResult.exists ? readResult.exercises : fallbackExercises;
  const targetId = String(exerciseId);
  const updatedExercises = baseExercises.filter((item) => String(item?.id) !== targetId);
  const saveResult = await saveExercises(updatedExercises);

  return {
    exercises: updatedExercises,
    ok: saveResult.ok,
    error: saveResult.error,
  };
}
