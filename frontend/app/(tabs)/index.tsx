import { searchMezmur } from '@/scripts/fetchMezmure';
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  ActivityIndicator, 
  StyleSheet, 
  Text, 
  View,
  FlatList,
  Dimensions,
  StatusBar,
  RefreshControl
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
  const [refreshing, setRefreshing] = useState(false);
  
  const { playSound, toggleSound, isPlaying, stopSound } = useAudio();
  const flatListRef = useRef<FlatList>(null);
  const { height } = Dimensions.get('window');

  // Memoized scroll handler - simplified
  const onScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / (height * 0.95));

    if (currentIndex !== index) {
      setCurrentIndex(index);
    }  
  }, [currentIndex, height]);

  // Improved onEndReached handler for pagination
  const onEndReached = useCallback(() => {
    if (hasMore && !isFetching && mezmurs.length > 0) {
      setPage(prev => prev + 1);
    }
  }, [hasMore, isFetching, mezmurs.length]);

  // Pull to refresh
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    setError(null);
    
    try {
      const mezmurResponse = await searchMezmur({ 
        page: 1, 
        limit: 10 
      });
      
      if (mezmurResponse?.data) {
        setMezmurs(mezmurResponse.data);
        setHasMore(mezmurResponse.data.length === 10);
      }
    } catch (err) {
      console.error('Refresh error:', err);
      setError({ message: 'Failed to refresh content' });
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  // Play sound when index changes
  useEffect(() => {
    if (mezmurs.length > 0 && mezmurs[currentIndex]?.audioUrl) {
      playSound(mezmurs[currentIndex].audioUrl);
    }
  }, [currentIndex, mezmurs]);

  // Improved fetch mezmurs with better error handling and state management
  const fetchMezmurs = useCallback(async (pageNum: number, isRefresh = false) => {
    if (isFetching || (!hasMore && pageNum > 1)) return;
    
    setIsFetching(true);
    try {
      const mezmurResponse = await searchMezmur({ 
        page: pageNum, 
        limit: 10 
      });
      
      if (mezmurResponse?.data && mezmurResponse.data.length > 0) {
        setMezmurs(prev => {
          if (pageNum === 1) {
            return mezmurResponse.data;
          }
          
          const existingIds = new Set(prev.map(m => m._id));
          const newItems = mezmurResponse.data.filter((m: Mezmur) => !existingIds.has(m._id));
          
          return [...prev, ...newItems];
        });
        
        // Set hasMore based on whether we got a full page
        setHasMore(mezmurResponse.data.length === 10);
      } else {
        setHasMore(false);
        if (pageNum === 1) {
          setMezmurs([]);
        }
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError({ message: 'Failed to load content' });
      
      // Only show error if it's the first page and we have no data
      if (pageNum === 1 && mezmurs.length === 0) {
        setError({ message: 'Failed to load content' });
      }
    } finally {
      setIsFetching(false);
      setLoading(false);
    }
  }, [isFetching, hasMore, mezmurs.length]);

  // Initial load
  useEffect(() => {
    fetchMezmurs(1);
  }, []);

  // Load more when page changes
  useEffect(() => {
    if (page > 1) {
      fetchMezmurs(page);
    }
  }, [page]);

  // Reset states on component mount
  useEffect(() => {
    return () => {
      // Cleanup if needed when component unmounts
    };
  }, []);

  if (loading && mezmurs.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0055" />
        <Text style={styles.loadingText}>Loading Mezmurs...</Text>
      </View>
    );
  }

  if (error && mezmurs.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading content</Text>
        <Text style={styles.errorSubText}>{error.message}</Text>
        <Text style={styles.retryText} onPress={() => fetchMezmurs(1)}>
          Tap to retry
        </Text>
      </View>
    );
  }

  if (mezmurs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No mezmurs available</Text>
        <Text style={styles.retryText} onPress={() => fetchMezmurs(1)}>
          Tap to refresh
        </Text>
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
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3} // Load more when 30% from the end
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#ff0055']}
            tintColor="#ff0055"
          />
        }
        ref={flatListRef}
        ListFooterComponent={
          hasMore ? (
            <View style={styles.footer}>
              <ActivityIndicator size="large" color="#ff0055" />
              <Text style={styles.footerText}>Loading more mezmurs...</Text>
            </View>
          ) : mezmurs.length > 8 ? (
            <View style={styles.footer}>
              <Text style={styles.footerText}>No more mezmurs</Text>
              <Text style={styles.footerSubText}>You&apos;ve reached the end</Text>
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
    marginBottom: 10,
    textAlign: 'center'
  },
  errorSubText: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20
  },
  emptyContainer: { 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#000',
    padding: 20
  },
  emptyText: {
    color: '#fff',
    fontSize: 16,
    marginBottom: 20
  },
  retryText: {
    color: '#ff0055',
    fontSize: 16,
    padding: 10
  },
  footer: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20
  },
  footerText: {
    color: '#888',
    marginTop: 10,
    fontSize: 14
  },
  footerSubText: {
    color: '#666',
    fontSize: 12,
    marginTop: 5
  }
});