import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/authStore';
import { LoadingState } from '@/components/StateViews';
import type { RootStackParamList } from './types';
import { BottomTabs } from './BottomTabs';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { MatchDetailScreen } from '@/screens/MatchDetailScreen';
import { SearchScreen } from '@/screens/SearchScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { colors, isDark } = useTheme();
  const status = useAuthStore((s) => s.status);
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  if (status === 'idle' || status === 'loading') return <LoadingState label="Starting up…" />;

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: colors.surface } }}>
        {status !== 'authenticated' ? (
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={BottomTabs} options={{ headerShown: false }} />
            <Stack.Screen
              name="MatchDetail"
              component={MatchDetailScreen}
              options={{ title: 'Match' }}
            />
            <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
