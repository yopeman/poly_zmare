import React from 'react';
import { Link, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AudioProvider } from '@/contexts/AudioContext';
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const Screens = () => {
  const { token } = useAuth();

  return (
    <>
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
        {!token ? 
        <Stack.Screen
          name="(tabs)"
          options={{
            // headerShown: false,
          }}
        /> : <Stack.Screen 
          name="default_tabs"
          options={{
            // headerShown: false,
          }} 
        />}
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
            headerLeft: () => (
              <Link href="/">
                <MaterialIcons name='arrow-back' color="#fff" size={32} style={{padding: 8, marginLeft: 4}} />
              </Link>
            )
          }} 
        />
        {token && <Stack.Screen 
          name="user_management" 
          options={{
            title: 'Manage Users',
            headerBackTitle: 'Back',
          }} 
        />}
        {token && <Stack.Screen 
          name="mezmur_management" 
          options={{
            title: 'Manage Mezmur',
            headerBackTitle: 'Back',
          }} 
        />}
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
        {token && <Stack.Screen
          name="update_mezmur"
          options={{
            title: "Edit Mezmur",
            headerBackTitle: 'Back',
          }} />}
        {token && <Stack.Screen
          name="admin_register"
          options={{
            title: "Register New Admin",
            headerBackTitle: 'Back',
          }} />}
      </Stack>
    </>
  );
}



export default function RootLayout() {    
  return (
    <AuthProvider>
      <AudioProvider>
        <SafeAreaProvider>
          <SafeAreaView style={{
              flex: 1,
              backgroundColor: '#000',
            }}
            edges={['bottom']}
            >
                <Screens/>
            </SafeAreaView>       
        </SafeAreaProvider>
      </AudioProvider>
    </AuthProvider>
  );
}
