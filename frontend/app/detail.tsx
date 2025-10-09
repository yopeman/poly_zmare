import React, { useEffect, useState } from 'react';
import { useLocalSearchParams } from "expo-router";
import MezmurDisplay from '@/components/mezmurDisplay';
import {
  StyleSheet, 
  Text, 
  View,
  Alert,
} from 'react-native';
import { Audio } from 'expo-av';


export default function DetailScreen() {
  const [currentAudio, setCurrentAudio] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur as string) : null;


    const playSound = async () => {
      try {
        // Stop current audio
        if (currentAudio) {
          await currentAudio.stopAsync();
          await currentAudio.unloadAsync();
          setCurrentAudio(null);
        }
  
        const { sound } = await Audio.Sound.createAsync(
          { uri: item.audioUrl },
          { shouldPlay: true }
        );
        
        sound.setOnPlaybackStatusUpdate((status: any) => {
          if (status.didJustFinish) {
            setIsPlaying(false);
          }
        });
  
        setCurrentAudio(sound);
        setIsPlaying(true);
      } catch (err) {
        console.error('Error while playing sound:', err);
        Alert.alert('Playback Error', 'Unable to play the audio. Please try again.');
      }
    };
  
    const stopSound = async () => {
      if (currentAudio) {
        await currentAudio.stopAsync();
        await currentAudio.unloadAsync();
        setCurrentAudio(null);
        setIsPlaying(false);
      }
    };
  
    const toggleSound = async () => {      
      try {
        if (!currentAudio) {
          await playSound();
          return;
        }
  
        const status = await currentAudio.getStatusAsync();
        if (status.isLoaded) {
          if (status.isPlaying) {
            await currentAudio.pauseAsync();
            setIsPlaying(false);
          } else {
            await currentAudio.playAsync();
            setIsPlaying(true);
          }
        }
      } catch (err) {
        console.error('Audio toggle error:', err);
        Alert.alert('Playback Error', 'Unable to toggle audio playback. Please try again.');
      }
    };
  
    // Play sound when index changes
    useEffect(() => { playSound() }, []);
  
    // Cleanup audio
    useEffect(() => {
      return () => {
        if (currentAudio) {
          currentAudio.unloadAsync();
        }
      };
    }, []);
  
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