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
import { useFocusEffect } from 'expo-router';
import { useAudio } from '@/contexts/AudioContext';
import MezmurDisplay from '@/components/mezmurDisplay';
import { getLikedMezmurs } from '@/scripts/like';
import { fetchLikedMezmurs } from '@/scripts/fetchMezmure';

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
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const { playSound, toggleSound, isPlaying, stopSound } = useAudio();
  const flatListRef = useRef<FlatList>(null);
  const { height } = Dimensions.get('window');

  const LIMIT = 5;
  const ITEM_HEIGHT = height * 0.95;

  const onScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const index = Math.round(offsetY / ITEM_HEIGHT);

    if (currentIndex !== index) {
      setCurrentIndex(index);
    }
  }, [currentIndex, ITEM_HEIGHT]);

  const onEndReached = useCallback(() => {
    if (hasMore && mezmurs.length > 0) {
      setPage(prev => prev + 1);
    }
  }, [hasMore, mezmurs.length]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setPage(1);
    setHasMore(true);
    setError(null);
    fetchMezmurs();
  }, []);

  useEffect(() => {
    console.log(
      mezmurs.length, 
      currentIndex, 
      mezmurs[currentIndex]?.audioUrl,
      mezmurs.length > 0 && mezmurs[currentIndex]?.audioUrl ? 'play' : ''
    );
    
    if (mezmurs.length > 0 && mezmurs[currentIndex]?.audioUrl) {
      const url = mezmurs[currentIndex].audioUrl;
      const timeout = setTimeout(() => playSound(url), 150);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, mezmurs]);


  useFocusEffect(
    useCallback(() => {
      setRefreshing(true);
      return () => {
        setRefreshing(false);
      };
    }, [])
  );

  const fetchMezmurs = async () => {
    const listOfIds = await getLikedMezmurs();
    const mezmurResponse = await fetchLikedMezmurs({
      listOfIds,
      setLoading,
      setError
    });    

    if (mezmurResponse?.data) {
      setMezmurs(prev => [...mezmurs, ...mezmurResponse?.data]);
    }
    
    if (mezmurResponse?.data.length < LIMIT) {
      setHasMore(false);
    }
  }

  useEffect(() => {
    fetchMezmurs();
  }, [page, refreshing]);

  useEffect(() => {
    if (error?.status === 404) {
      setHasMore(false);
    }
  }, [error, error?.status]);

  if (loading && mezmurs.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff0055" />
        <Text style={styles.loadingText}>Loading Mezmurs...</Text>
      </View>
    );
  }

  if (error && mezmurs.length === 0 && error?.status !== 404) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error loading content</Text>
        <Text style={styles.errorSubText}>{error.message}</Text>
        <Text style={styles.retryText} onPress={() => fetchMezmurs()}>
          Tap to retry
        </Text>
      </View>
    );
  }

  if (mezmurs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No mezmurs available</Text>
        <Text style={styles.retryText} onPress={() => fetchMezmurs()}>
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
          <View style={{ height: ITEM_HEIGHT }}>
            <MezmurDisplay 
              item={item} 
              toggleSound={toggleSound}
              isPlaying={index === currentIndex && isPlaying}
            />
          </View>
        )}
        keyExtractor={(item) => item._id}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToAlignment="start"
        decelerationRate="fast"
        snapToInterval={ITEM_HEIGHT}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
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
    paddingVertical: 20,
    marginTop: 25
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