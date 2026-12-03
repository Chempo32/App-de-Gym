import { useState, useCallback } from 'react';
import {
  Text,
  View,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadExercises, appendExercise } from '../services/storageService';
import { colors, spacing, radii, typography } from '../theme/theme';

export const DEFAULT_EXERCISES = [
  {
    id: 1,
    nombre: 'Press de Banca',
    peso: 60,
    repeticiones: 10,
    nuevo_objetivo_repeticiones: 12,
  },
];

export default function HomeScreen() {
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [targetReps, setTargetReps] = useState('');

  // Hydrate exercises whenever screen gains focus without overwriting persisted data
  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function hydrateExercises() {
        const storedExercises = await loadExercises(DEFAULT_EXERCISES);
        if (isActive) {
          setExercises(storedExercises);
        }
      }

      hydrateExercises();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const resetForm = () => {
    console.log('Se guardó correctamente el ejercicio');
    Alert.alert('¡Éxito!', '¡Ejercicio registrado con éxito!');

    setName('');
    setWeight('');
    setReps('');
    setTargetReps('');
  };

  const handleRegisterExercise = async () => {
    if (!name || !weight || !reps || !targetReps) {
      Alert.alert('Faltan datos', 'Por favor, completa todos los campos guerrer@.');
      return;
    }

    // Preserve exact AsyncStorage record field names for backward compatibility
    const newEntry = {
      id: new Date().getTime(),
      fecha: new Date().toLocaleDateString(),
      nombre: name,
      peso: weight,
      repeticiones: reps,
      nuevo_objetivo_repeticiones: targetReps,
    };

    const result = await appendExercise(newEntry, exercises);
    setExercises(result.exercises);

    if (!result.ok) {
      Alert.alert('Error', 'Hubo un problema guardando en la memoria del teléfono.');
      return;
    }

    resetForm();
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.contentContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Registrar Ejercicio</Text>
          <Text style={styles.sectionHint}>
            Agrega tu serie actual y define tu próximo objetivo.
          </Text>

          <Text style={styles.label}>Nombre:</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Press de Banca"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Peso (kg):</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 25"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={weight}
            onChangeText={setWeight}
          />

          <Text style={styles.label}>Repeticiones:</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 10"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={reps}
            onChangeText={setReps}
          />

          <Text style={styles.label}>Objetivo Nuevo:</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. 12"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
            value={targetReps}
            onChangeText={setTargetReps}
          />

          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
            onPress={handleRegisterExercise}
          >
            <Text style={styles.primaryButtonText}>Registrar Ejercicio</Text>
          </Pressable>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Tus Rutinas</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{exercises.length}</Text>
          </View>
        </View>

        {exercises.map((exercise) => (
          <View key={exercise.id} style={styles.exerciseCard}>
            <View style={styles.exerciseTopRow}>
              <Text style={styles.exerciseName}>{exercise.nombre}</Text>
              <View style={styles.goalPill}>
                <Text style={styles.goalPillText}>
                  Meta: {exercise.nuevo_objetivo_repeticiones} reps
                </Text>
              </View>
            </View>
            <Text style={styles.exerciseMeta}>
              Peso: {exercise.peso} kg  ·  Reps: {exercise.repeticiones}
            </Text>
            {exercise.fecha ? (
              <Text style={styles.exerciseDate}>Registrado: {exercise.fecha}</Text>
            ) : null}
          </View>
        ))}
      </ScrollView>
    </KeyboardAvoidingView>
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.title,
    marginBottom: spacing.xs,
  },
  sectionHint: {
    ...typography.caption,
    marginBottom: spacing.md,
  },
  label: {
    ...typography.label,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.surfaceElevated,
    color: colors.textPrimary,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.md,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  primaryButtonText: {
    color: colors.onPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  listTitle: {
    ...typography.subtitle,
  },
  countBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  countBadgeText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  exerciseCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  exerciseTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  exerciseName: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    flexShrink: 1,
  },
  goalPill: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  goalPillText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  exerciseMeta: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  exerciseDate: {
    ...typography.caption,
    marginTop: spacing.xs,
  },
});
