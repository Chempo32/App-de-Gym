const DAY_IN_MS = 24 * 60 * 60 * 1000;
const MIN_VALID_EPOCH_MS = 1_000_000_000_000; // Year 2001+

export const DATE_RANGES = [
  { key: '7d', label: '7 días', days: 7 },
  { key: '30d', label: '1 mes', days: 30 },
  { key: 'all', label: 'Todo', days: null },
];

export const CHART_METRICS = [
  { key: 'weight', label: 'Fuerza (kg)', suffix: ' kg' },
  { key: 'volume', label: 'Volumen', suffix: ' kg' },
];

/**
 * Safely parses strings or numbers (supporting comma decimals) into a finite non-negative number.
 */
export function parseSafeNumber(value, fallback = 0) {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }
  if (typeof value === 'string') {
    const normalized = value.trim().replace(',', '.');
    if (!normalized) return fallback;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }
  return fallback;
}

/**
 * Normalizes exercise names for case-insensitive grouping while preserving display text.
 */
export function normalizeExerciseName(name) {
  return typeof name === 'string' ? name.trim().toLowerCase() : '';
}

/**
 * Extracts a safe epoch timestamp (ms) from a workout entry.
 * Prefers ISO `createdAt`, then epoch `id`, then parseable `fecha`.
 */
export function getExerciseTimestamp(entry) {
  if (!entry || typeof entry !== 'object') return null;

  if (typeof entry.createdAt === 'string' && entry.createdAt.trim()) {
    const parsedIso = Date.parse(entry.createdAt);
    if (Number.isFinite(parsedIso)) return parsedIso;
  }

  if (typeof entry.id === 'number' && Number.isFinite(entry.id) && entry.id >= MIN_VALID_EPOCH_MS) {
    return entry.id;
  }

  if (typeof entry.fecha === 'string' && entry.fecha.trim()) {
    const trimmed = entry.fecha.trim();
    // Handle common DD/MM/YYYY or MM/DD/YYYY safely
    const slashParts = trimmed.split('/');
    if (slashParts.length === 3) {
      const a = Number(slashParts[0]);
      const b = Number(slashParts[1]);
      const y = Number(slashParts[2]);
      if (Number.isFinite(a) && Number.isFinite(b) && Number.isFinite(y) && y >= 2000) {
        // If first part > 12 it must be DD/MM/YYYY; otherwise Date.parse fallback
        const month = a > 12 ? b - 1 : a - 1;
        const day = a > 12 ? a : b;
        const candidate = new Date(y, month, day).getTime();
        if (Number.isFinite(candidate)) return candidate;
      }
    }

    const parsedDate = Date.parse(trimmed);
    if (Number.isFinite(parsedDate)) return parsedDate;
  }

  return null;
}

/**
 * Formats a short chart X-axis label (DD/MM) without overflowing.
 */
export function formatShortDateLabel(entry, fallbackIndex) {
  const ts = getExerciseTimestamp(entry);
  if (ts !== null) {
    const date = new Date(ts);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  }
  if (typeof entry?.fecha === 'string' && entry.fecha.trim()) {
    return entry.fecha.trim().slice(0, 5);
  }
  return `#${fallbackIndex + 1}`;
}

/**
 * Computes the previous Personal Record (max weight in kg) prior to each entry index,
 * plus the overall max weight per normalized exercise name.
 */
export function getExercisePRInsights(exercises) {
  const safeList = Array.isArray(exercises) ? exercises : [];
  const overallMaxByName = {};
  const previousPRByEntryId = {};

  // Chronological pass to determine the previous PR before each recorded entry
  const indexed = safeList.map((entry, idx) => ({
    entry,
    idx,
    ts: getExerciseTimestamp(entry),
  }));

  indexed.sort((a, b) => {
    if (a.ts !== null && b.ts !== null && a.ts !== b.ts) return a.ts - b.ts;
    return a.idx - b.idx;
  });

  for (const { entry } of indexed) {
    const key = normalizeExerciseName(entry?.nombre);
    if (!key) continue;

    const currentWeight = parseSafeNumber(entry?.peso, 0);
    const prevMax = overallMaxByName[key] ?? null;

    if (entry?.id !== undefined && entry?.id !== null) {
      previousPRByEntryId[String(entry.id)] = prevMax;
    }

    if (prevMax === null || currentWeight > prevMax) {
      overallMaxByName[key] = currentWeight;
    }
  }

  return { overallMaxByName, previousPRByEntryId };
}

