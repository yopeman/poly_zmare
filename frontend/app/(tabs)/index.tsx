import { searchMezmur } from '@/scripts/fetchMezmure';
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
import { useAudio } from '@/contexts/AudioContext';
import MezmurDisplay from '@/components/mezmurDisplay';

export default function HomeScreen() {
  type Mezmur = {
    _id: string;
    audioUrl: string;
    [key: string]: any;
  };

  const [loading, setLoading] = useState(true);
  const [mezmurs, setMezmurs] = useState<Mezmur[]>([]);
  const [error, setError] = useState<any>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  
  const { playSound, toggleSound, isPlaying, stopSound } = useAudio();
  const flatListRef = useRef<FlatList>(null);
  const { height } = Dimensions.get('window');

  // Memoized scroll handler
  const onScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / (height * 0.95));

    if (currentIndex !== index) {
      setCurrentIndex(index);
      
      // Load more when 3 items remain
      if (hasMore && !isFetching && (mezmurs.length - 1 - index) <= 3) {
        setPage(prev => prev + 1);
      }
    }  
  }, [currentIndex, height, hasMore, isFetching, mezmurs.length]);

  // Play sound when index changes
  useEffect(() => {
    if (mezmurs.length > 0 && mezmurs[currentIndex]?.audioUrl) {
      playSound(mezmurs[currentIndex].audioUrl);
    }
  }, [currentIndex, mezmurs]);

  // Fetch mezmurs
  const fetchMezmurs = async (pageNum: number) => {
    if (isFetching || !hasMore) return;
    
    setIsFetching(true);
    try {
      const mezmurResponse = await searchMezmur({ 
        setLoading, 
        setError, 
        page: pageNum, 
        limit: 10 
      });
      
      if (mezmurResponse?.data) {
        setMezmurs(prev => {
          const existingIds = new Set(prev.map(m => m._id));
          const newItems = mezmurResponse.data.filter((m: Mezmur) => !existingIds.has(m._id));
          
          if (newItems.length === 0) {
            setHasMore(false);
          }
          
          return [...prev, ...newItems];
        });
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError({ message: 'Failed to load content' });
    } finally {
      setIsFetching(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMezmurs(1);
  }, []);

  useEffect(() => {
    if (page > 1) {
      fetchMezmurs(page);
    }
  }, [page]);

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
        <Text style={styles.emptyText}>No mezmurs available</Text>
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
          hasMore ? (
            <View style={styles.footer}>
              <ActivityIndicator size="large" color="#ff0055" />
              <Text style={styles.footerText}>Loading more...</Text>
            </View>
          ) : mezmurs.length > 5 ? (
            <View style={styles.footer}>
              <Text style={styles.footerText}>No more mezmurs</Text>
            </View>
          ) : null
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