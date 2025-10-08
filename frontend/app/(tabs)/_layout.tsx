import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';

export default function TabsLayout() {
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
          headerTitle: 'TikTok Clone',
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
          title: 'Create',
          tabBarIcon: ({ color, size }) => (
            <Feather name="plus-square" size={size} color={color} />
          ),
          headerShown: false,
          headerTitle: 'Create Post',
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
        }}
      />
    </Tabs>
  );
}