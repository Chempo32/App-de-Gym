import { useState, useCallback } from 'react';
import { Text, View, ScrollView, Pressable, Alert, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { loadExercises } from '../services/storageService';
import {
  DEFAULT_ROUTINE_TEMPLATES,
  loadRoutineTemplates,
  saveRoutineTemplate,
  deleteRoutineTemplate,
} from '../services/routineTemplateService';
import TemplateBuilderModal from '../components/TemplateBuilderModal';
import { DEFAULT_EXERCISES } from './HomeScreen';
import { colors, spacing, radii, typography } from '../theme/theme';

export default function RoutinesScreen({ navigation }) {
  const [templates, setTemplates] = useState(DEFAULT_ROUTINE_TEMPLATES);
  const [exercises, setExercises] = useState([]);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function fetchData() {
        const [storedTemplates, storedExercises] = await Promise.all([
          loadRoutineTemplates(),
          loadExercises(DEFAULT_EXERCISES),
        ]);
        if (isActive) {
          setTemplates(storedTemplates);
          setExercises(storedExercises);
        }
      }

      fetchData();

      return () => {
        isActive = false;
      };
    }, [])
  );

  const handleSaveTemplate = async (templateInput) => {
    const result = await saveRoutineTemplate(templateInput);
    if (!result.ok) {
      Alert.alert('Error', 'No se pudo guardar la plantilla en el dispositivo.');
      return false;
    }

    setTemplates(result.templates);
    Alert.alert('¡Plantilla guardada!', `"${result.template.name}" ya está lista para usar.`);
    return true;
  };

  const handleDeleteTemplate = (template) => {
    Alert.alert(
      'Eliminar plantilla',
      `¿Seguro que deseas eliminar "${template.name}"? Tus entrenamientos guardados en el historial no se borrarán.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteRoutineTemplate(template.id);
            if (!result.ok) {
              Alert.alert('Error', 'No se pudo eliminar la plantilla.');
              return;
            }
            setTemplates(result.templates);
          },
        },
      ]
    );
  };

  const handleStartSession = (template) => {
    navigation.navigate('Inicio', {
      activeTemplate: template,
      sessionNonce: Date.now(),
    });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.bannerCard}>
          <View style={styles.bannerHeader}>
            <View style={styles.iconBadge}>
              <Ionicons name="barbell-outline" size={22} color={colors.primary} />
            </View>
            <View style={styles.bannerTextContainer}>
              <Text style={styles.bannerTitle}>Plantillas de Rutinas</Text>
              <Text style={styles.bannerSubtitle}>
                Inicia una sesión precargando tus ejercicios sin borrar tu historial guardado.
              </Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.actionButton,
              pressed && styles.actionButtonPressed,
            ]}
            onPress={() => setIsBuilderOpen(true)}
          >
            <Ionicons name="add-circle-outline" size={18} color={colors.onPrimary} />
            <Text style={styles.actionButtonText}>Crear plantilla personalizada</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Plantillas disponibles ({templates.length})</Text>

        {templates.map((template) => (
          <View key={template.id} style={styles.templateCard}>
            <View style={styles.templateHeader}>
              <View style={styles.templateTitleBlock}>
                <View style={styles.templateNameRow}>
                  <Text style={styles.templateName}>{template.name}</Text>
                  <View
                    style={[
                      styles.typePill,
                      !template.isPreset && styles.customPill,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typePillText,
                        !template.isPreset && styles.customPillText,
                      ]}
                    >
                      {template.isPreset ? 'Base' : 'Propia'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.templateGroup}>{template.muscleGroup}</Text>
              </View>

              {!template.isPreset ? (
                <Pressable
                  onPress={() => handleDeleteTemplate(template)}
                  hitSlop={8}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.exercisePreviewList}>
              {(template.exercises || []).map((exercise) => (
                <Text key={exercise.id} style={styles.exercisePreviewItem}>
                  • {exercise.name} ({exercise.defaultWeight || '0'} kg · {exercise.defaultReps || '0'} reps)
                </Text>
              ))}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.startButton,
                pressed && styles.startButtonPressed,
              ]}
              onPress={() => handleStartSession(template)}
            >
              <Ionicons name="play" size={16} color={colors.onPrimary} />
              <Text style={styles.startButtonText}>Iniciar sesión</Text>
            </Pressable>
          </View>
        ))}

        <Text style={[styles.sectionTitle, styles.historyHeading]}>
          Historial registrado ({exercises.length})
        </Text>

        {exercises.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Aún no tienes ejercicios guardados. Inicia una plantilla o registra uno desde Inicio.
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

      <TemplateBuilderModal
        visible={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        onSave={handleSaveTemplate}
      />
    </View>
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
  historyHeading: {
    marginTop: spacing.md,
  },
  templateCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  templateHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  templateTitleBlock: {
    flex: 1,
  },
  templateNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  templateName: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  typePill: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  customPill: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  typePillText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  customPillText: {
    color: colors.primary,
  },
  templateGroup: {
    ...typography.caption,
    marginTop: 4,
  },
  exercisePreviewList: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    gap: 4,
  },
  exercisePreviewItem: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 11,
  },
  startButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  startButtonText: {
    color: colors.onPrimary,
    fontSize: 14,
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
