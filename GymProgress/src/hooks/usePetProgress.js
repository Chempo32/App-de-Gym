import { useMemo } from 'react';
import {
  getExerciseTimestamp,
  getExercisePRInsights,
  parseSafeNumber,
} from '../utils/workoutMetrics';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const PET_LEVELS = [
  { level: 1, title: 'Principiante', minSessions: 0, nextThreshold: 5, nextTitle: 'Intermedio' },
  { level: 2, title: 'Intermedio', minSessions: 5, nextThreshold: 15, nextTitle: 'Avanzado' },
  { level: 3, title: 'Avanzado', minSessions: 15, nextThreshold: 30, nextTitle: 'Titán' },
  { level: 4, title: 'Titán', minSessions: 30, nextThreshold: null, nextTitle: null },
];

function isRealUserWorkout(entry) {
  if (!entry || typeof entry !== 'object') return false;
  // Exclude the undated initial demo seed (id: 1 without fecha/createdAt)
  if (entry.id === 1 && !entry.fecha && !entry.createdAt) {
    return false;
  }
  return typeof entry.nombre === 'string' && entry.nombre.trim().length > 0;
}

function getLevelInfo(totalSessions) {
  const safeCount = Number.isFinite(totalSessions) && totalSessions > 0 ? totalSessions : 0;
  if (safeCount >= 30) return PET_LEVELS[3];
  if (safeCount >= 15) return PET_LEVELS[2];
  if (safeCount >= 5) return PET_LEVELS[1];
  return PET_LEVELS[0];
}

