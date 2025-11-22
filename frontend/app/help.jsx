import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
  Animated,
  Dimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');

export default function HelpScreen() {
  const [expanded, setExpanded] = useState(null);

  const toggleSection = (key) => {
    setExpanded(expanded === key ? null : key);
  };

  const handleEmail = () => {
    const email = "support@poly-zmare.app";
    const subject = encodeURIComponent("Poly Zmare App - Help Request");
    const body = encodeURIComponent("Hello Poly Zmare team,\n\n");
    Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
  };

  const openDocs = async () => {
    const url = "https://example.com/docs";
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
    else Alert.alert("Cannot open link", url);
  };

  const supportItems = [
    {
      key: "markdown",
      icon: "document-text-outline",
      title: "Markdown Guide",
      color: "#3b82f6",
      content: (
        <View style={styles.cardBody}>
          <Text style={styles.bodyText}>
            Use **Markdown** to format mezmur poems. This makes your poems searchable and
            readable in the app.
          </Text>
          <Text style={styles.listTitle}>Basic Formatting:</Text>
          <Text style={styles.listItem}>• **Bold:** `**text**`</Text>
          <Text style={styles.listItem}>• *Italic:* `*text*`</Text>
          <Text style={styles.listItem}>• Headings: `#`, `##`, `###`</Text>
          <Text style={styles.listItem}>• Lists: use `-` or `*` before each line</Text>
          <Text style={styles.listItem}>• New paragraph: leave a blank line</Text>

          <Text style={[styles.listTitle, { marginTop: 16 }]}>Example:</Text>
          <View style={styles.codeBox}>
            <Text style={styles.codeText}>
              {`# ወዳንቺ የመጣው\n\nወዳንቺ የመጣው በብሩህ ደመና\nከሦስቱ አካል አንዱ ክርስቶስ ነውና\nየጠፋ በግ አዳም ታደሰ በጌታ\nባንቺ ተፈጸመ የሰው ልጆች ደስታ`}
            </Text>
          </View>
        </View>
      )
    },
    {
      key: "audio",
      icon: "musical-notes-outline",
      title: "Audio Upload Tips",
      color: "#10b981",
      content: (
        <View style={styles.cardBody}>
          <Text style={styles.bodyText}>When uploading mezmur audio:</Text>
          <Text style={styles.listItem}>• Use MP3 or M4A format.</Text>
          <Text style={styles.listItem}>
            • Recommended bitrate: 64–128 kbps for voice clarity.
          </Text>
          <Text style={styles.listItem}>
            • You can upload from device storage or record directly.
          </Text>
          <Text style={styles.listItem}>
            • Always test playback before saving.
          </Text>
        </View>
      )
    },
    {
      key: "poem",
      icon: "book-outline",
      title: "Poem Types",
      color: "#8b5cf6",
      content: (
        <View style={styles.cardBody}>
          <Text style={styles.bodyText}>
            Each mezmur can include its poem in one of the following ways:
          </Text>
          <Text style={styles.listItem}>
            • <Text style={{ fontWeight: "bold", color: '#fff' }}>Markdown</Text>: Best for text poems.
          </Text>
          <Text style={styles.listItem}>
            • <Text style={{ fontWeight: "bold", color: '#fff' }}>Image</Text>: For scanned hymn sheets.
          </Text>
        </View>
      )
    },
    {
      key: "faq",
      icon: "help-circle-outline",
      title: "FAQ & Troubleshooting",
      color: "#f59e0b",
      content: (
        <View style={styles.cardBody}>
          <Text style={styles.question}>
            My audio doesn&apos;t play after uploading.
          </Text>
          <Text style={styles.answer}>
            Ensure file format is MP3/M4A, upload fully completed, and try replaying before saving.
          </Text>

          <Text style={styles.question}>
            Poem markdown is not showing correctly.
          </Text>
          <Text style={styles.answer}>
            Add blank lines between stanzas. Avoid unsupported HTML or symbols.
          </Text>

          <Text style={styles.question}>
            How can I download a mezmur for offline?
          </Text>
          <Text style={styles.answer}>
            Tap &quot;Download&quot; in the detail screen. It will appear under the Downloads tab.
          </Text>
        </View>
      )
    }
  ];

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Section */}
      <View style={styles.headerSection}>
        <View style={styles.headerIcon}>
          <Ionicons name="help-buoy" size={32} color="#3b82f6" />
        </View>
        <Text style={styles.header}>Help & Support</Text>
        <Text style={styles.subheader}>
          Learn how to use Poly Zmare, upload mezmur, and troubleshoot issues.
        </Text>
      </View>

      {/* Support Cards */}
      {supportItems.map((item) => (
        <TouchableOpacity
          key={item.key}
          style={[
            styles.card,
            expanded === item.key && styles.cardExpanded
          ]}
          onPress={() => toggleSection(item.key)}
          activeOpacity={0.8}
        >
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Ionicons
              name={expanded === item.key ? "chevron-up" : "chevron-down"}
              size={20}
              color="#9ca3af"
            />
          </View>
          {expanded === item.key && item.content}
        </TouchableOpacity>
      ))}

      {/* Action Buttons */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleEmail}
          activeOpacity={0.8}
        >
          <Ionicons name="mail" size={20} color="#000" />
          <Text style={styles.primaryBtnText}>Contact Support</Text>
        </TouchableOpacity>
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
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  header: { 
    fontSize: 32, 
    fontWeight: "800", 
    color: "#fff", 
    marginBottom: 8,
    textAlign: 'center',
  },
  subheader: { 
    fontSize: 16, 
    color: "#9ca3af", 
    textAlign: 'center',
    lineHeight: 22,
  },
  card: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  cardExpanded: {
    borderColor: '#374151',
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  cardTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
  },
  cardBody: { 
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
  },
  bodyText: { 
    fontSize: 15, 
    color: "#d1d5db", 
    lineHeight: 22,
    marginBottom: 12,
  },
  listTitle: { 
    fontWeight: "700", 
    color: "#fff", 
    marginTop: 8,
    fontSize: 15,
    marginBottom: 6,
  },
  listItem: { 
    fontSize: 14, 
    color: "#9ca3af", 
    marginVertical: 3, 
    marginLeft: 6,
    lineHeight: 20,
  },
  codeBox: {
    backgroundColor: "#111827",
    borderRadius: 12,
    marginTop: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  codeText: { 
    color: "#e5e7eb", 
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontSize: 13,
    lineHeight: 18,
  },
  question: { 
    fontWeight: "700", 
    color: "#fff", 
    marginTop: 16,
    fontSize: 15,
    marginBottom: 6,
  },
  answer: { 
    fontSize: 14, 
    color: "#9ca3af", 
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 32,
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
  secondaryBtn: {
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
  primaryBtnText: { 
    marginLeft: 8, 
    fontWeight: "700", 
    fontSize: 16, 
    color: "#000" 
  },
  secondaryBtnText: { 
    marginLeft: 8, 
    fontWeight: "600", 
    fontSize: 16, 
    color: "#3b82f6" 
  },
  quickTips: {
    backgroundColor: "#1a1a1a",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  quickTipsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 16,
    textAlign: 'center',
  },
  tipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tipItem: {
    width: (width - 64) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  tipText: {
    color: '#d1d5db',
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 8,
    flex: 1,
  },
});