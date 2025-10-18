import React, { createContext, useContext, useState, useRef, ReactNode } from 'react';
import { Audio } from 'expo-av';

interface AudioContextType {
  currentAudio: Audio.Sound | null;
  isPlaying: boolean;
  playSound: (audioUrl: string) => Promise<void>;
  stopSound: () => Promise<void>;
  toggleSound: () => Promise<void>;
  setIsPlaying: (playing: boolean) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentAudio, setCurrentAudio] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const currentAudioUrlRef = useRef<string | null>(null);

  const playSound = async (audioUrl: string) => {
    try {
      if (currentAudio) {
        try {
          await currentAudio.stopAsync();
          await currentAudio.unloadAsync();
          setCurrentAudio(null);
        } catch (error) {
          console.log(error);          
        }
      }

      if (!audioUrl) return;

      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );
      
      sound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) {
          setIsPlaying(false);
        }
      });

      setCurrentAudio(sound);
      currentAudioUrlRef.current = audioUrl;
      setIsPlaying(true);
    } catch (err) {
      console.error('Error while playing sound:', err);
    }
  };

  const stopSound = async () => {
    if (currentAudio) {
      try {
        await currentAudio.stopAsync();
        await currentAudio.unloadAsync();
        setCurrentAudio(null);
        currentAudioUrlRef.current = null;
        setIsPlaying(false);
      } catch (error) {
        console.log(error);        
      }
    }
  };

  const toggleSound = async () => {
    console.log(currentAudio);
    try {
      if (!currentAudio) return;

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
    }
  };

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (currentAudio) {
        currentAudio.unloadAsync();
      }
    };
  }, [currentAudio]);

  return (
    <AudioContext.Provider
      value={{
        currentAudio,
        isPlaying,
        playSound,
        stopSound,
        toggleSound,
        setIsPlaying
      }}
    >
      {children}
    </AudioContext.Provider>
  );
};

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (context === undefined) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};