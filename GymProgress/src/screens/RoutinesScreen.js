import { useState, useCallback } from 'react';
import { Text, View, ScrollView, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadExercises } from '../services/storageService';
import { DEFAULT_EXERCISES } from './HomeScreen';
import { colors, spacing, radii, typography } from '../theme/theme';

export default function RoutinesScreen({ navigation }) {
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

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.bannerCard}>
        <View style={styles.bannerHeader}>
          <View style={styles.iconBadge}>
            <Ionicons name="barbell-outline" size={22} color={colors.primary} />
          </View>
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Plantillas y Rutinas</Text>
            <Text style={styles.bannerSubtitle}>
              Historial registrado y base lista para el constructor de rutinas V2.0.
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.actionButtonPressed,
          ]}
          onPress={() => navigation.navigate('Inicio')}
        >
          <Ionicons name="add-circle-outline" size={18} color={colors.onPrimary} />
          <Text style={styles.actionButtonText}>Registrar nuevo ejercicio</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Ejercicios guardados ({exercises.length})</Text>

      {exercises.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>
            Aún no tienes ejercicios guardados. Registra el primero desde Inicio.
          </Text>
        </View>
      ) : (
        exercises.map((exercise) => (
          <View key={exercise.id} style={styles.routineCard}>
            <Text style={styles.routineName}>{exercise.nombre}</Text>
            <View style={styles.metricsRow}>
              <Text style={styles.metricText}>Peso: {exercise.peso} kg</Text>
              <Text style={styles.metricText}>Reps: {exercise.repeticiones}</Text>
              <Text style={styles.accentMetric}>
                Meta: {exercise.nuevo_objetivo_repeticiones}
              </Text>
            </View>
            {exercise.fecha ? (
              <Text style={styles.dateText}>Fecha: {exercise.fecha}</Text>
            ) : null}
          </View>
        ))
      )}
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
  bannerCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  bannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    ...typography.subtitle,
    marginBottom: 4,
  },
  bannerSubtitle: {
    ...typography.caption,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 12,
  },
  actionButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  actionButtonText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  sectionTitle: {
    ...typography.subtitle,
    marginBottom: spacing.sm,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  routineCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  routineName: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metricText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  accentMetric: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  dateText: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
