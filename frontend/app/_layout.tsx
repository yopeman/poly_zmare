import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/contexts/AuthContext';
import { AudioProvider } from '@/contexts/AudioContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <AudioProvider>
        <StatusBar 
          style="light" 
          backgroundColor="#000000"
          translucent={false}
        />
        <Stack
          screenOptions={{
            // headerShown: false,
            headerStyle: {
              backgroundColor: '#000000',
            },
            headerTintColor: '#ffffff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            contentStyle: {
              backgroundColor: '#000000',
            },
          }}
        >
          <Stack.Screen 
            name="(tabs)" 
            options={{
              headerShown: false,
            }} 
          />
          <Stack.Screen 
            name="search" 
            options={{
              title: 'Search',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="setting" 
            options={{
              title: 'Settings',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="login" 
            options={{
              title: 'Login',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="user_management" 
            options={{
              title: 'Manage Users',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="mezmur_management" 
            options={{
              title: 'Manage Mezmur',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="about" 
            options={{
              title: 'About',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen 
            name="help" 
            options={{
              title: 'Help & Support',
              headerBackTitle: 'Back',
            }} 
          />
          <Stack.Screen
            name="detail"
            options={{
              title: "Mezmur Detail",
              headerBackTitle: 'Back',
            }} />
          <Stack.Screen
            name="update_mezmur"
            options={{
              title: "Edit Mezmur",
              headerBackTitle: 'Back',
            }} />
        </Stack>
      </AudioProvider>
    </AuthProvider>
  );
}