function toLocalDayKey(timestampMs) {
  const date = new Date(timestampMs);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * Pure computation of the evolutionary gym pet's level, mood, streak, progress bar, and phrase.
 * Safe when exercises is empty, null, or contains legacy undated entries.
 */
export function computePetProgress(exercises, nowMs = Date.now()) {
  const safeList = Array.isArray(exercises) ? exercises : [];
  const realWorkouts = safeList.filter(isRealUserWorkout);
  const totalSessions = realWorkouts.length;

  const levelInfo = getLevelInfo(totalSessions);
  const isMaxLevel = levelInfo.nextThreshold === null;

  let progressPercent = 100;
  let remainingToNext = 0;
  let progressLabel = '¡Evolución máxima alcanzada · Titán!';

  if (!isMaxLevel) {
    const span = levelInfo.nextThreshold - levelInfo.minSessions;
    const withinTier = Math.max(0, totalSessions - levelInfo.minSessions);
    const rawPercent = span > 0 ? (withinTier / span) * 100 : 0;
    progressPercent = Math.max(0, Math.min(100, Math.round(rawPercent)));
    remainingToNext = Math.max(0, levelInfo.nextThreshold - totalSessions);
    progressLabel = `${totalSessions} / ${levelInfo.nextThreshold} entrenamientos para ${levelInfo.nextTitle}`;
  }

  // Empty history or fresh install -> Level 1 with welcoming state
  if (totalSessions === 0) {
    return {
      level: 1,
      levelTitle: 'Principiante',
      totalSessions: 0,
      isMaxLevel: false,
      progressPercent: 0,
      remainingToNext: 5,
      progressLabel: '0 / 5 entrenamientos para Intermedio',
      mood: 'welcome',
      moodLabel: 'Listo para empezar',
      daysSinceLastWorkout: null,
      activeDaysLast7: 0,
      workoutsLast7Days: 0,
      recentPR: null,
      phrase:
        '¡Bienvenido! Registra tu primer entrenamiento para despertar a tu compañero de gym.',
    };
  }

  // Compute timestamps and weekly consistency
  const withTimestamps = realWorkouts
    .map((entry, idx) => ({
      entry,
      idx,
      ts: getExerciseTimestamp(entry),
    }))
    .sort((a, b) => {
      if (a.ts !== null && b.ts !== null && a.ts !== b.ts) return a.ts - b.ts;
      return a.idx - b.idx;
    });

  const datedWorkouts = withTimestamps.filter((item) => item.ts !== null);
  const latestDated = datedWorkouts.length > 0 ? datedWorkouts[datedWorkouts.length - 1] : null;
  const daysSinceLastWorkout =
    latestDated !== null ? Math.max(0, (nowMs - latestDated.ts) / DAY_IN_MS) : 0;

  const sevenDaysAgo = nowMs - 7 * DAY_IN_MS;
  const recent7Workouts = datedWorkouts.filter((item) => item.ts >= sevenDaysAgo);
  const activeDayKeys = new Set(recent7Workouts.map((item) => toLocalDayKey(item.ts)));
  const activeDaysLast7 = activeDayKeys.size;
  const workoutsLast7Days = recent7Workouts.length;

  // Detect if the user broke a Personal Record (PR) within the last 3 days
  const prInsights = getExercisePRInsights(realWorkouts);
  const threeDaysAgo = nowMs - 3 * DAY_IN_MS;
  let recentPR = null;

  for (let i = withTimestamps.length - 1; i >= 0; i -= 1) {
    const { entry, ts } = withTimestamps[i];
    if (ts !== null && ts < threeDaysAgo) break;

    const prevPR = prInsights.previousPRByEntryId[String(entry.id)] ?? null;
    const currentWeight = parseSafeNumber(entry.peso, 0);
    if (prevPR !== null && currentWeight > prevPR) {
      recentPR = {
        exerciseName: entry.nombre.trim(),
        weight: currentWeight,
        previousWeight: prevPR,
      };
      break;
    }
  }

  let mood = 'active';
  let moodLabel = 'Activo · Motivado';
  let phrase = '¡Gran constancia! Sigue sumando series para acercarte a la siguiente evolución.';

  if (recentPR && daysSinceLastWorkout <= 3) {
    mood = 'beast';
    moodLabel = 'Modo Bestia';
    phrase = `¡MODO BESTIA! Nuevo récord de ${recentPR.weight} kg en ${recentPR.exerciseName} (antes ${recentPR.previousWeight} kg).`;
  } else if (daysSinceLastWorkout > 5) {
    const wholeDays = Math.floor(daysSinceLastWorkout);
    mood = 'sleeping';
    moodLabel = 'Durmiendo · Zzz';
    phrase = `Llevas ${wholeDays} días sin entrenar. ¡Registra una serie hoy para despertar a tu mascota!`;
  } else if (daysSinceLastWorkout > 3) {
    mood = 'resting';
    moodLabel = 'En descanso';
    phrase = 'Buen descanso recuperador. ¡Vuelve pronto para mantener tu racha semanal activa!';
  } else if (isMaxLevel) {
    mood = 'active';
    moodLabel = 'Titán Activo';
    phrase = `¡Imparable! ${totalSessions} entrenamientos acumulados y ${activeDaysLast7} ${
      activeDaysLast7 === 1 ? 'día activo' : 'días activos'
    } esta semana.`;
  } else {
    mood = 'active';
    moodLabel = 'Activo · Motivado';
    phrase = `¡En fuego! Te faltan ${remainingToNext} ${
      remainingToNext === 1 ? 'entrenamiento' : 'entrenamientos'
    } para evolucionar a ${levelInfo.nextTitle}.`;
  }

  return {
    level: levelInfo.level,
    levelTitle: levelInfo.title,
    totalSessions,
    isMaxLevel,
    progressPercent,
    remainingToNext,
    progressLabel,
    mood,
    moodLabel,
    daysSinceLastWorkout,
    activeDaysLast7,
    workoutsLast7Days,
    recentPR,
    phrase,
  };
}

/**
 * React hook returning the memoized evolutionary gym pet state derived from exercises.
 */
export function usePetProgress(exercises) {
  return useMemo(() => computePetProgress(exercises), [exercises]);
}

export default usePetProgress;
