import React from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="search" />
        <Stack.Screen name="setting" />
        <Stack.Screen name="login" />
        <Stack.Screen name="user_management" />
        <Stack.Screen name="mezmur_management" />
        <Stack.Screen name="about" />
        <Stack.Screen name="help" />
      </Stack>
    </AuthProvider>
  );
}
