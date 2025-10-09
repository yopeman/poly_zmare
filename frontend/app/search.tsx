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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Markdown from "react-native-markdown-display";
import { useRouter } from "expo-router";
import { searchMezmur } from "@/scripts/fetchMezmure";

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 2; // 2-column grid

type SearchResult = {
  id: string;
  title: string;
  poemType?: "markdown" | "image";
  poemContent?: string;
  zemary?: string;
};

const SearchScreen: React.FC = () => {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const borderAnim = useRef(new Animated.Value(0)).current;
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  /* ----------------------------- Load history ----------------------------- */
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem("searchHistory");
        if (stored) setHistory(JSON.parse(stored));
      } catch (err) {
        console.error("Failed to load history:", err);
      }
    })();
  }, []);

  /* -------------------------- Input focus animation ----------------------- */
  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  /* --------------------------- Debounced search --------------------------- */
  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (!query.trim()) {
      setResults([]);
      setError("");
      return;
    }

    debounceTimer.current = setTimeout(() => {
      performSearch(query);
    }, 500);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query]);

  /* --------------------------- Save to history ---------------------------- */
  const saveHistory = async (term: string) => {
    const updated = [term, ...history.filter((q) => q !== term)].slice(0, 10);
    setHistory(updated);
    try {
      await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
    } catch (err) {
      console.error("Failed to save history:", err);
    }
  };

  const removeHistoryItem = async (item: string) => {
    const updated = history.filter((q) => q !== item);
    setHistory(updated);
    await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
  };

  /* ------------------------------ Search API ------------------------------ */
  const performSearch = async (searchTerm: string) => {
    setLoading(true);
    setError("");

    try {
      const res = await searchMezmur({ query: searchTerm, setLoading, limit: 100 });
      const data = res?.data ?? [];

      if (data.length) {
        setResults(data);
        saveHistory(searchTerm);
      } else {
        setResults([]);
        setError("No related poems found.");
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  /* ----------------------------- UI Functions ----------------------------- */
  const handleSearch = () => {
    if (!query.trim()) {
      Alert.alert("Empty Search", "Please type something to search.");
      return;
    }
    Keyboard.dismiss();
    performSearch(query);
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ddd", "#ab8bff"],
  });

  /* --------------------------- Render result item ------------------------- */
  const renderResultItem = useCallback(
    ({ item }: { item: SearchResult }) => (
      <TouchableOpacity
        style={styles.resultBox}
        onPress={() =>
          router.push({
            pathname: "/detail",
            params: { mezmur: JSON.stringify(item) },
          })
        }
      >
        {item.poemType === "image" && item.poemContent ? (
          <Image source={{ uri: item.poemContent }} style={styles.image} />
        ) : item.poemType === "markdown" && item.poemContent ? (
          <Markdown style={{ body: { fontSize: 12 } }}>{item.poemContent}</Markdown>
        ) : (
          <Text style={styles.noContent}>No content available</Text>
        )}
        <Text style={styles.resultText} numberOfLines={2}>
          {item.title}
        </Text>
        {item.zemary && <Text style={styles.zemaryText}>by {item.zemary}</Text>}
      </TouchableOpacity>
    ),
    [router]
  );

  /* ------------------------------- UI Render ------------------------------ */
  return (
    <View style={styles.container}>
      {/* Search bar */}
      <Animated.View style={[styles.searchContainer, { borderColor }]}>
        <Ionicons name="search" size={20} color="#888" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search mezmur..."
          placeholderTextColor="#888"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")} style={styles.clearButton}>
            <Ionicons name="close-circle" size={18} color="#888" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={handleSearch} style={styles.goButton}>
          <Ionicons name="arrow-forward" size={20} color="#000" />
        </TouchableOpacity>
      </Animated.View>

      {/* Loading */}
      {loading && <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />}

      {/* Error message */}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {/* History */}
      {!loading && !results.length && history.length > 0 && (
        <View style={{ marginTop: 16 }}>
          <Text style={styles.sectionTitle}>Recent Searches</Text>
          <FlatList
            data={history}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item }) => (
              <View style={styles.historyItemContainer}>
                <TouchableOpacity onPress={() => setQuery(item)} style={{ flex: 1 }}>
                  <Text style={styles.historyItem}>{item}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removeHistoryItem(item)}>
                  <Ionicons name="close" size={18} color="#888" />
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <FlatList
          style={{ marginTop: 16 }}
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderResultItem}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 12 }}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
          maxToRenderPerBatch={6}
          initialNumToRender={6}
        />
      )}
    </View>
  );
};

/* ----------------------------- Styles ----------------------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f8f8",
    borderRadius: 25,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16 },
  clearButton: { marginHorizontal: 6 },
  goButton: { marginLeft: 8 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
    marginBottom: 8,
    marginLeft: 2,
  },
  historyItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    marginBottom: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  historyItem: { color: "#000", fontSize: 15 },
  resultBox: {
    width: ITEM_WIDTH,
    backgroundColor: "#fafafa",
    padding: 10,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
    elevation: 2,
  },
  image: { width: "100%", height: 120, borderRadius: 8, marginBottom: 8 },
  resultText: { color: "#000", fontSize: 14, fontWeight: "600" },
  zemaryText: { color: "#555", fontSize: 12, marginTop: 2 },
  noContent: {
    color: "#999",
    fontSize: 13,
    textAlign: "center",
    marginVertical: 8,
    fontStyle: "italic",
  },
  errorText: {
    color: "red",
    marginTop: 12,
    textAlign: "center",
    fontWeight: "600",
  },
});

export default SearchScreen;
