import { useState, useEffect } from 'react';
import {
  Text,
  View,
  TextInput,
  Pressable,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useUser } from '../context/UserContext';
import { colors, spacing, radii, typography } from '../theme/theme';

export default function ProfileScreen() {
  const { userName, updateUserName } = useUser();
  const [nameInput, setNameInput] = useState(userName);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setNameInput(userName);
  }, [userName]);

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      Alert.alert('Nombre requerido', 'Ingresa un nombre válido para tu perfil.');
      return;
    }

    setIsSaving(true);
    const result = await updateUserName(trimmed);
    setIsSaving(false);

    if (!result.ok) {
      Alert.alert('Error', 'No se pudo actualizar tu nombre.');
      return;
    }

    Alert.alert('¡Perfil actualizado!', `Tu saludo ahora mostrará "${result.profile.name}".`);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={34} color={colors.primary} />
        </View>
        <Text style={styles.name}>{userName || 'Atleta GymProgress'}</Text>
        <Text style={styles.role}>Perfil local · Modo Oscuro Global activo</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Saludo personalizado</Text>
        <Text style={styles.label}>Tu nombre</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej. Kevin"
          placeholderTextColor={colors.textMuted}
          value={nameInput}
          onChangeText={setNameInput}
          autoCapitalize="words"
          maxLength={40}
        />
        <Pressable
          style={({ pressed }) => [
            styles.saveButton,
            pressed && styles.saveButtonPressed,
            isSaving && styles.saveButtonDisabled,
          ]}
          onPress={handleSaveName}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Guardando...' : 'Guardar nombre'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>Estado de la aplicación</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tema visual</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Oscuro (Alto contraste)</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Almacenamiento</Text>
          <Text style={styles.infoValue}>AsyncStorage local</Text>
        </View>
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
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  name: {
    ...typography.subtitle,
    marginBottom: 4,
  },
  role: {
    ...typography.caption,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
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
  saveButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveButtonPressed: {
    backgroundColor: colors.primaryPressed,
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    color: colors.onPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  infoLabel: {
    color: colors.textSecondary,
    fontSize: 15,
  },
  infoValue: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  badgeText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
