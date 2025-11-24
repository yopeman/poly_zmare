import React, { useCallback, useState } from 'react';
import { useLocalSearchParams, useFocusEffect } from "expo-router";
import MezmurDisplay from '@/components/mezmurDisplay';
import {
  StyleSheet, 
  Text, 
  View,
} from 'react-native';
import { useAudio } from '@/contexts/AudioContext';

export default function DetailScreen() {
  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur) : null;
  const [refreshing, setRefreshing] = useState(false);

  const { stopSound } = useAudio();

  // useFocusEffect(
  //   useCallback(() => {
  //     return () => {        
  //       (async () => {
  //         await stopSound();
  //       })()
  //     };
  //   }, [])
  // );

  useFocusEffect(
    useCallback(() => {
      setRefreshing(true);
      return () => {
        setRefreshing(false);
      };
    }, [])
  );

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: No details available.</Text>
      </View>
    );
  }

  return (
    <MezmurDisplay 
      item={item}
      isCurrent={refreshing}
    />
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
});