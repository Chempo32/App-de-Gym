import { useState, useCallback, useEffect } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../context/UserContext';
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

function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return '¡Buenos días';
  if (hour < 19) return '¡Buenas tardes';
  return '¡Buenas noches';
}

export default function HomeScreen({ route, navigation }) {
  const { userName } = useUser();
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [targetReps, setTargetReps] = useState('');

  // Active routine template session state (preloaded from RoutinesScreen without wiping history)
  const [activeSession, setActiveSession] = useState(null);
  const [selectedTemplateExerciseId, setSelectedTemplateExerciseId] = useState(null);
  const [completedTemplateIds, setCompletedTemplateIds] = useState([]);

  const activeTemplateParam = route?.params?.activeTemplate;
  const sessionNonceParam = route?.params?.sessionNonce;

  const preloadExerciseToForm = useCallback((templateExercise) => {
    if (!templateExercise) return;
    setSelectedTemplateExerciseId(templateExercise.id);
    setName(templateExercise.name || '');
    setWeight(templateExercise.defaultWeight || '');
    setReps(templateExercise.defaultReps || '');
    setTargetReps(templateExercise.defaultTargetReps || '');
  }, []);

  useEffect(() => {
    if (!activeTemplateParam) return;

    setActiveSession(activeTemplateParam);
    setCompletedTemplateIds([]);

    const firstExercise = Array.isArray(activeTemplateParam.exercises)
      ? activeTemplateParam.exercises[0]
      : null;

    if (firstExercise) {
      preloadExerciseToForm(firstExercise);
    }
  }, [activeTemplateParam, sessionNonceParam, preloadExerciseToForm]);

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

  const handleFinishSession = () => {
    setActiveSession(null);
    setSelectedTemplateExerciseId(null);
    setCompletedTemplateIds([]);
    if (navigation?.setParams) {
      navigation.setParams({ activeTemplate: undefined, sessionNonce: undefined });
    }
  };

  const resetFormAfterSave = (completedId) => {
    console.log('Se guardó correctamente el ejercicio');
    Alert.alert('¡Éxito!', '¡Ejercicio registrado con éxito!');

    if (activeSession && completedId) {
      const updatedCompleted = completedTemplateIds.includes(completedId)
        ? completedTemplateIds
        : [...completedTemplateIds, completedId];
      setCompletedTemplateIds(updatedCompleted);

      // Automatically preload the next pending exercise in the active routine template
      const nextPending = (activeSession.exercises || []).find(
        (item) => !updatedCompleted.includes(item.id)
      );

      if (nextPending) {
        preloadExerciseToForm(nextPending);
        return;
      }
    }

    setSelectedTemplateExerciseId(null);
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

    // Preserve exact AsyncStorage record field names under 'ejercicios'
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

    resetFormAfterSave(selectedTemplateExerciseId);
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
        <View style={styles.greetingCard}>
          <View style={styles.greetingTextBlock}>
            <Text style={styles.greetingTitle}>
              {getTimeGreeting()}, {userName || 'Atleta'}!
            </Text>
            <Text style={styles.greetingSubtitle}>
              ¿Listo para superar tus marcas hoy?
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.templatesShortcut,
              pressed && styles.templatesShortcutPressed,
            ]}
            onPress={() => navigation?.navigate('Rutinas')}
          >
            <Ionicons name="barbell-outline" size={16} color={colors.primary} />
            <Text style={styles.templatesShortcutText}>Plantillas</Text>
          </Pressable>
        </View>

        {activeSession ? (
          <View style={styles.sessionCard}>
            <View style={styles.sessionHeader}>
              <View style={styles.sessionTitleBlock}>
                <Text style={styles.sessionBadge}>SESIÓN ACTIVA</Text>
                <Text style={styles.sessionTitle}>{activeSession.name}</Text>
                <Text style={styles.sessionSubtitle}>
                  {activeSession.muscleGroup} · {completedTemplateIds.length}/
                  {(activeSession.exercises || []).length} completados
                </Text>
              </View>
              <Pressable
                style={styles.finishSessionButton}
                onPress={handleFinishSession}
              >
                <Text style={styles.finishSessionText}>Finalizar</Text>
              </Pressable>
            </View>

            <Text style={styles.sessionHint}>
              Toca un ejercicio para precargarlo en el formulario:
            </Text>

            {(activeSession.exercises || []).map((item) => {
              const isSelected = selectedTemplateExerciseId === item.id;
              const isCompleted = completedTemplateIds.includes(item.id);

              return (
                <Pressable
                  key={item.id}
                  style={[
                    styles.sessionExerciseRow,
                    isSelected && styles.sessionExerciseRowSelected,
                    isCompleted && styles.sessionExerciseRowCompleted,
                  ]}
                  onPress={() => preloadExerciseToForm(item)}
                >
                  <Ionicons
                    name={
                      isCompleted
                        ? 'checkmark-circle'
                        : isSelected
                          ? 'radio-button-on'
                          : 'ellipse-outline'
                    }
                    size={20}
                    color={
                      isCompleted
                        ? colors.success
                        : isSelected
                          ? colors.primary
                          : colors.textMuted
                    }
                  />
                  <View style={styles.sessionExerciseInfo}>
                    <Text
                      style={[
                        styles.sessionExerciseName,
                        isCompleted && styles.sessionExerciseNameDone,
                      ]}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.sessionExerciseMeta}>
                      Sugerido: {item.defaultWeight || '0'} kg · {item.defaultReps || '0'} reps ·
                      Meta {item.defaultTargetReps || '0'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : null}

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
  greetingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  greetingTextBlock: {
    flex: 1,
  },
  greetingTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  greetingSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  templatesShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
  },
  templatesShortcutPressed: {
    opacity: 0.85,
  },
  templatesShortcutText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  sessionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.primary,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  sessionTitleBlock: {
    flex: 1,
  },
  sessionBadge: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  sessionTitle: {
    ...typography.subtitle,
  },
  sessionSubtitle: {
    ...typography.caption,
    marginTop: 2,
  },
  finishSessionButton: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  finishSessionText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  sessionHint: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  sessionExerciseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.xs,
  },
  sessionExerciseRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  sessionExerciseRowCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  sessionExerciseInfo: {
    flex: 1,
  },
  sessionExerciseName: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  sessionExerciseNameDone: {
    color: colors.success,
  },
  sessionExerciseMeta: {
    ...typography.caption,
    marginTop: 2,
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
