import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  Text,
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { useTheme } from '../context/ThemeContext';
import { loadExercises } from '../services/storageService';
import { DEFAULT_EXERCISES } from './HomeScreen';
import {
  DATE_RANGES,
  CHART_METRICS,
  getUniqueExerciseNames,
  buildProgressChartData,
  parseSafeNumber,
} from '../utils/workoutMetrics';
import { spacing, radii } from '../theme/theme';

export default function ProgressScreen({ navigation }) {
  const { width: windowWidth } = useWindowDimensions();
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);
  const [exercises, setExercises] = useState([]);
  const [selectedExercise, setSelectedExercise] = useState('');
  const [selectedRange, setSelectedRange] = useState('all');
  const [selectedMetric, setSelectedMetric] = useState('weight');

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function fetchExercises() {
        const storedExercises = await loadExercises(DEFAULT_EXERCISES);
        if (isActive) {
          setExercises(storedExercises);
        }
      }

      fetchExercises();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const exerciseNames = useMemo(() => getUniqueExerciseNames(exercises), [exercises]);

  useEffect(() => {
    if (exerciseNames.length === 0) {
      setSelectedExercise('');
      return;
    }

    const stillExists = exerciseNames.some(
      (item) => item.toLowerCase() === selectedExercise.toLowerCase()
    );
    if (!selectedExercise || !stillExists) {
      setSelectedExercise(exerciseNames[0]);
    }
  }, [exerciseNames, selectedExercise]);

  const globalSummary = useMemo(() => {
    const totalRecords = exercises.length;
    const maxWeight = exercises.reduce((max, item) => {
      const weight = parseSafeNumber(item?.peso, 0);
      return weight > max ? weight : max;
    }, 0);

    return {
      totalRecords,
      uniqueExercises: exerciseNames.length,
      maxWeight,
    };
  }, [exercises, exerciseNames.length]);

  const chartData = useMemo(
    () =>
      buildProgressChartData(exercises, {
        exerciseName: selectedExercise,
        range: selectedRange,
        metric: selectedMetric,
      }),
    [exercises, selectedExercise, selectedRange, selectedMetric]
  );

  // Responsive chart width constrained cleanly inside card padding without overflow
  const chartWidth = Math.max(240, Math.floor(windowWidth - spacing.md * 4 - 4));
  const metricMeta =
    CHART_METRICS.find((item) => item.key === selectedMetric) || CHART_METRICS[0];

  const allValuesEqual =
    chartData.values.length > 0 &&
    chartData.values.every((val) => val === chartData.values[0]);

  const deltaColor =
    chartData.stats.delta > 0
      ? colors.success
      : chartData.stats.delta < 0
        ? colors.danger
        : colors.textSecondary;

  const deltaLabel =
    chartData.stats.delta > 0
      ? `+${chartData.stats.delta}${metricMeta.suffix}`
      : `${chartData.stats.delta}${metricMeta.suffix}`;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Progreso y Gráficas</Text>
      <Text style={styles.subtitle}>
        Filtra por ejercicio y rango de fechas para analizar tu evolución.
      </Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{globalSummary.totalRecords}</Text>
          <Text style={styles.statLabel}>Registros</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{globalSummary.uniqueExercises}</Text>
          <Text style={styles.statLabel}>Ejercicios</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValueAccent}>{globalSummary.maxWeight} kg</Text>
          <Text style={styles.statLabel}>PR global</Text>
        </View>
      </View>

      <Text style={styles.filterLabel}>Ejercicio</Text>
      {exerciseNames.length === 0 ? (
        <Text style={styles.emptyFilterText}>Sin ejercicios registrados todavía.</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScrollContent}
          style={styles.chipScroll}
        >
          {exerciseNames.map((name) => {
            const isSelected = name.toLowerCase() === selectedExercise.toLowerCase();
            return (
              <Pressable
                key={name}
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => setSelectedExercise(name)}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                  {name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <View style={styles.controlsRow}>
        <View style={styles.segmentedGroup}>
          {DATE_RANGES.map((rangeOption) => {
            const isActive = selectedRange === rangeOption.key;
            return (
              <Pressable
                key={rangeOption.key}
                style={[styles.segmentButton, isActive && styles.segmentButtonActive]}
                onPress={() => setSelectedRange(rangeOption.key)}
              >
                <Text
                  style={[
                    styles.segmentButtonText,
                    isActive && styles.segmentButtonTextActive,
                  ]}
                >
                  {rangeOption.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.metricToggleRow}>
        {CHART_METRICS.map((option) => {
          const isActive = selectedMetric === option.key;
          return (
            <Pressable
              key={option.key}
              style={[styles.metricPill, isActive && styles.metricPillActive]}
              onPress={() => setSelectedMetric(option.key)}
            >
              <Text
                style={[
                  styles.metricPillText,
                  isActive && styles.metricPillTextActive,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <View style={styles.chartTitleBlock}>
            <Text style={styles.chartTitle}>
              {selectedExercise || 'Selecciona un ejercicio'}
            </Text>
            <Text style={styles.chartSubtitle}>
              {metricMeta.label} · {chartData.stats.count}{' '}
              {chartData.stats.count === 1 ? 'registro' : 'registros'}
            </Text>
          </View>
          {chartData.canRenderChart ? (
            <View style={styles.deltaBadge}>
              <Text style={[styles.deltaBadgeText, { color: deltaColor }]}>
                {deltaLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {chartData.canRenderChart ? (
          <>
            <LineChart
              data={{
                labels: chartData.labels,
                datasets: [{ data: chartData.values }],
              }}
              width={chartWidth}
              height={220}
              yAxisSuffix={metricMeta.suffix}
              fromZero={allValuesEqual || chartData.values.some((v) => v === 0)}
              segments={allValuesEqual ? 2 : 4}
              bezier
              withShadow
              withInnerLines
              withOuterLines={false}
              chartConfig={{
                backgroundColor: colors.surface,
                backgroundGradientFrom: colors.surface,
                backgroundGradientTo: colors.surfaceElevated,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(${colors.chartStrokeRgb}, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(${colors.chartLabelRgb}, ${opacity})`,
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: colors.primary,
                  fill: colors.background,
                },
                propsForBackgroundLines: {
                  stroke: colors.border,
                  strokeDasharray: '4',
                },
              }}
              style={styles.chartStyle}
            />

            <View style={styles.exerciseStatsRow}>
              <View style={styles.miniStat}>
                <Text style={styles.miniStatLabel}>Último</Text>
                <Text style={styles.miniStatValue}>
                  {chartData.stats.latest}
                  {metricMeta.suffix}
                </Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.miniStatLabel}>Máximo (PR)</Text>
                <Text style={styles.miniStatValueAccent}>
                  {chartData.stats.max}
                  {metricMeta.suffix}
                </Text>
              </View>
              <View style={styles.miniStat}>
                <Text style={styles.miniStatLabel}>Progreso</Text>
                <Text style={[styles.miniStatValue, { color: deltaColor }]}>
                  {deltaLabel}
                </Text>
              </View>
            </View>
          </>
        ) : chartData.status === 'single' ? (
          <View style={styles.emptyStateBox}>
            <View style={styles.iconBadge}>
              <Ionicons name="analytics-outline" size={26} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>1 registro encontrado</Text>
            <Text style={styles.emptyDescription}>
              Último valor: {chartData.points[0].weight} kg · {chartData.points[0].reps} reps
              {chartData.points[0].fecha ? ` (${chartData.points[0].fecha})` : ''}.{'\n'}
              Registra al menos una 2.ª sesión de este ejercicio para visualizar tu curva de progreso.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.emptyActionButton,
                pressed && styles.emptyActionButtonPressed,
              ]}
              onPress={() => navigation?.navigate('Inicio')}
            >
              <Text style={styles.emptyActionButtonText}>Registrar nueva sesión</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.emptyStateBox}>
            <View style={styles.iconBadge}>
              <Ionicons name="stats-chart-outline" size={26} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Sin datos en este rango</Text>
            <Text style={styles.emptyDescription}>
              No hay registros para {selectedExercise || 'este ejercicio'} en el periodo seleccionado.
            </Text>
            {selectedRange !== 'all' ? (
              <Pressable
                style={({ pressed }) => [
                  styles.emptyActionButton,
                  pressed && styles.emptyActionButtonPressed,
                ]}
                onPress={() => setSelectedRange('all')}
              >
                <Text style={styles.emptyActionButtonText}>Ver todo el historial</Text>
              </Pressable>
            ) : (
              <Pressable
                style={({ pressed }) => [
                  styles.emptyActionButton,
                  pressed && styles.emptyActionButtonPressed,
                ]}
                onPress={() => navigation?.navigate('Inicio')}
              >
                <Text style={styles.emptyActionButtonText}>Ir a Inicio</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function createStyles(colors, typography) {
  return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  title: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statValueAccent: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterLabel: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  emptyFilterText: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  chipScroll: {
    marginBottom: spacing.md,
  },
  chipScrollContent: {
    gap: spacing.xs,
    paddingRight: spacing.sm,
  },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  chipSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: colors.primary,
    fontWeight: '700',
  },
  controlsRow: {
    marginBottom: spacing.sm,
  },
  segmentedGroup: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentButton: {
    flex: 1,
    borderRadius: radii.sm,
    paddingVertical: 9,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: colors.primary,
  },
  segmentButtonText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  segmentButtonTextActive: {
    color: colors.onPrimary,
    fontWeight: '700',
  },
  metricToggleRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  metricPill: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    alignItems: 'center',
  },
  metricPillActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  metricPillText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  metricPillTextActive: {
    color: colors.primary,
    fontWeight: '700',
  },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    overflow: 'hidden',
  },
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  chartTitleBlock: {
    flex: 1,
  },
  chartTitle: {
    ...typography.subtitle,
  },
  chartSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  deltaBadge: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  deltaBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartStyle: {
    borderRadius: radii.md,
    marginVertical: spacing.xs,
  },
  exerciseStatsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  miniStat: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  miniStatLabel: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  miniStatValue: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  miniStatValueAccent: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyStateBox: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.subtitle,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  emptyActionButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
  },
  emptyActionButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  emptyActionButtonText: {
    color: colors.onPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  });
}
