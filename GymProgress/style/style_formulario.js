import { StyleSheet } from 'react-native';
import { colors, spacing, radii } from '../src/theme/theme';

export const styles = StyleSheet.create({
  contenedor: {
    flexGrow: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },

  etiqueta: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },

  entrada: {
    color: colors.textPrimary,
    backgroundColor: colors.surfaceElevated,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    marginBottom: spacing.md,
    padding: spacing.sm,
    width: '80%',
    borderRadius: radii.md,
  },

  titulo: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.md,
  },

  Button: {
    backgroundColor: colors.primary,
    padding: spacing.sm,
    borderRadius: radii.md,
  },
});