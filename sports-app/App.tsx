import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryProvider } from '@/providers/QueryProvider';
import { RootNavigator } from '@/navigation/RootNavigator';
import { useTheme } from '@/hooks/useTheme';

function Shell() {
  const { isDark } = useTheme();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <RootNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryProvider>
        <Shell />
      </QueryProvider>
    </SafeAreaProvider>
  );
}
