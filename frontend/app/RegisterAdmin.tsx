import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert,Platform } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function RegisterAdmin() {
  const { token } = useAuth();
  const router = useRouter();

  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [isMounted, setIsMounted] = useState(false);

    const BASE_URL =
      Platform.OS === 'web'
        ? 'http://localhost:7000' 
        : 'http://192.168.42.126:7000'; 
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (isMounted && !token) {
      router.replace('/login'); 
    }
  }, [isMounted, token]);

  const handleRegister = async () => {
    const { username, email, password } = formData;
    if (!username || !email || !password) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    try {
      const res = await fetch(`${BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();
      if (data.success) {
        Alert.alert('Success', 'Admin registered successfully');
        setFormData({ username: '', email: '', password: '' });
        router.push('/user_management'); // redirect to admin management
      } else {
        Alert.alert('Error', data.message);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Server error. Please try again.');
    }
  };

  if (!isMounted || !token) return null; 

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register New Admin</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={formData.username}
        onChangeText={(text) => setFormData({ ...formData, username: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={formData.email}
        onChangeText={(text) => setFormData({ ...formData, email: text })}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={formData.password}
        onChangeText={(text) => setFormData({ ...formData, password: text })}
        secureTextEntry
      />
      <Button title="Register Admin" onPress={handleRegister} color="#4caf50" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 5, padding: 10, marginBottom: 10 },
});
