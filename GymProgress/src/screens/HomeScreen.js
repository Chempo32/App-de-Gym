import { useState, useCallback, useEffect, useMemo } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { loadExercises, appendExercise, deleteExerciseById } from '../services/storageService';
import { usePetProgress } from '../hooks/usePetProgress';
import ExerciseCard from '../components/ExerciseCard';
import GymPetCard from '../components/GymPetCard';
import { getExercisePRInsights, normalizeExerciseName } from '../utils/workoutMetrics';
import { spacing, radii } from '../theme/theme';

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
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [reps, setReps] = useState('');
  const [targetReps, setTargetReps] = useState('');
  const [sets, setSets] = useState('3');
  const [restSeconds, setRestSeconds] = useState('90');
  const [quickLoggingId, setQuickLoggingId] = useState(null);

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

  const prInsights = useMemo(() => getExercisePRInsights(exercises), [exercises]);
  const displayedExercises = useMemo(() => [...exercises].reverse(), [exercises]);
  const petProgress = usePetProgress(exercises);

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
    setSets('3');
    setRestSeconds('90');
  };

  const handleRegisterExercise = async () => {
    if (!name || !weight || !reps || !targetReps) {
      Alert.alert('Faltan datos', 'Por favor, completa todos los campos guerrer@.');
      return;
    }

    const now = new Date();
    // Preserve exact legacy AsyncStorage keys and add backward-compatible optional fields
    const newEntry = {
      id: now.getTime(),
      fecha: now.toLocaleDateString(),
      createdAt: now.toISOString(),
      nombre: name.trim(),
      peso: weight.trim(),
      repeticiones: reps.trim(),
      nuevo_objetivo_repeticiones: targetReps.trim(),
      series: sets.trim() || '1',
      descanso: restSeconds.trim() || '90',
    };

    const result = await appendExercise(newEntry, exercises);
    setExercises(result.exercises);

    if (!result.ok) {
      Alert.alert('Error', 'Hubo un problema guardando en la memoria del teléfono.');
      return;
    }

    resetFormAfterSave(selectedTemplateExerciseId);
  };

  const handleQuickLogSet = async (sourceExercise) => {
    if (!sourceExercise) return;
    setQuickLoggingId(sourceExercise.id);

    const now = new Date();
    const quickEntry = {
      id: now.getTime(),
      fecha: now.toLocaleDateString(),
      createdAt: now.toISOString(),
      nombre: sourceExercise.nombre,
      peso: String(sourceExercise.peso ?? '0'),
      repeticiones: String(sourceExercise.repeticiones ?? '0'),
      nuevo_objetivo_repeticiones: String(sourceExercise.nuevo_objetivo_repeticiones ?? '0'),
      series: '1',
      descanso:
        sourceExercise.descanso !== undefined && sourceExercise.descanso !== null
          ? String(sourceExercise.descanso)
          : '90',
    };

    const result = await appendExercise(quickEntry, exercises);
    setQuickLoggingId(null);
    setExercises(result.exercises);

    if (!result.ok) {
      Alert.alert('Error', 'No se pudo registrar la serie rápida en el dispositivo.');
      return;
    }

    Alert.alert(
      'Serie registrada',
      `Se agregó +1 serie de ${quickEntry.nombre} (${quickEntry.peso} kg × ${quickEntry.repeticiones} reps).`
    );
  };

  const handleDeleteExercise = (exercise) => {
    if (!exercise) return;

    Alert.alert(
      '¿Eliminar ejercicio?',
      'Esta acción no se puede deshacer',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteExerciseById(exercise.id, exercises);
            if (!result.ok) {
              Alert.alert('Error', 'No se pudo eliminar el ejercicio del dispositivo.');
              return;
            }
            setExercises(result.exercises);
          },
        },
      ]
    );
  };

  const handleRemoveSessionExercise = (templateExercise) => {
    if (!activeSession || !templateExercise) return;

    Alert.alert(
      '¿Eliminar ejercicio?',
      'Esta acción no se puede deshacer',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            const remainingExercises = (activeSession.exercises || []).filter(
              (item) => item.id !== templateExercise.id
            );
            const updatedCompleted = completedTemplateIds.filter(
              (id) => id !== templateExercise.id
            );
            setCompletedTemplateIds(updatedCompleted);

            if (remainingExercises.length === 0) {
              handleFinishSession();
              return;
            }

            setActiveSession({
              ...activeSession,
              exercises: remainingExercises,
            });

            if (selectedTemplateExerciseId === templateExercise.id) {
              const nextPending = remainingExercises.find(
                (item) => !updatedCompleted.includes(item.id)
              );
              if (nextPending) {
                preloadExerciseToForm(nextPending);
              } else {
                setSelectedTemplateExerciseId(null);
              }
            }
          },
        },
      ]
    );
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

        <GymPetCard pet={petProgress} />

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
                <View
                  key={item.id}
                  style={[
                    styles.sessionExerciseRow,
                    isSelected && styles.sessionExerciseRowSelected,
                    isCompleted && styles.sessionExerciseRowCompleted,
                  ]}
                >
                  <Pressable
                    style={styles.sessionExerciseSelectArea}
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

                  <Pressable
                    style={({ pressed }) => [
                      styles.sessionDeleteButton,
                      pressed && styles.sessionDeleteButtonPressed,
                    ]}
                    onPress={() => handleRemoveSessionExercise(item)}
                    hitSlop={8}
                    accessibilityLabel="Eliminar ejercicio de la sesión"
                  >
                    <Ionicons name="trash-outline" size={16} color={colors.dangerMuted} />
                  </Pressable>
                </View>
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

          <View style={styles.rowInputs}>
            <View style={styles.halfCol}>
              <Text style={styles.label}>Peso (kg):</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. 60"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={weight}
                onChangeText={setWeight}
              />
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.label}>Repeticiones:</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej. 10"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={reps}
                onChangeText={setReps}
              />
            </View>
          </View>

          <View style={styles.rowInputs}>
            <View style={styles.thirdCol}>
              <Text style={styles.label}>Series:</Text>
              <TextInput
                style={styles.input}
                placeholder="3"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={sets}
                onChangeText={setSets}
              />
            </View>
            <View style={styles.thirdCol}>
              <Text style={styles.label}>Descanso (s):</Text>
              <TextInput
                style={styles.input}
                placeholder="90"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={restSeconds}
                onChangeText={setRestSeconds}
              />
            </View>
            <View style={styles.thirdCol}>
              <Text style={styles.label}>Meta reps:</Text>
              <TextInput
                style={styles.input}
                placeholder="12"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                value={targetReps}
                onChangeText={setTargetReps}
              />
            </View>
          </View>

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

        {displayedExercises.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No tienes ejercicios registrados todavía. Registra uno arriba o inicia una plantilla.
            </Text>
          </View>
        ) : (
          displayedExercises.map((exercise) => {
            const normalizedKey = normalizeExerciseName(exercise.nombre);
            const previousPR = prInsights.previousPRByEntryId[String(exercise.id)] ?? null;
            const overallPR = prInsights.overallMaxByName[normalizedKey] ?? null;

            return (
              <ExerciseCard
                key={exercise.id}
                exercise={exercise}
                previousPR={previousPR}
                overallPR={overallPR}
                onQuickLogSet={handleQuickLogSet}
                onDelete={handleDeleteExercise}
                isQuickLogging={quickLoggingId === exercise.id}
              />
            );
          })
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
  sessionExerciseSelectArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sessionExerciseInfo: {
    flex: 1,
  },
  sessionDeleteButton: {
    width: 30,
    height: 30,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionDeleteButtonPressed: {
    opacity: 0.75,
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
  rowInputs: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  halfCol: {
    flex: 1,
  },
  thirdCol: {
    flex: 1,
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
  });
}
