import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { clockLabel } from '@/data/clock';
import { walk } from '@/data/mock';
import { AppStateProvider, useAppState } from '@/state/app-state';
import { useAppFonts } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const ready = useAppFonts();

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) return null;

  // ExpoRoot already provides a SafeAreaProvider (C2).
  return (
    <AppStateProvider initial={{ walk: { ...walk, time: clockLabel(new Date()) } }}>
      <StatusBar style="dark" />
      <RootStack />
    </AppStateProvider>
  );
}

/** First-run gate (C1): Stack.Protected moves the user between First run and the app. */
function RootStack() {
  const { onboarded } = useAppState();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!onboarded}>
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack.Protected>
      <Stack.Protected guard={onboarded}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="picked-up" options={{ presentation: 'modal' }} />
        <Stack.Screen name="wins" />
        <Stack.Screen name="about" />
      </Stack.Protected>
    </Stack>
  );
}
