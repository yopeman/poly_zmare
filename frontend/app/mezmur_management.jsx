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
import { useRouter } from "expo-router";
import { searchMezmur } from "@/scripts/fetchMezmure";
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 2;

const MezmurManagementScreen = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [history, setHistory] = useState([]);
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
  const [pagination, setPagination] = useState({
    currentPage: 1,
    hasNextPage: false,
  });

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const borderAnim = useRef(new Animated.Value(0)).current;
  const debounceTimer = useRef(null);
  const flatListRef = useRef(null);

  // Load search history
  useEffect(() => {
    loadSearchHistory();
    
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadSearchHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem("searchHistory");
      if (stored) {
        const parsedHistory = JSON.parse(stored);
        if (Array.isArray(parsedHistory)) {
          setHistory(parsedHistory.filter(item => typeof item === 'string' && item.trim().length > 0));
        }
      }
    } catch (err) {
      console.error("Failed to load history:", err);
    }
  };

  // Input focus animation
  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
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
      handleSearch(1);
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

  // Save search history with validation
  const saveToHistory = async (term) => {
    if (!term || typeof term !== 'string' || !term.trim()) return;
    
    const cleanTerm = term.trim();
    const updated = [cleanTerm, ...history.filter((q) => q !== cleanTerm)].slice(0, 10);
    setHistory(updated);
    try {
      await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save history:", err);
    }
  };

  const removeFromHistory = async (item) => {
    const updated = history.filter((q) => q !== item);
    setHistory(updated);
    try {
      await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to remove history item:", err);
    }
  };

  const clearAllHistory = async () => {
    setHistory([]);
    try {
      await AsyncStorage.removeItem("searchHistory");
    } catch (err) {
      console.error("Failed to clear history:", err);
      Alert.alert("Error", "Failed to clear history");
    }
  };

  // Safe data validation helper
  const validateMezmurData = (data) => {
    if (!data || typeof data !== 'object') return null;
    
    return {
      id: data.id || Math.random().toString(36).substr(2, 9),
      title: data.title || 'Untitled',
      zemary: data.zemary || '',
      poemType: data.poemType || 'markdown',
      poemContent: data.poemContent || '',
    };
  };

  // Search function with improved error handling
  const performSearch = async (page, isLoadMore = false) => {
    const searchQuery = query.trim();

    try {
      if (isLoadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError("");
      }

      const res = await searchMezmur({ 
        query: searchQuery, 
        page, 
        limit: 10,
      });

      // Handle different response formats safely
      let data = [];
      if (res && typeof res === 'object') {
        if (Array.isArray(res.data)) {
          data = res.data;
        } else if (Array.isArray(res)) {
          data = res;
        } else if (res.results && Array.isArray(res.results)) {
          data = res.results;
        }
      }

      // Validate and clean the data
      const validatedData = data.map(validateMezmurData).filter(Boolean);

      if (validatedData.length > 0) {
        if (isLoadMore) {
          setResults(prev => {
            // Avoid duplicates
            const existingIds = new Set(prev.map(item => item.id));
            const newItems = validatedData.filter(item => !existingIds.has(item.id));
            return [...prev, ...newItems];
          });
        } else {
          setResults(validatedData);
          if (searchQuery) {
            saveToHistory(searchQuery);
          }
        }

        setPagination({
          currentPage: page,
          hasNextPage: validatedData.length >= 10
        });
      } else {
        if (!isLoadMore) {
          setError("No related poems found.");
          setResults([]);
        }
        setPagination(prev => ({
          ...prev,
          hasNextPage: false
        }));
      }
    } catch (err) {
      console.error("Search error:", err);
      const errorMessage = err.message || "Something went wrong. Please try again.";
      if (!isLoadMore) {
        setError(errorMessage);
        setResults([]);
      }
      Alert.alert("Search Error", errorMessage);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  // Load initial data
  useEffect(() => {
    performSearch(1);
  }, []);

  // Search handlers
  const handleSearch = (page = 1) => {
    if (!query.trim()) {
      Alert.alert("Empty Search", "Please type something to search.");
      return;
    }
    Keyboard.dismiss();
    performSearch(page, false);
  };

  const handleLoadMore = () => {
    if (!loadingMore && pagination.hasNextPage && results.length > 0) {
      const nextPage = pagination.currentPage + 1;
      performSearch(nextPage, true);
    }
  };

  const handleRefresh = () => {
    if (!query.trim()) {
      setRefreshing(false);
      return;
    }
    setRefreshing(true);
    performSearch(1, false);
  };

  // UI Helpers
  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#2a2a2a", "#3b82f6"],
  });

  const scrollToTop = () => {
    flatListRef.current?.scrollToOffset({ animated: true, offset: 0 });
  };

  // Safe image URI check
  const getImageSource = (uri) => {
    if (!uri || typeof uri !== 'string') return null;
    
    // Basic URI validation
    if (uri.startsWith('http://') || uri.startsWith('https://') || uri.startsWith('file://') || uri.startsWith('content://')) {
      return { uri };
    }
    
    return null;
  };

  // Safe navigation handler
  const handleItemPress = useCallback((item) => {
    if (!item || !item.id) {
      Alert.alert("Error", "Invalid item data");
      return;
    }

    try {
      router.push({
        pathname: "/update_mezmur",
        params: { 
          mezmur: JSON.stringify(item),
          searchQuery: query
        },
      });
    } catch (error) {
      console.error("Navigation error:", error);
      Alert.alert("Error", "Failed to navigate to update screen");
    }
  }, [router, query]);

  // Render result item with improved safety
  const renderResultItem = useCallback(
    ({ item, index }) => {
      const validatedItem = validateMezmurData(item);
      if (!validatedItem) return null;

      const imageSource = getImageSource(validatedItem.poemContent);
      
      return (
        <TouchableOpacity
          style={styles.resultBox}
          onPress={() => handleItemPress(validatedItem)}
        >
          {validatedItem.poemType === "image" && imageSource ? (
            <View style={styles.imageContainer}>
              <Image 
                source={imageSource} 
                style={styles.image} 
                resizeMode="cover"
                onError={() => console.log("Failed to load image:", validatedItem.poemContent)}
              />
              <View style={styles.editBadge}>
                <Ionicons name="create" size={12} color="#fff" />
              </View>
            </View>
          ) : validatedItem.poemType === "markdown" && validatedItem.poemContent ? (
            <View style={styles.markdownContainer}>
              <Markdown style={markdownStyles}>
                {validatedItem.poemContent.length > 100 
                  ? validatedItem.poemContent.substring(0, 100) + '...' 
                  : validatedItem.poemContent
                }
              </Markdown>
              <View style={styles.editBadge}>
                <Ionicons name="create" size={12} color="#fff" />
              </View>
            </View>
          ) : (
            <View style={styles.noContentContainer}>
              <Ionicons name="document-text" size={32} color="#71717a" />
              <Text style={styles.noContent}>No content available</Text>
              <View style={styles.editBadge}>
                <Ionicons name="create" size={12} color="#fff" />
              </View>
            </View>
          )}
          
          <Text style={styles.resultText} numberOfLines={2}>
            {validatedItem.title}
          </Text>
          
          {validatedItem.zemary && (
            <Text style={styles.zemaryText}>by {validatedItem.zemary}</Text>
          )}
          
          {index >= results.length - 2 && loadingMore && (
            <ActivityIndicator size="small" color="#3b82f6" style={styles.itemLoader} />
          )}
        </TouchableOpacity>
      );
    },
    [handleItemPress, results.length, loadingMore]
  );

  // Render footer with pagination info and load more button
  const renderFooter = () => {
    if (loadingMore) {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color="#3b82f6" />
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
          <Ionicons name="chevron-down" size={16} color="#3b82f6" />
        </TouchableOpacity>
      );
    }

    if (results.length > 0 && !pagination.hasNextPage) {
      return (
        <View style={styles.footerContainer}>
          <Text style={styles.endOfResults}>
            {`All ${results.length} mezmurs loaded`}
          </Text>
        </View>
      );
    }

    return null;
  };

  // Render history item
  const renderHistoryItem = ({ item, index }) => (
    <View style={styles.historyItemContainer}>
      <TouchableOpacity 
        onPress={() => setQuery(item)} 
        style={styles.historyTextContainer}
      >
        <Ionicons name="time-outline" size={16} color="#71717a" />
        <Text style={styles.historyItem} numberOfLines={1}>{item}</Text>
      </TouchableOpacity>
      <TouchableOpacity 
        onPress={() => removeFromHistory(item)}
        style={styles.removeHistoryButton}
      >
        <Ionicons name="close" size={16} color="#71717a" />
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
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Manage Mezmurs</Text>
        <Text style={styles.headerSubtitle}>Edit or update your spiritual poems</Text>
      </View>

      {/* Search Header */}
      <Animated.View style={[styles.searchContainer, { borderColor }]}>
        <Ionicons name="search" size={20} color="#71717a" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mezmur to edit..."
          placeholderTextColor="#71717a"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => handleSearch(1)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color="#71717a" />
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          onPress={() => handleSearch(1)} 
          style={styles.goButton}
          disabled={loading}
        >
          <Ionicons name="arrow-forward" size={20} color={loading ? "#374151" : "#fff"} />
        </TouchableOpacity>
      </Animated.View>

      {/* Loading Indicator */}
      {loading && !refreshing && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      {/* Error Message */}
      {error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="search-outline" size={48} color="#374151" />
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
              colors={["#3b82f6"]}
              tintColor="#3b82f6"
              progressBackgroundColor="#1a1a1a"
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
    </Animated.View>
  );
};

// Markdown styles for preview (dark theme)
const markdownStyles = {
  body: { 
    fontSize: 12, 
    color: '#d1d5db',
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
    backgroundColor: "#000", 
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#9ca3af",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 25,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 2,
    margin: 16,
    marginTop: 8,
  },
  searchIcon: { 
    marginRight: 12 
  },
  searchInput: { 
    flex: 1, 
    fontSize: 16,
    color: '#fff',
    paddingVertical: 8,
  },
  clearButton: { 
    marginHorizontal: 8,
    padding: 4,
  },
  goButton: { 
    marginLeft: 8,
    padding: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 60,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#d1d5db',
    fontWeight: '500',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 60,
  },
  errorText: {
    color: '#d1d5db',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  errorSubtext: {
    color: '#9ca3af',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  historySection: {
    paddingHorizontal: 16,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  clearAllText: {
    fontSize: 14,
    color: "#3b82f6",
    fontWeight: '600',
  },
  historyItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    marginBottom: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  historyTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyItem: { 
    color: "#fff", 
    fontSize: 16,
    marginLeft: 12,
    flex: 1,
  },
  removeHistoryButton: {
    padding: 4,
  },
  resultsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultsHeader: {
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
    marginBottom: 16,
  },
  resultsCount: {
    fontSize: 16,
    color: '#d1d5db',
    fontWeight: '600',
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  resultBox: {
    width: ITEM_WIDTH,
    backgroundColor: "#1a1a1a",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    position: 'relative',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  image: { 
    width: "100%", 
    height: 120, 
    borderRadius: 12,
    backgroundColor: '#2a2a2a',
  },
  markdownContainer: {
    minHeight: 80,
    marginBottom: 12,
    padding: 4,
    position: 'relative',
  },
  editBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultText: { 
    color: "#fff", 
    fontSize: 15, 
    fontWeight: "700",
    marginBottom: 6,
  },
  zemaryText: { 
    color: "#9ca3af", 
    fontSize: 13,
    fontStyle: 'italic',
  },
  noContentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 120,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginBottom: 12,
    position: 'relative',
  },
  noContent: {
    color: "#9ca3af",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    fontStyle: "italic",
  },
  itemLoader: {
    marginTop: 12,
  },
  footerContainer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    color: '#9ca3af',
    fontSize: 14,
    marginTop: 12,
  },
  loadMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  loadMoreText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  endOfResults: {
    color: '#9ca3af',
    fontSize: 14,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

export default MezmurManagementScreen;