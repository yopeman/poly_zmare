// AboutScreen.tsx
import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Linking,
  Dimensions,
  TouchableOpacity
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');
const APP_VERSION = "1.0.0";

export default function AboutScreen({ navigation }) {
  const handleOpenLink = async () => {
    let url = 'https://t.me/mkpoly_mezmur';
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
      else alert("Can't open the link on this device.");
    } catch (err) {
    }
  };

  const features = [
    { icon: "search", text: "Search & discover mezmur", color: "#3b82f6" },
    { icon: "musical-notes", text: "Stream and download audio", color: "#10b981" },
    { icon: "document-text", text: "Read poems (markdown or image)", color: "#8b5cf6" },
    { icon: "bookmark", text: "Bookmarks & Downloads", color: "#f59e0b" },
  ];

  const objectives = [
    "Centralize mezmur content (audio + poem)",
    "Provide online streaming & offline downloads",
    "Deliver a native, user-friendly mobile experience",
    "Build a scalable backend & public API"
  ];

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.logoContainer}>
          <View style={styles.logo}>
            <Ionicons name="musical-notes" size={48} color="#fff" />
          </View>
        </View>
        <Text style={styles.title}>Poly Zmare</Text>
        <Text style={styles.subtitle}>Mezmur Library & Player poly_zmare</Text>
        <View style={styles.versionBadge}>
          <Text style={styles.versionText}>v{APP_VERSION}</Text>
        </View>
      </View>

      {/* App Description */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="information-circle" size={24} color="#3b82f6" />
          <Text style={styles.cardTitle}>What is Poly Zmare?</Text>
        </View>
        <Text style={styles.cardText}>
          Poly Zmare is a mobile application for Ethiopian Orthodox Tewahedo Church
          mezmur enthusiasts. Discover, play, read, and download mezmur poems and their audio files.
        </Text>
      </View>

      {/* Key Features Grid */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="sparkles" size={24} color="#f59e0b" />
          <Text style={styles.cardTitle}>Key Features</Text>
        </View>
        <View style={styles.featuresGrid}>
          {features.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={[styles.featureIcon, { backgroundColor: `${feature.color}20` }]}>
                <Ionicons name={feature.icon} size={24} color={feature.color} />
              </View>
              <Text style={styles.featureText}>{feature.text}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Objectives */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="flag" size={24} color="#10b981" />
          <Text style={styles.cardTitle}>Objectives</Text>
        </View>
        {objectives.map((objective, index) => (
          <View key={index} style={styles.listItem}>
            <Ionicons name="checkmark-circle" size={16} color="#10b981" />
            <Text style={styles.listText}>{objective}</Text>
          </View>
        ))}
      </View>

      {/* Credits */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="heart" size={24} color="#ef4444" />
          <Text style={styles.cardTitle}>Credits</Text>
        </View>
        <Text style={styles.cardText}>
          Poly Zmare: Mezmur Library & Player
        </Text>
        <Text style={[styles.cardText, { marginTop: 8 }]}>
          Built for the poly gibi gubae community
        </Text>
      </View>

      {/* Contacts */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Ionicons name="mail" size={24} color="#3b82f6" />
          <Text style={styles.cardTitle}>Contacts</Text>
        </View>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleOpenLink}
          activeOpacity={0.8}
        >
          <Ionicons name="mail" size={20} color="#000" />
          <Text style={styles.primaryBtnText}>Join In Telegram</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          © {new Date().getFullYear()} Poly Zmare. All rights reserved.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#374151',
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: "#9ca3af",
    marginBottom: 16,
    textAlign: 'center',
  },
  versionBadge: {
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#374151',
  },
  versionText: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    marginLeft: 12,
  },
  cardText: {
    fontSize: 15,
    color: "#d1d5db",
    lineHeight: 22,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  featureItem: {
    width: (width - 100) / 2,
    alignItems: 'center',
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  featureText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  listText: {
    color: '#d1d5db',
    fontSize: 15,
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
  techGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  techItem: {
    width: (width - 72) / 2,
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  techHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  techDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  techName: {
    color: '#9ca3af',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  techValue: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 32,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    flex: 1,
    marginRight: 8,
    justifyContent: "center",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#374151",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    flex: 1,
    marginLeft: 8,
    justifyContent: "center",
  },
  primaryButtonText: { 
    marginLeft: 8, 
    fontWeight: "700", 
    fontSize: 16, 
    color: "#000" 
  },
  secondaryButtonText: { 
    marginLeft: 8, 
    fontWeight: "600", 
    fontSize: 16, 
    color: "#3b82f6" 
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    color: '#6b7280',
    fontSize: 14,
    textAlign: 'center',
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 14,
    flex: 1,
    marginRight: 8,
    justifyContent: "center",
  },
  primaryBtnText: { 
    marginLeft: 8, 
    fontWeight: "700", 
    fontSize: 16, 
    color: "#000" 
  },
});