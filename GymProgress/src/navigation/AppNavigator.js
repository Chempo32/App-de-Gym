import { useMemo } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../context/ThemeContext';
import { useUser } from '../context/UserContext';
import OnboardingScreen from '../screens/OnboardingScreen';
import HomeScreen from '../screens/HomeScreen';
import RoutinesScreen from '../screens/RoutinesScreen';
import ProgressScreen from '../screens/ProgressScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { spacing, radii } from '../theme/theme';

const Drawer = createDrawerNavigator();

function CustomDrawerContent(props) {
  const { userName } = useUser();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={styles.drawerScrollContainer}
    >
      <View style={styles.drawerHeader}>
        <View style={styles.brandIcon}>
          <Ionicons name="barbell" size={24} color={colors.primary} />
        </View>
        <View style={styles.brandTextContainer}>
          <Text style={styles.brandTitle}>GymProgress</Text>
          <Text style={styles.brandSubtitle} numberOfLines={1}>
            {userName ? `Hola, ${userName}` : 'Entrenamiento y Progreso'}
          </Text>
        </View>
      </View>

      <View style={styles.drawerListWrapper}>
        <DrawerItemList {...props} />
      </View>
    </DrawerContentScrollView>
  );
}

export default function AppNavigator() {
  const { userName, isLoadingProfile } = useUser();
  const { colors, navigationTheme } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (isLoadingProfile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!userName) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Drawer.Navigator
        initialRouteName="Inicio"
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.surface,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 18,
          },
          sceneStyle: {
            backgroundColor: colors.background,
          },
          drawerStyle: {
            backgroundColor: colors.surface,
            width: 280,
            borderRightWidth: 1,
            borderRightColor: colors.border,
          },
          drawerActiveTintColor: colors.primary,
          drawerActiveBackgroundColor: colors.primarySoft,
          drawerInactiveTintColor: colors.textSecondary,
          drawerLabelStyle: {
            fontSize: 15,
            fontWeight: '600',
          },
          drawerItemStyle: {
            borderRadius: radii.md,
            marginHorizontal: spacing.sm,
            marginVertical: 3,
          },
        }}
      >
        <Drawer.Screen
          name="Inicio"
          component={HomeScreen}
          options={{
            title: 'Inicio',
            drawerIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'home' : 'home-outline'}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Drawer.Screen
          name="Rutinas"
          component={RoutinesScreen}
          options={{
            title: 'Rutinas',
            drawerIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'barbell' : 'barbell-outline'}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Drawer.Screen
          name="Progreso"
          component={ProgressScreen}
          options={{
            title: 'Progreso / Gráficas',
            drawerLabel: 'Progreso / Gráficas',
            drawerIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'stats-chart' : 'stats-chart-outline'}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Drawer.Screen
          name="Perfil"
          component={ProfileScreen}
          options={{
            title: 'Perfil',
            drawerIcon: ({ color, size, focused }) => (
              <Ionicons
                name={focused ? 'person' : 'person-outline'}
                size={size}
                color={color}
              />
            ),
          }}
        />
      </Drawer.Navigator>
    </NavigationContainer>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    loadingContainer: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    drawerScrollContainer: {
      flexGrow: 1,
      backgroundColor: colors.surface,
    },
    drawerHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.lg,
      marginBottom: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    brandIcon: {
      width: 44,
      height: 44,
      borderRadius: radii.md,
      backgroundColor: colors.primarySoft,
      borderWidth: 1,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandTextContainer: {
      flex: 1,
    },
    brandTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
    },
    brandSubtitle: {
      color: colors.textMuted,
      fontSize: 12,
      marginTop: 2,
    },
    drawerListWrapper: {
      flex: 1,
      paddingTop: spacing.xs,
    },
  });
}
