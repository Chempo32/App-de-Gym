import AsyncStorage from '@react-native-async-storage/async-storage';

// Dedicated keys for routine templates so the historical 'ejercicios' key stays untouched.
export const ROUTINE_TEMPLATES_STORAGE_KEY = 'gymprogress_routine_templates';
export const HIDDEN_PRESET_TEMPLATES_STORAGE_KEY = 'gymprogress_hidden_preset_templates';

export const DEFAULT_ROUTINE_TEMPLATES = [
  {
    id: 'preset-push',
    name: 'Push (Empuje)',
    muscleGroup: 'Pecho · Hombro · Tríceps',
    isPreset: true,
    exercises: [
      {
        id: 'push-1',
        name: 'Press de Banca',
        defaultWeight: '60',
        defaultReps: '10',
        defaultTargetReps: '12',
      },
      {
        id: 'push-2',
        name: 'Press Inclinado con Mancuernas',
        defaultWeight: '22',
        defaultReps: '10',
        defaultTargetReps: '12',
      },
      {
        id: 'push-3',
        name: 'Press Militar',
        defaultWeight: '35',
        defaultReps: '8',
        defaultTargetReps: '10',
      },
      {
        id: 'push-4',
        name: 'Extensión de Tríceps en Polea',
        defaultWeight: '25',
        defaultReps: '12',
        defaultTargetReps: '15',
      },
    ],
  },
  {
    id: 'preset-pull',
    name: 'Pull (Tirón)',
    muscleGroup: 'Espalda · Bíceps · Trapecio',
    isPreset: true,
    exercises: [
      {
        id: 'pull-1',
        name: 'Jalón al Pecho',
        defaultWeight: '50',
        defaultReps: '10',
        defaultTargetReps: '12',
      },
      {
        id: 'pull-2',
        name: 'Remo con Barra',
        defaultWeight: '55',
        defaultReps: '8',
        defaultTargetReps: '10',
      },
      {
        id: 'pull-3',
        name: 'Face Pull en Polea',
        defaultWeight: '20',
        defaultReps: '15',
        defaultTargetReps: '15',
      },
      {
        id: 'pull-4',
        name: 'Curl de Bíceps con Mancuernas',
        defaultWeight: '14',
        defaultReps: '12',
        defaultTargetReps: '14',
      },
    ],
  },
  {
    id: 'preset-legs',
    name: 'Legs (Pierna)',
    muscleGroup: 'Cuádriceps · Femoral · Glúteo',
    isPreset: true,
    exercises: [
      {
        id: 'legs-1',
        name: 'Sentadilla Libre',
        defaultWeight: '80',
        defaultReps: '8',
        defaultTargetReps: '10',
      },
      {
        id: 'legs-2',
        name: 'Peso Muerto Rumano',
        defaultWeight: '70',
        defaultReps: '10',
        defaultTargetReps: '12',
      },
      {
        id: 'legs-3',
        name: 'Prensa de Pierna',
        defaultWeight: '120',
        defaultReps: '12',
        defaultTargetReps: '15',
      },
      {
        id: 'legs-4',
        name: 'Elevación de Talones',
        defaultWeight: '40',
        defaultReps: '15',
        defaultTargetReps: '20',
      },
    ],
  },
];

function isValidExerciseTemplate(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.name === 'string' &&
    item.name.trim().length > 0
  );
}

function isValidRoutineTemplate(template) {
  return (
    template !== null &&
    typeof template === 'object' &&
    typeof template.id === 'string' &&
    typeof template.name === 'string' &&
    template.name.trim().length > 0 &&
    Array.isArray(template.exercises)
  );
}

function normalizeTemplate(template) {
  return {
    id: String(template.id),
    name: template.name.trim(),
    muscleGroup:
      typeof template.muscleGroup === 'string' && template.muscleGroup.trim().length > 0
        ? template.muscleGroup.trim()
        : 'Personalizada',
    isPreset: Boolean(template.isPreset),
    exercises: template.exercises.filter(isValidExerciseTemplate).map((exercise, index) => ({
      id:
        typeof exercise.id === 'string' && exercise.id.length > 0
          ? exercise.id
          : `${template.id}-ex-${index + 1}`,
      name: exercise.name.trim(),
      defaultWeight:
        exercise.defaultWeight !== undefined && exercise.defaultWeight !== null
          ? String(exercise.defaultWeight)
          : '',
      defaultReps:
        exercise.defaultReps !== undefined && exercise.defaultReps !== null
          ? String(exercise.defaultReps)
          : '',
      defaultTargetReps:
        exercise.defaultTargetReps !== undefined && exercise.defaultTargetReps !== null
          ? String(exercise.defaultTargetReps)
          : '',
    })),
  };
}

async function readStoredCustomTemplates() {
  try {
    const rawValue = await AsyncStorage.getItem(ROUTINE_TEMPLATES_STORAGE_KEY);
    if (rawValue === null) {
      return { exists: false, templates: [], corrupted: false, error: null };
    }

    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      return {
        exists: true,
        templates: [],
        corrupted: true,
        error: new Error('Stored routine templates payload is not an array.'),
      };
    }

    const validTemplates = parsed.filter(isValidRoutineTemplate).map(normalizeTemplate);
    return { exists: true, templates: validTemplates, corrupted: false, error: null };
  } catch (error) {
    console.log('Error reading routine templates from device storage:', error);
    return { exists: false, templates: [], corrupted: true, error };
  }
}

