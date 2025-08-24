import React from 'react';
import { Stack } from 'expo-router';
import { SessionProvider } from '@/state/SessionProvider';

export default function RootLayout() {
  return (
    <SessionProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth" />
        <Stack.Screen name="pair" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </SessionProvider>
  );
}
