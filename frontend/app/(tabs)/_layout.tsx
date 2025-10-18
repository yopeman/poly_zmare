import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import HeadBar from '@/components/headBar';
import { SafeAreaView } from 'react-native-safe-area-context';

const TabOne = () => {
  return (
    <Tabs
    <SafeAreaView>
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopColor: '#333333',
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
          justifyContent: 'space-evenly'
        },
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#888888',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#000000',
        },
        headerTintColor: '#ffffff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Poly Zmare',
          headerTitleStyle: {
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ color, size }) => (
            <Feather name="plus-square" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Post New Mezmur',
          tabBarButton: () => null,
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Liked',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="favorite" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Liked Mezmurs',
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'My Profile',
          tabBarButton: () => null,
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="download"
        options={{
          title: 'Downloads',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="download" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Downloaded Mezmurs',
          headerRight: () => (<HeadBar/>),
        }}
      />
    </Tabs>
  )
}

const TabTwo = () => {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000000',
          borderTopColor: '#333333',
          borderTopWidth: 1,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
          justifyContent: 'space-evenly'
        },
        tabBarActiveTintColor: '#ffffff',
        tabBarInactiveTintColor: '#888888',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#000000',
        },
        headerTintColor: '#ffffff',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Poly Zmare',
          headerTitleStyle: {
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Liked',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="favorite" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Liked Mezmurs',
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ color, size }) => (
            <Feather name="plus-square" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Post New Mezmur',
          tabBarButton: undefined,
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="download"
        options={{
          title: 'Download',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="download" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Downloaded Mezmurs',
          headerRight: () => (<HeadBar/>),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'My Profile',
          tabBarButton: undefined,
          headerRight: () => (<HeadBar/>),
        }}
      />
    </Tabs>
  )
}


export default function TabsLayout() {
  const { token } = useAuth();

  if (token) {
    return (
      <TabTwo />
    )
  }

  return (
    <TabOne />
  );
}