import { useState, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, radii } from '../theme/theme';

export default function TemplateBuilderModal({ visible, onClose, onSave }) {
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);

  const [templateName, setTemplateName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState('');
  const [exerciseName, setExerciseName] = useState('');
  const [defaultWeight, setDefaultWeight] = useState('');
  const [defaultReps, setDefaultReps] = useState('');
  const [defaultTargetReps, setDefaultTargetReps] = useState('');
  const [draftExercises, setDraftExercises] = useState([]);

  const resetAll = () => {
    setTemplateName('');
    setMuscleGroup('');
    setExerciseName('');
    setDefaultWeight('');
    setDefaultReps('');
    setDefaultTargetReps('');
    setDraftExercises([]);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const handleAddDraftExercise = () => {
    const trimmedName = exerciseName.trim();
    if (!trimmedName) {
      Alert.alert('Falta nombre', 'Escribe el nombre del ejercicio para añadirlo a la plantilla.');
      return;
    }

    const newItem = {
      id: `draft-${Date.now()}-${draftExercises.length}`,
      name: trimmedName,
      defaultWeight: defaultWeight.trim() || '20',
      defaultReps: defaultReps.trim() || '10',
      defaultTargetReps: defaultTargetReps.trim() || defaultReps.trim() || '12',
    };

    setDraftExercises((prev) => [...prev, newItem]);
    setExerciseName('');
    setDefaultWeight('');
    setDefaultReps('');
    setDefaultTargetReps('');
  };

  const handleRemoveDraftExercise = (exerciseId) => {
    setDraftExercises((prev) => prev.filter((item) => item.id !== exerciseId));
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      Alert.alert('Falta título', 'Escribe un nombre para tu plantilla (ej. Torso Fuerza).');
      return;
    }

    let finalExercises = [...draftExercises];
    if (exerciseName.trim()) {
      finalExercises.push({
        id: `draft-${Date.now()}-pending`,
        name: exerciseName.trim(),
        defaultWeight: defaultWeight.trim() || '20',
        defaultReps: defaultReps.trim() || '10',
        defaultTargetReps: defaultTargetReps.trim() || defaultReps.trim() || '12',
      });
    }

    if (finalExercises.length === 0) {
      Alert.alert('Agrega ejercicios', 'Añade al menos un ejercicio a la plantilla antes de guardar.');
      return;
    }

    const success = await onSave({
      name: templateName.trim(),
      muscleGroup: muscleGroup.trim() || 'Rutina personalizada',
      exercises: finalExercises,
    });

    if (success) {
      resetAll();
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Nueva Plantilla</Text>
            <Pressable onPress={handleClose} hitSlop={8}>
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.label}>Nombre de la rutina</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Torso Fuerza / Lunes de Pecho"
              placeholderTextColor={colors.textMuted}
              value={templateName}
              onChangeText={setTemplateName}
            />

            <Text style={styles.label}>Día o grupo muscular</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Pecho · Tríceps"
              placeholderTextColor={colors.textMuted}
              value={muscleGroup}
              onChangeText={setMuscleGroup}
            />

            <View style={styles.divider} />

            <Text style={styles.subHeader}>Añadir ejercicios a la plantilla</Text>

            <Text style={styles.label}>Ejercicio</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej. Press Inclinado"
              placeholderTextColor={colors.textMuted}
              value={exerciseName}
              onChangeText={setExerciseName}
            />

            <View style={styles.rowInputs}>
              <View style={styles.thirdCol}>
                <Text style={styles.label}>Peso (kg)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="40"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={defaultWeight}
                  onChangeText={setDefaultWeight}
                />
              </View>
              <View style={styles.thirdCol}>
                <Text style={styles.label}>Reps</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={defaultReps}
                  onChangeText={setDefaultReps}
                />
              </View>
              <View style={styles.thirdCol}>
                <Text style={styles.label}>Meta</Text>
                <TextInput
                  style={styles.input}
                  placeholder="12"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="numeric"
                  value={defaultTargetReps}
                  onChangeText={setDefaultTargetReps}
                />
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.secondaryButtonPressed,
              ]}
              onPress={handleAddDraftExercise}
            >
              <Ionicons name="add" size={18} color={colors.primary} />
              <Text style={styles.secondaryButtonText}>Agregar ejercicio a la lista</Text>
            </Pressable>

            {draftExercises.length > 0 ? (
              <View style={styles.draftList}>
                <Text style={styles.draftListTitle}>
                  Ejercicios agregados ({draftExercises.length})
                </Text>
                {draftExercises.map((item) => (
                  <View key={item.id} style={styles.draftRow}>
                    <View style={styles.draftInfo}>
                      <Text style={styles.draftName}>{item.name}</Text>
                      <Text style={styles.draftMeta}>
                        {item.defaultWeight} kg · {item.defaultReps} reps · Meta {item.defaultTargetReps}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => handleRemoveDraftExercise(item.id)}
                      hitSlop={8}
                    >
                      <Ionicons name="trash-outline" size={20} color={colors.dangerMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
              onPress={handleSaveTemplate}
            >
              <Text style={styles.primaryButtonText}>Guardar Plantilla</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors, typography) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: radii.lg,
      borderTopRightRadius: radii.lg,
      borderTopWidth: 1,
      borderColor: colors.borderStrong,
      maxHeight: '88%',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    headerTitle: {
      ...typography.subtitle,
    },
    scrollContent: {
      padding: spacing.lg,
      paddingBottom: spacing.md,
    },
    subHeader: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: spacing.sm,
    },
    label: {
      ...typography.label,
      marginBottom: spacing.xs,
    },
    input: {
      backgroundColor: colors.surfaceElevated,
      color: colors.textPrimary,
      fontSize: 15,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      borderRadius: radii.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
      marginBottom: spacing.sm,
    },
    rowInputs: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    thirdCol: {
      flex: 1,
    },
    divider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.md,
    },
    secondaryButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      borderWidth: 1,
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
      borderRadius: radii.md,
      paddingVertical: 11,
      marginTop: spacing.xs,
    },
    secondaryButtonPressed: {
      opacity: 0.85,
    },
    secondaryButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '700',
    },
    draftList: {
      marginTop: spacing.md,
    },
    draftListTitle: {
      ...typography.label,
      marginBottom: spacing.xs,
    },
    draftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surfaceElevated,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.sm,
      marginBottom: spacing.xs,
    },
    draftInfo: {
      flex: 1,
      marginRight: spacing.sm,
    },
    draftName: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '600',
    },
    draftMeta: {
      ...typography.caption,
      marginTop: 2,
    },
    footer: {
      padding: spacing.md,
      borderTopWidth: 1,
      borderColor: colors.border,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: radii.md,
      paddingVertical: 14,
      alignItems: 'center',
    },
    primaryButtonPressed: {
      backgroundColor: colors.primaryPressed,
    },
    primaryButtonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
