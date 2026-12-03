import { useState, useCallback, useMemo } from 'react';
import { Text, View, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadExercises } from '../services/storageService';
import { DEFAULT_EXERCISES } from './HomeScreen';
import { colors, spacing, radii, typography } from '../theme/theme';

function parseSafeNumber(value) {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

export default function ProgressScreen() {
  const [exercises, setExercises] = useState([]);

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

  const summary = useMemo(() => {
    const totalRecords = exercises.length;
    const uniqueNames = new Set(
      exercises
        .map((item) => (typeof item.nombre === 'string' ? item.nombre.trim().toLowerCase() : ''))
        .filter(Boolean)
    );
    const maxWeight = exercises.reduce((max, item) => {
      const weight = parseSafeNumber(item.peso);
      return weight > max ? weight : max;
    }, 0);

    return {
      totalRecords,
      uniqueExercises: uniqueNames.size,
      maxWeight,
    };
  }, [exercises]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.contentContainer}
    >
      <Text style={styles.title}>Progreso y Gráficas</Text>
      <Text style={styles.subtitle}>
        Resumen de tu rendimiento actual guardado en el dispositivo.
      </Text>

      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.totalRecords}</Text>
          <Text style={styles.statLabel}>Registros</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{summary.uniqueExercises}</Text>
          <Text style={styles.statLabel}>Ejercicios</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValueAccent}>{summary.maxWeight} kg</Text>
          <Text style={styles.statLabel}>Peso máx.</Text>
        </View>
      </View>

      <View style={styles.chartPlaceholderCard}>
        <View style={styles.iconBadge}>
          <Ionicons name="stats-chart-outline" size={26} color={colors.primary} />
        </View>
        <Text style={styles.placeholderTitle}>Gráficas Dinámicas (Épica 3)</Text>
        <Text style={styles.placeholderText}>
          Aquí se mostrarán tus curvas de fuerza y volumen por ejercicio y rango de fechas con react-native-chart-kit.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: spacing.lg,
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
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  statValueAccent: {
    color: colors.primary,
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chartPlaceholderCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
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
  placeholderTitle: {
    ...typography.subtitle,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  placeholderText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
