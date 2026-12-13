import { useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { parseSafeNumber } from '../utils/workoutMetrics';
import { spacing, radii } from '../theme/theme';

export default function ExerciseCard({
  exercise,
  previousPR = null,
  overallPR = null,
  onQuickLogSet,
  onDelete,
  isQuickLogging = false,
}) {
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);

  const currentWeight = parseSafeNumber(exercise?.peso, 0);
  const currentReps = exercise?.repeticiones ?? '0';
  const targetReps = exercise?.nuevo_objetivo_repeticiones ?? '—';
  const setsValue =
    exercise?.series !== undefined &&
    exercise?.series !== null &&
    String(exercise.series).trim() !== ''
      ? String(exercise.series)
      : '1';
  const restValue =
    exercise?.descanso !== undefined &&
    exercise?.descanso !== null &&
    String(exercise.descanso).trim() !== ''
      ? `${String(exercise.descanso).replace(/s$/i, '')}s`
      : '—';

  const prReference = previousPR !== null ? previousPR : overallPR;
  const isNewPR = previousPR !== null && currentWeight > previousPR;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.exerciseName}>{exercise?.nombre || 'Ejercicio'}</Text>
          {exercise?.fecha ? (
            <Text style={styles.dateText}>Registrado: {exercise.fecha}</Text>
          ) : null}
        </View>

        <View style={styles.headerActions}>
          <View style={[styles.prBadge, isNewPR && styles.newPrBadge]}>
            <Ionicons
              name="trophy-outline"
              size={13}
              color={isNewPR ? colors.success : colors.primary}
            />
            <Text style={[styles.prBadgeText, isNewPR && styles.newPrBadgeText]}>
              {prReference !== null
                ? isNewPR
                  ? `Nuevo PR · Ant: ${previousPR} kg`
                  : `PR ant: ${prReference} kg`
                : `PR: ${currentWeight} kg`}
            </Text>
          </View>

          {onDelete ? (
            <Pressable
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && styles.deleteButtonPressed,
              ]}
              onPress={() => onDelete(exercise)}
              hitSlop={8}
              accessibilityLabel="Eliminar ejercicio"
            >
              <Ionicons name="trash-outline" size={16} color={colors.dangerMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.metricsGrid}>
        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Series</Text>
          <Text style={styles.metricValue}>{setsValue}</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Reps</Text>
          <Text style={styles.metricValue}>{currentReps}</Text>
          <Text style={styles.metricSub}>Meta {targetReps}</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Peso</Text>
          <Text style={styles.metricValueAccent}>{currentWeight} kg</Text>
        </View>

        <View style={styles.metricBox}>
          <Text style={styles.metricLabel}>Descanso</Text>
          <Text style={styles.metricValue}>{restValue}</Text>
        </View>
      </View>

      {onQuickLogSet ? (
        <Pressable
          style={({ pressed }) => [
            styles.quickLogButton,
            pressed && styles.quickLogButtonPressed,
            isQuickLogging && styles.quickLogButtonDisabled,
          ]}
          onPress={() => onQuickLogSet(exercise)}
          disabled={isQuickLogging}
        >
          <Ionicons name="flash-outline" size={16} color={colors.primary} />
          <Text style={styles.quickLogButtonText}>
            {isQuickLogging ? 'Registrando...' : '+ Registrar serie rápida'}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function createStyles(colors, typography) {
  return StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
      marginBottom: spacing.sm,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    titleBlock: {
      flex: 1,
    },
    exerciseName: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '700',
    },
    dateText: {
      ...typography.caption,
      marginTop: 2,
    },
    headerActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    deleteButton: {
      width: 30,
      height: 30,
      borderRadius: radii.sm,
      backgroundColor: colors.dangerSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    deleteButtonPressed: {
      opacity: 0.75,
    },
    prBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: radii.full,
      paddingHorizontal: spacing.sm,
      paddingVertical: 4,
    },
    newPrBadge: {
      backgroundColor: colors.successSoft,
      borderColor: colors.success,
    },
    prBadgeText: {
      color: colors.primary,
      fontSize: 11,
      fontWeight: '700',
    },
    newPrBadgeText: {
      color: colors.success,
    },
    metricsGrid: {
      flexDirection: 'row',
      gap: spacing.xs,
      marginBottom: spacing.sm,
    },
    metricBox: {
      flex: 1,
      backgroundColor: colors.surfaceElevated,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: spacing.sm,
      paddingHorizontal: 6,
      alignItems: 'center',
    },
    metricLabel: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '600',
      textTransform: 'uppercase',
      marginBottom: 4,
    },
    metricValue: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
    metricValueAccent: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '700',
    },
    metricSub: {
      color: colors.textSecondary,
      fontSize: 10,
      marginTop: 2,
    },
    quickLogButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primary,
      borderRadius: radii.md,
      paddingVertical: 10,
    },
    quickLogButtonPressed: {
      opacity: 0.85,
    },
    quickLogButtonDisabled: {
      opacity: 0.6,
    },
    quickLogButtonText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
  });
}
