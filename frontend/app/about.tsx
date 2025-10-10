// AboutScreen.tsx
import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
} from "react-native";

type Props = {
  navigation?: any;
};

const APP_VERSION = "1.0.0";

export default function AboutScreen({ navigation }: Props) {
  const handleOpenLink = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else alert("Can't open the link on this device.");
    } catch (err) {
      console.warn("open link error:", err);
    }
  };

  const handleSendEmail = () => {
    const email = "support@poly-zmare.app";
    const subject = encodeURIComponent("Poly Zmare App - Feedback / Support");
    const body = encodeURIComponent("Hello Poly Zmare team,\n\n");
    const url = `mailto:${email}?subject=${subject}&body=${body}`;
    handleOpenLink(url);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Poly Zmare</Text>
      <Text style={styles.subtitle}>Mezmur Library & Player</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What is Poly Zmare?</Text>
        <Text style={styles.cardText}>
          Poly Zmare is a mobile application for Ethiopian Orthodox Tewahedo Church
          mezmur enthusiasts. Discover, play, read, and download mezmur poems and their audio files.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Objectives</Text>
        <Text style={styles.cardText}>• Centralize mezmur content (audio + poem)</Text>
        <Text style={styles.cardText}>• Provide online streaming & offline downloads</Text>
        <Text style={styles.cardText}>• Deliver a native, user-friendly mobile experience</Text>
        <Text style={styles.cardText}>• Build a scalable backend & public API</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tech Stack</Text>
        <Text style={styles.cardText}>• Backend: Node.js + Express</Text>
        <Text style={styles.cardText}>• Database: MongoDB (Mongoose)</Text>
        <Text style={styles.cardText}>• Files: Cloudinary</Text>
        <Text style={styles.cardText}>• Mobile: React Native (Expo)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Key Features</Text>
        <Text style={styles.cardText}>• Search & discover mezmur</Text>
        <Text style={styles.cardText}>• Stream and download audio</Text>
        <Text style={styles.cardText}>• Read poems (markdown or image)</Text>
        <Text style={styles.cardText}>• Bookmarks (saved mezmur) & Downloads</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Credits</Text>
        <Text style={styles.cardText}>Project: Poly Zmare — Mezmur Library & Player</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Version</Text>
        <Text style={styles.cardText}>{APP_VERSION}</Text>
      </View>

     

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 18,
    paddingBottom: 40,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#444",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#f8f8f8",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    marginBottom: 4,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: "#2b6cb0",
    borderRadius: 10,
    minWidth: "48%",
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  ghostButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
  },
  ghostButtonText: {
    color: "#2b6cb0",
  },
});
