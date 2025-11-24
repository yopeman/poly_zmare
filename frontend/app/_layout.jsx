import React from 'react';
import { Link, Stack , useRouter} from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AudioProvider } from '@/contexts/AudioContext';
import { MaterialIcons } from "@expo/vector-icons";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { View, ActivityIndicator } from 'react-native';

const Screens = () => {
  const { token, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.replace('/(protected)');
      } else {
        router.push('/(public)');
      }
    }
  }, [isAuthenticated, loading]);

  if (loading) {
    return (
      <View style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <ActivityIndicator size='large' color='#f05' animating={true} />
      </View>
    );
  }

  return (
    <>
      <StatusBar 
        style="light" 
        backgroundColor="#000000"
        translucent={false}
      />
      <Stack
        screenOptions={{
          headerShown: false,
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
          name="(public)" 
          options={{ headerShown: false }}
        />
        {token && <Stack.Screen 
          name="(protected)" 
          options={{ headerShown: false }}
        />}
        <Stack.Screen 
          name="search" 
          options={{
            title: 'Search',
            headerBackTitle: 'Back',
            headerShown: true,
          }} 
        />
        <Stack.Screen 
          name="setting" 
          options={{
            title: 'Settings',
            headerBackTitle: 'Back',
            headerShown: true,
          }}
        />
        <Stack.Screen 
          name="login" 
          options={{
            title: 'Login',
            headerBackTitle: 'Back',
            headerShown: true,
            headerLeft: () => (
              <Link href="/(public)" style={{marginRight: 24}}>
                <MaterialIcons name='arrow-back' color="#fff" size={24}/>
              </Link>
            )
          }} 
        />
        {token && <Stack.Screen 
          name="user_management" 
          options={{
            title: 'Manage Users',
            headerBackTitle: 'Back',
            headerShown: true,
          }} 
        />}
        {token && <Stack.Screen 
          name="mezmur_management" 
          options={{
            title: 'Manage Mezmur',
            headerBackTitle: 'Back',
            headerShown: true,
          }} 
        />}
        <Stack.Screen 
          name="about" 
          options={{
            title: 'About',
            headerBackTitle: 'Back',
            headerShown: true,
          }} 
        />
        <Stack.Screen 
          name="help" 
          options={{
            title: 'Help & Support',
            headerBackTitle: 'Back',
            headerShown: true,
          }} 
        />
        <Stack.Screen
          name="detail"
          options={{
            title: "Mezmur Detail",
            headerBackTitle: 'Back',
            headerShown: true,
          }} />
        {token && <Stack.Screen
          name="update_mezmur"
          options={{
            title: "Edit Mezmur",
            headerBackTitle: 'Back',
            headerShown: true,
          }} />}
        {token && <Stack.Screen
          name="admin_register"
          options={{
            title: "Register New Admin",
            headerBackTitle: 'Back',
            headerShown: true,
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
