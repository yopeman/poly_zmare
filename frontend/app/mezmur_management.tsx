import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Animated,
  Image,
  Dimensions,
  Keyboard,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Markdown from "react-native-markdown-display";
import { searchMezmur } from "@/scripts/fetchMezmure";
import { useRouter } from "expo-router";
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 2;

type SearchResult = {
  id: string;
  title: string;
  poemType?: "markdown" | "image";
  poemContent?: string;
  zemary?: string;
};

type PaginationInfo = {
  currentPage: number;
  hasNextPage: boolean;
};

const MezmurManagementScreen: React.FC = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const { token } = useAuth();
  const router = useRouter();
  // Authentication guard
  useEffect(() => {
    if (!token) {
      router.replace('/login');
    }
  }, [token]);
  
  // Pagination state
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    hasNextPage: false,
  });

  const borderAnim = useRef(new Animated.Value(0)).current;
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const flatListRef = useRef<FlatList>(null);

  // Load search history
  useEffect(() => {
    loadSearchHistory();
  }, []);

  const loadSearchHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem("searchHistory");
      if (stored) setHistory(JSON.parse(stored));
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  };

  // Input focus animation
  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  // Debounced search
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (!query.trim()) {
      resetSearch();
      return;
    }

    debounceTimer.current = setTimeout(() => {
      handleSearch(1); // Reset to page 1 for new searches
    }, 500);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query]);

  const resetSearch = () => {
    setResults([]);
    setError("");
    setPagination({
      currentPage: 1,
      hasNextPage: false,
    });
  };

  // Save search history
  const saveToHistory = async (term: string) => {
    const updated = [term, ...history.filter((q) => q !== term)].slice(0, 10);
    setHistory(updated);
    try {
      await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save history:", err);
    }
  };

  const removeFromHistory = async (item: string) => {
    const updated = history.filter((q) => q !== item);
    setHistory(updated);
    await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
  };

  const clearAllHistory = async () => {
    setHistory([]);
    await AsyncStorage.removeItem("searchHistory");
  };

  // Search function with pagination
  const performSearch = async (page: number, isLoadMore: boolean = false) => {
    // if (!query.trim()) return;

    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError("");
      }

      const res = await searchMezmur({ 
        query: query.trim(), 
        setLoading: isLoadMore ? setLoadingMore : setLoading, 
        page, 
        limit: 10,
      });

      const data = res?.data ?? [];

      if (data.length > 0) {
        if (isLoadMore) {
          // Append results for pagination
          setResults(prev => [...prev, ...data]);
        } else {
          // Replace results for new search
          setResults(data);
          saveToHistory(query.trim());
        }

        setPagination({
          currentPage: page,
          hasNextPage: data.length > 0
        });
      } else {
        if (!isLoadMore) {
          setError("No related poems found.");
          setResults([]);
        }
        // If loading more and no results, we've reached the end
        setPagination(prev => ({
          ...prev,
          hasNextPage: false
        }));
      }
    } catch (err) {
      console.error("Search error:", err);
      if (!isLoadMore) {
        setError("Something went wrong. Please try again.");
      }
      Alert.alert("Error", "Failed to search. Please check your connection.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    performSearch(1);
  }, [])

  // Search handlers
  const handleSearch = (page: number = 1) => {
    Keyboard.dismiss();
    performSearch(page, false);
  };

  const handleLoadMore = () => {
    if (!loadingMore && pagination.hasNextPage) {
      const nextPage = pagination.currentPage + 1;
      performSearch(nextPage, true);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    performSearch(1, false);
  };

  // UI Helpers
  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ddd", "#ab8bff"],
  });

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  // Render result item
  const renderResultItem = useCallback(
    ({ item, index }: { item: SearchResult; index: number }) => (
      <TouchableOpacity
        style={styles.resultBox}
        onPress={() =>
          router.push({
            pathname: "/update_mezmur",
            params: { 
              mezmur: JSON.stringify(item),
              searchQuery: query // Pass search query for context
            },
          })
        }
      >
        {item.poemType === "image" && item.poemContent ? (
          <Image 
            source={{ uri: item.poemContent }} 
            style={styles.image} 
            resizeMode="cover"
          />
        ) : item.poemType === "markdown" && item.poemContent ? (
          <View style={styles.markdownContainer}>
            <Markdown style={markdownStyles}>
              {item.poemContent.length > 100 
                ? item.poemContent.substring(0, 100) + '...' 
                : item.poemContent
              }
            </Markdown>
          </View>
        ) : (
          <Text style={styles.noContent}>No content available</Text>
        )}
        
        <Text style={styles.resultText} numberOfLines={2}>
          {item.title}
        </Text>
        
        {item.zemary && (
          <Text style={styles.zemaryText}>by {item.zemary}</Text>
        )}
        
        {index >= results.length - 5 && loadingMore && (
          <ActivityIndicator size="small" color="#ab8bff" style={styles.itemLoader} />
        )}
      </TouchableOpacity>
    ),
    [router, query, results.length, loadingMore]
  );

  // Render footer with pagination info and load more button
  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color="#ab8bff" />
          <Text style={styles.footerText}>Loading more results...</Text>
        </View>
      );
    }

    if (pagination.hasNextPage && results.length > 0) {
      return (
        <TouchableOpacity 
          style={styles.loadMoreButton}
          onPress={handleLoadMore}
          disabled={loadingMore}
        >
          <Text style={styles.loadMoreText}>Load More</Text>
          <Ionicons name="chevron-down" size={16} color="#ab8bff" />
        </TouchableOpacity>
      );
    }

    if (results.length > 0 && !pagination.hasNextPage) {
      return (
        <View style={styles.footerContainer}>
          <Text style={styles.endOfResults}>
            {`All ${results.length} results loaded`}
          </Text>
        </View>
      );
    }

    return null;
  };

  // Render history item
  const renderHistoryItem = ({ item, index }: { item: string; index: number }) => (
    <View style={styles.historyItemContainer}>
      <TouchableOpacity 
        onPress={() => setQuery(item)} 
        style={styles.historyTextContainer}
      >
        <Ionicons name="time-outline" size={16} color="#888" />
        <Text style={styles.historyItem} numberOfLines={1}>{item}</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => removeFromHistory(item)}
        style={styles.removeHistoryButton}
      >
        <Ionicons name="close" size={16} color="#888" />
      </TouchableOpacity>
    </View>
  );

  // Render header with search info
  const renderHeader = () => {
    if (results.length === 0 || !query) return null;

    return (
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsCount}>
          {results.length > 0 
            ? `Found ${results.length} results for "${query}"`
            : `No results for "${query}"`
          }
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Header */}
      <Animated.View style={[styles.searchContainer, { borderColor }]}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mezmur..."
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => handleSearch(1)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          onPress={() => handleSearch(1)} 
          style={styles.goButton}
          disabled={loading}
        >
          <Ionicons name="arrow-forward" size={20} color={loading ? "#ccc" : "#000"} />
        </TouchableOpacity>
      </Animated.View>

      {/* Loading Indicator */}
      {loading && !refreshing && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#ab8bff" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      {/* Error Message */}
      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="search-outline" size={48} color="#ccc" />
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorSubtext}>Try different keywords</Text>
        </View>
      ) : null}

      {/* Search History */}
      {!loading && results.length === 0 && history.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            <TouchableOpacity onPress={clearAllHistory}>
              <Text style={styles.clearAllText}>Clear all</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={history}
            keyExtractor={(item, index) => `${item}-${index}`}
            renderItem={renderHistoryItem}
            scrollEnabled={false}
          />
        </View>
      )}

      {/* Search Results */}
      {results.length > 0 && (
        <FlatList
          ref={flatListRef}
          style={styles.resultsList}
          data={results}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderResultItem}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={renderFooter}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#ab8bff"]}
              tintColor="#ab8bff"
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.3}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          windowSize={10}
          initialNumToRender={10}
        />
      )}

      {/* Scroll to Top FAB */}
      {results.length > 8 && (
        <TouchableOpacity style={styles.fab} onPress={scrollToTop}>
          <Ionicons name="chevron-up" size={20} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
};

// Markdown styles for preview
const markdownStyles = {
  body: { 
    fontSize: 12, 
    color: '#666',
    lineHeight: 16,
  },
  paragraph: {
    marginBottom: 4,
  },
};

// Styles
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff", 
    padding: 16 
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 25,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 2,
    marginBottom: 16,
  },
  searchIcon: { 
    marginRight: 8 
  },
  searchInput: { 
    flex: 1, 
    fontSize: 16,
    color: '#000',
  },
  clearButton: { 
    marginHorizontal: 6 
  },
  goButton: { 
    marginLeft: 8 
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 40,
  },
  errorText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    textAlign: 'center',
  },
  errorSubtext: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  historySection: {
    marginTop: 8,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  clearAllText: {
    fontSize: 14,
    color: "#ab8bff",
    fontWeight: '500',
  },
  historyItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  historyTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyItem: { 
    color: "#000", 
    fontSize: 15,
    marginLeft: 8,
    flex: 1,
  },
  removeHistoryButton: {
    padding: 4,
  },
  resultsList: {
    flex: 1,
  },
  resultsHeader: {
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 12,
  },
  resultsCount: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  pageInfo: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  resultBox: {
    width: ITEM_WIDTH,
    backgroundColor: "#fafafa",
    padding: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  image: { 
    width: "100%", 
    height: 120, 
    borderRadius: 8, 
    marginBottom: 8 
  },
  markdownContainer: {
    minHeight: 80,
    marginBottom: 8,
  },
  resultText: { 
    color: "#000", 
    fontSize: 14, 
    fontWeight: "600",
    marginBottom: 4,
  },
  zemaryText: { 
    color: "#666", 
    fontSize: 12,
    fontStyle: 'italic',
  },
  noContent: {
    color: "#999",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 16,
    fontStyle: "italic",
  },
  itemLoader: {
    marginTop: 8,
  },
  footerContainer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#666',
    fontSize: 14,
    marginTop: 8,
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
  },
  loadMoreText: {
    color: '#ab8bff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  endOfResults: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ab8bff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
});

export default MezmurManagementScreen;