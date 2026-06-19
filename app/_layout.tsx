import React, { useEffect } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../src/modules/auth/authStore';
import { useSettingsStore } from '../src/modules/settings/settingsStore';
import { MockDatabase } from '../src/services/mock/mockDatabase';
import { ActivityIndicator, View } from 'react-native';
import { COLORS } from '../src/shared/theme/theme';

const queryClient = new QueryClient();

export default function RootLayout() {
  const initSession = useAuthStore(state => state.initSession);
  const session = useAuthStore(state => state.session);
  const authLoading = useAuthStore(state => state.isLoading);
  const initSettings = useSettingsStore(state => state.initSettings);
  const settingsInitialized = useSettingsStore(state => state.isInitialized);

  useEffect(() => {
    async function prepare() {
      // Seed Mock DB
      try {
        await MockDatabase.seed();
      } catch (err) {
        console.error('Database seeding failed', err);
      }
      
      // Init Stores
      await initSettings();
      await initSession();
    }
    prepare();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="language" />
        <Stack.Screen name="login" />
        <Stack.Screen name="role-select" />
        <Stack.Screen name="register-advocate" />
        <Stack.Screen name="register-client" />
        <Stack.Screen name="(advocate)" />
        <Stack.Screen name="(client)" />
      </Stack>
      <StatusBar style="dark" />
    </QueryClientProvider>
  );
}
