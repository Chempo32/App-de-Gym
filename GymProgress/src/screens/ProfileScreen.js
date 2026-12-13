import { useState, useEffect, useMemo } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import { spacing, radii } from '../theme/theme';

export default function ProfileScreen() {
  const { userName, updateUserName } = useUser();
  const { themeId, theme, colors, typography, themes, setTheme } = useTheme();
  const styles = useMemo(() => createStyles(colors, typography), [colors, typography]);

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

  const handleSelectTheme = async (nextThemeId) => {
    const result = await setTheme(nextThemeId);
    if (!result.ok) {
      Alert.alert('Error', 'No se pudo guardar la preferencia de tema en el dispositivo.');
    }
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
        <Text style={styles.role}>
          Perfil local · Tema activo: {theme.name}
        </Text>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.themeHeader}>
          <View style={styles.themeHeaderText}>
            <Text style={styles.cardTitle}>Tema y Paleta de Colores</Text>
            <Text style={styles.cardHint}>
              Cambia el aspecto de toda la app al instante y guárdalo automáticamente.
            </Text>
          </View>
          <Ionicons name="color-palette-outline" size={22} color={colors.primary} />
        </View>

        <View style={styles.paletteGrid}>
          {themes.map((option) => {
            const isSelected = option.id === themeId;
            return (
              <Pressable
                key={option.id}
                style={({ pressed }) => [
                  styles.paletteOption,
                  isSelected && styles.paletteOptionSelected,
                  pressed && styles.paletteOptionPressed,
                ]}
                onPress={() => handleSelectTheme(option.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
              >
                <View style={styles.paletteTopRow}>
                  <View style={styles.swatchesRow}>
                    {option.previewColors.map((hex, index) => (
                      <View
                        key={`${option.id}-swatch-${index}`}
                        style={[
                          styles.swatchCircle,
                          {
                            backgroundColor: hex,
                            borderColor: option.colors.borderStrong,
                          },
                          index === 2 && styles.accentSwatchCircle,
                        ]}
                      />
                    ))}
                  </View>

                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={22}
                    color={isSelected ? colors.primary : colors.textMuted}
                  />
                </View>

                <Text
                  style={[
                    styles.paletteName,
                    isSelected && styles.paletteNameSelected,
                  ]}
                >
                  {option.name}
                </Text>
                <Text style={styles.paletteDescription}>{option.description}</Text>
              </Pressable>
            );
          })}
        </View>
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
            <Text style={styles.badgeText}>{theme.name}</Text>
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
    themeHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: spacing.sm,
      marginBottom: spacing.md,
    },
    themeHeaderText: {
      flex: 1,
    },
    cardTitle: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 4,
    },
    cardHint: {
      ...typography.caption,
    },
    paletteGrid: {
      gap: spacing.sm,
    },
    paletteOption: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: radii.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
    },
    paletteOptionSelected: {
      borderColor: colors.primary,
      backgroundColor: colors.primarySoft,
    },
    paletteOptionPressed: {
      opacity: 0.88,
    },
    paletteTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: spacing.xs,
    },
    swatchesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    swatchCircle: {
      width: 24,
      height: 24,
      borderRadius: radii.full,
      borderWidth: 1.5,
    },
    accentSwatchCircle: {
      width: 28,
      height: 28,
    },
    paletteName: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '700',
      marginBottom: 2,
    },
    paletteNameSelected: {
      color: colors.primary,
    },
    paletteDescription: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    label: {
      ...typography.label,
      marginTop: spacing.xs,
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
      marginTop: spacing.xs,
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
}
