import React, { useState, useEffect } from 'react';
import { Tabs, useNavigation, useFocusEffect } from 'expo-router';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { BackHandler, ToastAndroid } from 'react-native';
import HeadBar from '@/components/headBar';

export default function TabsLayout() {
  const [backPressed, setBackPressed] = useState(0);
  const navigation = useNavigation();

  const backAction = () => {
    if (backPressed === 0) {
      setBackPressed(1);
      ToastAndroid.show('Press BACK again to exit', ToastAndroid.SHORT);
      
      setTimeout(() => setBackPressed(0), 2000);
    } else if (backPressed === 1) {
      BackHandler.exitApp();
    }
    return true;
  };

  useFocusEffect(
    React.useCallback(() => {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        backAction
      );

      return () => backHandler.remove();
    }, [backPressed])
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });

    return unsubscribe;
  }, [navigation]);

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
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="search" size={size} color={color} />
          ),
          headerShown: true,
          headerTitle: 'Search Mezmurs',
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
          tabBarButton: undefined,
          headerRight: () => (<HeadBar/>),
        }}
      />
    </Tabs>
  );
}