/**
 * Returns a deduplicated list of exercise display names preserving clean casing.
 */
export function getUniqueExerciseNames(exercises) {
  const safeList = Array.isArray(exercises) ? exercises : [];
  const seen = new Map();

  for (const item of safeList) {
    const rawName = typeof item?.nombre === 'string' ? item.nombre.trim() : '';
    const key = normalizeExerciseName(rawName);
    if (key && !seen.has(key)) {
      seen.set(key, rawName);
    }
  }

  return Array.from(seen.values());
}

/**
 * Safely builds chart series data for react-native-chart-kit filtered by exercise and date range.
 * Guarantees no NaN/Infinity values and returns an explicit empty/single state when < 2 points exist.
 */
export function buildProgressChartData(
  exercises,
  { exerciseName, range = 'all', metric = 'weight', nowMs = Date.now() } = {}
) {
  try {
    const safeList = Array.isArray(exercises) ? exercises : [];
    const targetKey = normalizeExerciseName(exerciseName);

    if (!targetKey) {
      return {
        status: 'empty',
        canRenderChart: false,
        labels: [],
        values: [],
        points: [],
        stats: { count: 0, latest: 0, max: 0, delta: 0 },
      };
    }

    const rangeConfig = DATE_RANGES.find((item) => item.key === range) || DATE_RANGES[2];
    const cutoffMs =
      rangeConfig.days !== null ? nowMs - rangeConfig.days * DAY_IN_MS : null;

    const filtered = safeList
      .map((entry, idx) => ({
        entry,
        idx,
        ts: getExerciseTimestamp(entry),
      }))
      .filter(({ entry, ts }) => {
        if (normalizeExerciseName(entry?.nombre) !== targetKey) return false;
        if (cutoffMs !== null) {
          // Exclude undated seed entries from strict 7d/30d windows
          if (ts === null || ts < cutoffMs) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.ts !== null && b.ts !== null && a.ts !== b.ts) return a.ts - b.ts;
        return a.idx - b.idx;
      });

    const points = [];
    for (let i = 0; i < filtered.length; i += 1) {
      const { entry, ts } = filtered[i];
      const weight = parseSafeNumber(entry?.peso, NaN);
      const reps = parseSafeNumber(entry?.repeticiones, 0);
      const sets = Math.max(1, parseSafeNumber(entry?.series, 1));

      const rawMetricValue = metric === 'volume' ? weight * reps * sets : weight;
      if (!Number.isFinite(rawMetricValue)) continue;

      const roundedValue = Math.round(rawMetricValue * 10) / 10;
      if (!Number.isFinite(roundedValue)) continue;

      points.push({
        id: entry?.id ?? i,
        label: formatShortDateLabel(entry, i),
        value: roundedValue,
        weight: Number.isFinite(weight) ? weight : 0,
        reps,
        sets,
        fecha: entry?.fecha || null,
        ts,
      });
    }

    if (points.length === 0) {
      return {
        status: 'empty',
        canRenderChart: false,
        labels: [],
        values: [],
        points: [],
        stats: { count: 0, latest: 0, max: 0, delta: 0 },
      };
    }

    const values = points.map((p) => p.value);
    const latest = values[values.length - 1];
    const first = values[0];
    const max = values.reduce((acc, v) => (v > acc ? v : acc), values[0]);
    const delta = Math.round((latest - first) * 10) / 10;

    if (points.length === 1) {
      return {
        status: 'single',
        canRenderChart: false,
        labels: [points[0].label],
        values,
        points,
        stats: { count: 1, latest, max, delta: 0 },
      };
    }

    // Thin X-axis labels cleanly when there are many sessions to prevent label overlap
    const maxVisibleLabels = 6;
    const step = points.length > maxVisibleLabels ? Math.ceil(points.length / maxVisibleLabels) : 1;
    const labels = points.map((point, index) => {
      if (index === 0 || index === points.length - 1 || index % step === 0) {
        return point.label;
      }
      return '';
    });

    return {
      status: 'ready',
      canRenderChart: true,
      labels,
      values,
      points,
      stats: {
        count: points.length,
        latest,
        max,
        delta: Number.isFinite(delta) ? delta : 0,
      },
    };
  } catch (error) {
    console.log('Error building chart series:', error);
    return {
      status: 'empty',
      canRenderChart: false,
      labels: [],
      values: [],
      points: [],
      stats: { count: 0, latest: 0, max: 0, delta: 0 },
    };
  }
}
