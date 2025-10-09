import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';

import { Link, useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { MaterialIcons, FontAwesome } from '@expo/vector-icons';

// 👇 ADD THIS LINE BELOW OTHER IMPORTS
import * as Linking from 'expo-linking';


export default function LoginScreen() {
    const router = useRouter();
    const { setToken,setAdminInfo } = useAuth(); 

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false); 

    // const handleLogin = async () => {
    //     if (loading) return; 
    //     setLoading(true);

    //     try {
    //         const res = await fetch('http://192.168.42.126:7000/api/auth/login', {
    //             method: 'POST',
    //             headers: { 'Content-Type': 'application/json' },
    //             body: JSON.stringify({ email, password }),
    //         });

    //         const data = await res.json();
    //         if (res.ok) {
    //             setToken(data.data.token);
    //             setAdminInfo(data.data.admin);
    //             Alert.alert('Login Successful', 'Welcome back, admin!');
    //             router.replace('/user_management'); 

    //         } else {
    //             Alert.alert('Login Failed', data.message || 'Invalid credentials');
    //         }
    //     } catch (error) {
    //         console.error('Login error:', error);
    //         Alert.alert('Error', 'Something went wrong. Please check your network.');
    //     } finally {
    //         setLoading(false);
    //     }
    // };
    const handleLogin = async () => {
  if (loading) return;
  setLoading(true);

  const BASE_URL =
    Platform.OS === 'web'
      ? 'http://localhost:7000' // if running backend locally in same PC as web
      : 'http://192.168.42.126:7000'; // for Android/iOS Expo Go

  try {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const text = await res.text();
    const data = text ? JSON.parse(text) : {};

    if (res.ok) {
      setToken(data.data.token);
      setAdminInfo(data.data.admin);
      Alert.alert('Login Successful', 'Welcome back, admin!');
      router.replace('/user_management');
    } else {
      Alert.alert('Login Failed', data.message || 'Invalid credentials');
    }
  } catch (error) {
    console.error('Login error:', error);
    Alert.alert('Error', 'Something went wrong. Please check your network.');
  } finally {
    setLoading(false);
  }
};


    const handleSocialLogin = (platform: string) => {
        Alert.alert('Feature Coming Soon', `Login with ${platform} is not yet implemented.`);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardAvoiding}
            >
                <View style={styles.container}>
                 <Link href="/" style={styles.closeButton}>
  <MaterialIcons name="arrow-back" size={24} color="#fff" />
  <Text style={styles.backText}>Go Back</Text>
</Link>

                    <Text style={styles.title}>Log in to poly-zmare Admin</Text>

                    <Text style={styles.subtitle}>Manage your content and users.</Text>

                    <View style={styles.inputSection}>
                        <TouchableOpacity style={styles.inputOptionButton}>
                            <Text style={styles.inputOptionText}>Email / Username</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.inputOptionButton}>
                            <Text style={[styles.inputOptionText, styles.activeOptionText]}>Phone</Text>
                        </TouchableOpacity>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="Email or username"
                        placeholderTextColor="#a0a0a0"
                        onChangeText={setEmail}
                        value={email}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Password"
                        placeholderTextColor="#a0a0a0"
                        onChangeText={setPassword}
                        value={password}
                        secureTextEntry
                    />

                   <TouchableOpacity
  style={styles.forgotPasswordButton}
  onPress={() => Linking.openURL('http://localhost:7000/reset-password')}
>
  <Text style={styles.forgotPasswordText}>Forgot password?</Text>
</TouchableOpacity>


                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginButtonText}>Log in</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#000',
    },
    keyboardAvoiding: {
        flex: 1,
    },
    backText: {
        color: '#fff',
        marginLeft: 5,
        fontSize: 16,
    },
    container: {
        flex: 1,
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 20,
        backgroundColor: '#000',
        paddingTop: Platform.OS === 'android' ? 25 : 0,
    },
    closeButton: {
        position: 'absolute',
        top: Platform.OS === 'ios' ? 60 : 20,
        left: 20,
        zIndex: 1,
        padding: 5,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 100,
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: '#a0a0a0',
        marginBottom: 30,
    },
    inputSection: {
        flexDirection: 'row',
        marginBottom: 20,
        borderColor: '#333',
        borderBottomWidth: 1,
    },
    inputOptionButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    inputOptionText: {
        color: '#a0a0a0',
        fontSize: 16,
        fontWeight: '600',
    },
    activeOptionText: {
        color: '#fff',
        borderBottomWidth: 2,
        borderColor: '#E9435A',
        paddingBottom: 8,
    },
    input: {
        width: '100%',
        height: 50,
        backgroundColor: '#2C2C2C',
        borderRadius: 8,
        paddingHorizontal: 15,
        color: '#fff',
        marginBottom: 15,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#333',
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginBottom: 25,
    },
    forgotPasswordText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '500',
    },
    loginButton: {
        width: '100%',
        height: 50,
        backgroundColor: '#E9435A',
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 25,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    separatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginBottom: 25,
    },
    separatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#333',
    },
    separatorText: {
        color: '#a0a0a0',
        marginHorizontal: 10,
        fontSize: 14,
    },
    socialButtonsContainer: {
        width: '100%',
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: 50,
        backgroundColor: '#2C2C2C',
        borderRadius: 25,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#333',
    },
    socialButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
        marginLeft: 10,
    },
    bottomSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingVertical: 15,
        backgroundColor: '#121212',
        borderTopWidth: 1,
        borderColor: '#333',
    },
    bottomText: {
        color: '#a0a0a0',
        fontSize: 15,
    },
    bottomLink: {
        color: '#E9435A',
        fontSize: 15,
        fontWeight: 'bold',
        marginLeft: 5,
    },
});