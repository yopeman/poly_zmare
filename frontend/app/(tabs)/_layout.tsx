import React from 'react';
import { Tabs, useRouter } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';

const TabOne = () => {
  const router = useRouter();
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
          headerShown: false,
          headerTitle: 'Home',
          headerTitleStyle: {
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerRight: () => (
            <>
              <Pressable
                onPress={() => router.push('/search')}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.5 : 1,
                  marginRight: 15,
                })}
              >
                <Ionicons name="search" size={24} color="#ffffff" />
              </Pressable>
              <Pressable
                onPress={() => router.push('/setting')}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.5 : 1,
                  marginRight: 15,
                })}
              >
                <Ionicons name="ellipsis-vertical" size={20} color="#ffffff" />
              </Pressable>
            </>
          ),
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ color, size }) => (
            <Feather name="plus-square" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Create Post',
          tabBarButton: () => null,
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Liked',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="favorite" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Saved Videos',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'My Profile',
          tabBarButton: () => null,
        }}
      />
      <Tabs.Screen
        name="download"
        options={{
          title: 'Downloads',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="download" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Downloads',
        }}
      />
    </Tabs>
  )
}

const TabTwo = () => {
  const router = useRouter();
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
          headerShown: false,
          headerTitle: 'Home',
          headerTitleStyle: {
            color: '#ffffff',
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerStyle: {
            backgroundColor: '#000000',
          },
          headerRight: () => (
            <>
              <Pressable
                onPress={() => router.push('/search')}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.5 : 1,
                  marginRight: 15,
                })}
              >
                <Ionicons name="search" size={24} color="#ffffff" />
              </Pressable>
              <Pressable
                onPress={() => router.push('/setting')}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.5 : 1,
                  marginRight: 15,
                })}
              >
                <Ionicons name="ellipsis-vertical" size={20} color="#ffffff" />
              </Pressable>
            </>
          ),
        }}
      />
      <Tabs.Screen
        name="saved"
        options={{
          title: 'Liked',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="favorite" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Saved Videos',
        }}
      />
      <Tabs.Screen
        name="post"
        options={{
          title: 'Post',
          tabBarIcon: ({ color, size }) => (
            <Feather name="plus-square" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Create Post',
          tabBarButton: undefined,
        }}
      />
      <Tabs.Screen
        name="download"
        options={{
          title: 'Downloads',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="download" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Downloads',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'My Profile',
          tabBarButton: undefined,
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