async function readHiddenPresetIds() {
  try {
    const rawValue = await AsyncStorage.getItem(HIDDEN_PRESET_TEMPLATES_STORAGE_KEY);
    if (rawValue === null) {
      return [];
    }
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((id) => typeof id === 'string');
  } catch (error) {
    console.log('Error reading hidden preset template ids:', error);
    return [];
  }
}

function getVisiblePresets(hiddenPresetIds) {
  const hiddenSet = new Set(hiddenPresetIds);
  return DEFAULT_ROUTINE_TEMPLATES.filter((preset) => !hiddenSet.has(preset.id));
}

/**
 * Loads visible preset templates combined with any user-created custom templates.
 */
export async function loadRoutineTemplates() {
  const [readResult, hiddenPresetIds] = await Promise.all([
    readStoredCustomTemplates(),
    readHiddenPresetIds(),
  ]);
  const visiblePresets = getVisiblePresets(hiddenPresetIds);
  const customTemplates = !readResult.corrupted ? readResult.templates : [];
  return [...visiblePresets, ...customTemplates];
}

/**
 * Saves a new custom routine template (or updates an existing custom template by id)
 * without overwriting previously stored custom templates or touching 'ejercicios'.
 */
export async function saveRoutineTemplate(templateInput) {
  const hiddenPresetIds = await readHiddenPresetIds();
  const visiblePresets = getVisiblePresets(hiddenPresetIds);

  if (!templateInput || typeof templateInput.name !== 'string' || !templateInput.name.trim()) {
    return {
      ok: false,
      templates: visiblePresets,
      error: new Error('Template name is required.'),
    };
  }

  const validExercises = Array.isArray(templateInput.exercises)
    ? templateInput.exercises.filter(isValidExerciseTemplate)
    : [];

  if (validExercises.length === 0) {
    return {
      ok: false,
      templates: visiblePresets,
      error: new Error('Template must include at least one exercise.'),
    };
  }

  const readResult = await readStoredCustomTemplates();
  if (readResult.corrupted || readResult.error) {
    return {
      ok: false,
      templates: visiblePresets,
      error: readResult.error || new Error('Existing templates storage could not be read safely.'),
    };
  }

  const normalized = normalizeTemplate({
    ...templateInput,
    id: templateInput.id || `custom-${Date.now()}`,
    isPreset: false,
    exercises: validExercises,
  });

  const existingIndex = readResult.templates.findIndex((item) => item.id === normalized.id);
  const updatedCustomTemplates =
    existingIndex >= 0
      ? readResult.templates.map((item, idx) => (idx === existingIndex ? normalized : item))
      : [...readResult.templates, normalized];

  try {
    await AsyncStorage.setItem(
      ROUTINE_TEMPLATES_STORAGE_KEY,
      JSON.stringify(updatedCustomTemplates)
    );
    return {
      ok: true,
      template: normalized,
      templates: [...visiblePresets, ...updatedCustomTemplates],
      error: null,
    };
  } catch (error) {
    console.log('Error saving routine template to device storage:', error);
    return {
      ok: false,
      templates: [...visiblePresets, ...readResult.templates],
      error,
    };
  }
}

/**
 * Deletes either a preset template (by hiding it persistently) or a custom template by id,
 * without touching historical workouts stored under 'ejercicios'.
 */
export async function deleteRoutineTemplate(templateId) {
  const [readResult, hiddenPresetIds] = await Promise.all([
    readStoredCustomTemplates(),
    readHiddenPresetIds(),
  ]);

  const isPresetId = DEFAULT_ROUTINE_TEMPLATES.some((preset) => preset.id === templateId);

  if (isPresetId) {
    const updatedHiddenIds = hiddenPresetIds.includes(templateId)
      ? hiddenPresetIds
      : [...hiddenPresetIds, templateId];
    const visiblePresets = getVisiblePresets(updatedHiddenIds);
    const customTemplates = !readResult.corrupted ? readResult.templates : [];

    try {
      await AsyncStorage.setItem(
        HIDDEN_PRESET_TEMPLATES_STORAGE_KEY,
        JSON.stringify(updatedHiddenIds)
      );
      return {
        ok: true,
        templates: [...visiblePresets, ...customTemplates],
        error: null,
      };
    } catch (error) {
      console.log('Error hiding preset routine template:', error);
      return {
        ok: false,
        templates: [...getVisiblePresets(hiddenPresetIds), ...customTemplates],
        error,
      };
    }
  }

  const visiblePresets = getVisiblePresets(hiddenPresetIds);
  if (readResult.corrupted || readResult.error) {
    return {
      ok: false,
      templates: visiblePresets,
      error: readResult.error || new Error('Existing templates storage could not be read safely.'),
    };
  }

  const updatedCustomTemplates = readResult.templates.filter((item) => item.id !== templateId);

  try {
    await AsyncStorage.setItem(
      ROUTINE_TEMPLATES_STORAGE_KEY,
      JSON.stringify(updatedCustomTemplates)
    );
    return {
      ok: true,
      templates: [...visiblePresets, ...updatedCustomTemplates],
      error: null,
    };
  } catch (error) {
    console.log('Error deleting routine template from device storage:', error);
    return {
      ok: false,
      templates: [...visiblePresets, ...readResult.templates],
      error,
    };
  }
}
