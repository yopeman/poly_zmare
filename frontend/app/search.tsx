import React, { useState, useEffect, useRef } from "react";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Markdown from "react-native-markdown-display";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");
const ITEM_WIDTH = (width - 48) / 2; // 2 columns grid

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
  const [allData, setAllData] = useState<SearchResult[]>([]);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const BASE_URL = "http://127.0.0.1:7000/api/mezmurs";

  useEffect(() => {
    loadHistory();
    fetchAllData();
  }, []);

  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isFocused]);

  useEffect(() => {
    if (query.trim() === "") {
      setResults([]);
      setError("");
    } else {
      filterResults(query);
    }
  }, [query]);

  const loadHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem("searchHistory");
      if (stored) setHistory(JSON.parse(stored));
    } catch (err) {
      console.error(err);
    }
  };

  const saveHistory = async (newQuery: string) => {
    try {
      const updated = [newQuery, ...history.filter((q) => q !== newQuery)];
      setHistory(updated);
      await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
    } catch (err) {
      console.error(err);
    }
  };

  const removeHistoryItem = async (item: string) => {
    const updated = history.filter((q) => q !== item);
    setHistory(updated);
    await AsyncStorage.setItem("searchHistory", JSON.stringify(updated));
  };

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const response = await fetch(BASE_URL);
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) setAllData(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterResults = (searchQuery: string) => {
    const q = searchQuery.toLowerCase().trim();
    const filtered = allData.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.zemary?.toLowerCase().includes(q)
    );
    if (filtered.length > 0) {
      setResults(filtered);
      setError("");
      saveHistory(searchQuery);
    } else {
      setResults([]);
      setError("No related poems found.");
    }
  };

  const handleSearch = () => {
    if (!query.trim()) {
      Alert.alert("Empty Search", "Please type something to search.");
    } else {
      filterResults(query);
    }
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["#ccc", "#ab8bff"],
  });

  const renderResultItem = ({ item }: { item: SearchResult }) => (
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
        <Image
          source={{ uri: item.poemContent }}
          style={styles.image}
          resizeMode="contain"
        />
      ) : item.poemType === "markdown" && item.poemContent ? (
        <Markdown style={{ body: { fontSize: 12 } }}>{item.poemContent}</Markdown>
      ) : (
        <Text style={styles.noContent}>No content available</Text>
      )}
      <Text style={styles.resultText}>{item.title}</Text>
      {item.zemary && <Text style={styles.zemaryText}>by {item.zemary}</Text>}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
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

      {loading && <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {!loading && history.length > 0 && results.length === 0 && (
        <FlatList
          style={{ marginTop: 16 }}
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
      )}

      {!loading && results.length > 0 && (
        <FlatList
          style={{ marginTop: 16 }}
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderResultItem}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 12 }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 25,
    paddingHorizontal: 12,
    height: 50,
    borderWidth: 2,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 16, paddingVertical: 0, zIndex: 1 },
  clearButton: { marginHorizontal: 6, zIndex: 1 },
  goButton: { marginLeft: 8, zIndex: 1 },
  historyItemContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    borderRadius: 8,
    marginBottom: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  historyItem: { color: "#000" },
  resultBox: {
    width: ITEM_WIDTH,
    backgroundColor: "#fafafa",
    padding: 10,
    borderRadius: 8,
  },
  image: { width: "100%", height: 120, borderRadius: 8, marginBottom: 8 },
  resultText: { color: "#000", fontSize: 14 },
  zemaryText: { color: "#555", fontSize: 12, marginTop: 2 },
  noContent: { color: "#000", fontSize: 14, textAlign: "center", marginVertical: 8 },
  errorText: { color: "red", marginTop: 10, textAlign: "center", fontWeight: "600" },
});

export default SearchScreen;
