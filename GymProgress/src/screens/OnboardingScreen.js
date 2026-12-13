import { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { spacing, radii } from '../theme/theme';

export default function OnboardingScreen() {
  const { updateUserName } = useUser();
  const { colors, typography } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);

  const [nameInput, setNameInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleContinue = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      Alert.alert('Tu nombre', 'Por favor ingresa tu nombre para personalizar GymProgress.');
      return;
    }

    setIsSaving(true);
    const result = await updateUserName(trimmed);
    setIsSaving(false);

    if (!result.ok) {
      Alert.alert('Error', 'No pudimos guardar tu nombre. Intenta de nuevo.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons name="barbell" size={34} color={colors.primary} />
          </View>

          <Text style={styles.title}>¡Bienvenido a GymProgress!</Text>
          <Text style={styles.subtitle}>
            Registra tus pesos, organiza tus rutinas y haz seguimiento de tu progreso en el gimnasio.
          </Text>

          <Text style={styles.label}>¿Cómo te llamas?</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej. Kevin"
            placeholderTextColor={colors.textMuted}
            value={nameInput}
            onChangeText={setNameInput}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={handleContinue}
            maxLength={40}
          />

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              isSaving && styles.buttonDisabled,
            ]}
            onPress={handleContinue}
            disabled={isSaving}
          >
            <Text style={styles.buttonText}>
              {isSaving ? 'Guardando...' : 'Comenzar entrenamiento'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color={colors.onPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(colors, typography) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    container: {
      flex: 1,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radii.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    iconContainer: {
      width: 64,
      height: 64,
      borderRadius: radii.lg,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
      marginBottom: spacing.md,
    },
    title: {
      ...typography.title,
      textAlign: 'center',
      marginBottom: spacing.xs,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 15,
      textAlign: 'center',
      lineHeight: 22,
      marginBottom: spacing.lg,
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
      paddingVertical: 14,
      marginBottom: spacing.lg,
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: spacing.xs,
      backgroundColor: colors.primary,
      borderRadius: radii.md,
      paddingVertical: 14,
    },
    buttonPressed: {
      backgroundColor: colors.primaryPressed,
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    buttonText: {
      color: colors.onPrimary,
      fontSize: 16,
      fontWeight: '700',
    },
  });
}
