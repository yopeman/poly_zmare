import { useLocalSearchParams } from "expo-router";
import React from "react";
import { View, Text, Image, StyleSheet, ScrollView, Dimensions } from "react-native";
import Markdown from "react-native-markdown-display";

const { width } = Dimensions.get("window");

export default function DetailScreen() {
  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur as string) : null;

  if (!item) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: No details available.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Handle image type */}
      {item.poemType === "image" && item.poemContent && (
        <Image
          source={{ uri: item.poemContent }}
          style={styles.image}
          resizeMode="contain" // ensures full image is visible
        />
      )}

      {/* Handle markdown type */}
      {item.poemType === "markdown" && item.poemContent && (
        <Markdown style={{ body: { fontSize: 16 } }}>{item.poemContent}</Markdown>
      )}

      {/* Fallback if no content */}
      {!item.poemContent && <Text style={styles.noContent}>No content available</Text>}

      <Text style={styles.title}>{item.title}</Text>
      {item.zemary && <Text style={styles.zemary}>by {item.zemary}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  image: { width: width - 32, height: 300, borderRadius: 8, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 8 },
  zemary: { fontSize: 14, color: "#555", marginBottom: 16 },
  noContent: { color: "#000", fontSize: 16, textAlign: "center", marginVertical: 12 },
  errorText: { color: "red", textAlign: "center", marginTop: 20 },
});
