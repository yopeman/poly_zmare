import React, { useEffect } from 'react';
import { useLocalSearchParams } from "expo-router";
import MezmurDisplay from '@/components/mezmurDisplay';
import {
  StyleSheet, 
  Text, 
  View,
} from 'react-native';
import { useAudio } from '@/contexts/AudioContext'; // Import the audio context

export default function DetailScreen() {
  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur as string) : null;

  // Use the audio context
  const { playSound, toggleSound, isPlaying } = useAudio();

  // Play sound when component mounts
  useEffect(() => { 
    if (item?.audioUrl) {
      playSound(item.audioUrl);
    }
  }, []);

  // Note: Audio cleanup is now handled by the AudioContext provider
  // so we don't need the cleanup useEffect anymore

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
      toggleSound={toggleSound}
      isPlaying={isPlaying}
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