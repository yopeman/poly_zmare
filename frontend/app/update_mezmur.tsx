import React, {useEffect} from 'react';
import { useLocalSearchParams } from "expo-router";
import {
  StyleSheet, 
  Text, 
  View,
} from 'react-native';
import { useRouter } from "expo-router";
import { useAuth } from '../contexts/AuthContext';


export default function UpdateMezmurScreen() {
  const { token } = useAuth();
  const router = useRouter();
  // Authentication guard
  useEffect(() => {
    if (!token) {
      router.replace('/login');
    }
  }, [token]);
  
  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur as string) : null;

  
  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: No details available.</Text>
      </View>
    );
  }

  return (
    <Text style={styles.text}>{JSON.stringify(item)}</Text>
  );
}


const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  errorText: {
    color: '#ff4444',
    fontSize: 18,
    marginBottom: 10
  },
  text: {
    color: '#fff'
  }
});