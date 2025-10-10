import { fetchLikedMezmurs } from '@/scripts/fetchMezmure';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  ActivityIndicator, 
  StyleSheet, 
  Text, 
  View,
  FlatList,
  Dimensions,
  StatusBar
} from 'react-native';
import MezmurDisplay from '@/components/mezmurDisplay';
import { getLikedMezmurs } from '@/scripts/like'
import { useFocusEffect } from 'expo-router';
import { useAudio } from '@/contexts/AudioContext'; // Import the audio context

export default function SavedScreen() {
  type Mezmur = {
    _id: string;
    audioUrl: string;
    [key: string]: any;
  };

  const [loading, setLoading] = useState(true);
  const [mezmurs, setMezmurs] = useState<Mezmur[]>([]);
  const [error, setError] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFetching, setIsFetching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  // Use the audio context
  const { playSound, toggleSound, isPlaying, stopSound } = useAudio();
  
  const flatListRef = useRef<FlatList>(null);
  const { height } = Dimensions.get('window');

  useFocusEffect(
    useCallback(() => {
      setRefreshing(true);
      return () => {
        setRefreshing(false);
      };
    }, [])
  );

  // Memoized scroll handler
  const onScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / (height * 0.95));

    if (currentIndex !== index) {
      setCurrentIndex(index);
    }  
  }, [currentIndex, height, isFetching, mezmurs.length]);

  // Fetch mezmurs
  useEffect(() => {
    const fetchMezmurs = async () => {
      if (isFetching) return;
      
      setIsFetching(true);
      try {
        const listOfIds = await getLikedMezmurs();
        const mezmurResponse = await fetchLikedMezmurs({
          listOfIds,
          setLoading,
          setError
        });    
        if (mezmurResponse?.data) {
          setMezmurs(mezmurResponse.data);
        }
      } catch (err) {
        console.error('Fetch error:', err);
        setError({ message: 'Failed to load content' });
      } finally {
        setIsFetching(false);
        setLoading(false);
      }
    };
    fetchMezmurs();
  }, [refreshing]);

  // Play sound when index changes using the audio context
  useEffect(() => {
    if (mezmurs.length > 0 && mezmurs[currentIndex]?.audioUrl) {
      playSound(mezmurs[currentIndex].audioUrl);
    }
  }, [currentIndex, mezmurs]);

  // Note: Audio cleanup is now handled by the AudioContext provider
  // so we don't need the cleanup useEffect anymore

  if (loading && mezmurs.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0055" />
        <Text style={styles.loadingText}>Loading Mezmurs...</Text>
      </View>
    );
  }

  if (error && error.status !== 404 && mezmurs.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading content</Text>
        <Text style={styles.errorSubText}>{error.message}</Text>
      </View>
    );
  }

  if (mezmurs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No saved mezmurs available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <FlatList
        data={mezmurs}
        renderItem={({ item, index }) => (
          <MezmurDisplay 
            item={item} 
            toggleSound={toggleSound}
            isPlaying={index === currentIndex && isPlaying}
          />
        )}
        keyExtractor={(item) => item._id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={height}
        scrollEventThrottle={16}
        onScroll={onScroll}
        ref={flatListRef}
        ListFooterComponent={
          (
            <View style={styles.footer}>
              <Text style={styles.footerText}>No more liked mezmurs</Text>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#000' 
  },
  loadingContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#000'
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
    fontSize: 16
  },
  errorContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20
  },
  errorText: {
    color: '#ff4444',
    fontSize: 18,
    marginBottom: 10
  },
  errorSubText: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center'
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#000'
  },
  emptyText: {
    color: '#fff',
    fontSize: 16
  },
  footer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center'
  },
  footerText: {
    color: '#888',
    marginTop: 10
  }
});