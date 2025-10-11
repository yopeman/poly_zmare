// HelpScreen.tsx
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function HelpScreen() {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggleSection = (key: string) => {
    setExpanded(expanded === key ? null : key);
  };

  const handleEmail = () => {
    const email = "support@poly-zmare.app";
    const subject = encodeURIComponent("Poly Zmare App - Help Request");
    const body = encodeURIComponent("Hello Poly Zmare team,\n\n");
    Linking.openURL(`mailto:${email}?subject=${subject}&body=${body}`);
  };

  const openDocs = async () => {
    const url = "https://example.com/docs"; // change to your real documentation link
    const supported = await Linking.canOpenURL(url);
    if (supported) await Linking.openURL(url);
    else Alert.alert("Cannot open link", url);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 30 }}>
      <Text style={styles.header}>Help & Support</Text>
      <Text style={styles.subheader}>
        Learn how to use Poly Zmare, upload mezmur, and troubleshoot issues.
      </Text>

      {/* SECTION 1: Markdown Guide */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleSection("markdown")}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="document-text-outline" size={22} color="#2b6cb0" />
          <Text style={styles.cardTitle}>Markdown Guide</Text>
          <Ionicons
            name={expanded === "markdown" ? "chevron-up" : "chevron-down"}
            size={20}
            color="#444"
          />
        </View>
        {expanded === "markdown" && (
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

            <Text style={[styles.listTitle, { marginTop: 10 }]}>Example:</Text>
            <View style={styles.codeBox}>
              <Text style={styles.codeText}>
                {`# ወዳንቺ የመጣው\n\nወዳንቺ የመጣው በብሩህ ደመና\nከሦስቱ አካል አንዱ ክርስቶስ ነውና\nየጠፋ በግ አዳም ታደሰ በጌታ\nባንቺ ተፈጸመ የሰው ልጆች ደስታ`}
              </Text>
            </View>
          </View>
        )}
      </TouchableOpacity>

      {/* SECTION 2: Audio Upload Guide */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleSection("audio")}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="musical-notes-outline" size={22} color="#2b6cb0" />
          <Text style={styles.cardTitle}>Audio Upload Tips</Text>
          <Ionicons
            name={expanded === "audio" ? "chevron-up" : "chevron-down"}
            size={20}
            color="#444"
          />
        </View>
        {expanded === "audio" && (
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
        )}
      </TouchableOpacity>

      {/* SECTION 3: Poem Type Info */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleSection("poem")}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="book-outline" size={22} color="#2b6cb0" />
          <Text style={styles.cardTitle}>Poem Types</Text>
          <Ionicons
            name={expanded === "poem" ? "chevron-up" : "chevron-down"}
            size={20}
            color="#444"
          />
        </View>
        {expanded === "poem" && (
          <View style={styles.cardBody}>
            <Text style={styles.bodyText}>
              Each mezmur can include its poem in one of the following ways:
            </Text>
            <Text style={styles.listItem}>
              • <Text style={{ fontWeight: "bold" }}>Markdown</Text>: Best for text poems.
            </Text>
            <Text style={styles.listItem}>
              • <Text style={{ fontWeight: "bold" }}>Image</Text>: For scanned hymn sheets.
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* SECTION 4: FAQ */}
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleSection("faq")}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="help-circle-outline" size={22} color="#2b6cb0" />
          <Text style={styles.cardTitle}>FAQ & Troubleshooting</Text>
          <Ionicons
            name={expanded === "faq" ? "chevron-up" : "chevron-down"}
            size={20}
            color="#444"
          />
        </View>
        {expanded === "faq" && (
          <View style={styles.cardBody}>
            <Text style={styles.question}>
              My audio doesn’t play after uploading.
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
              Tap “Download” in the detail screen. It will appear under the Downloads tab.
            </Text>
          </View>
        )}
      </TouchableOpacity>

     
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: { fontSize: 26, fontWeight: "700", color: "#2b6cb0", marginBottom: 6 },
  subheader: { fontSize: 14, color: "#555", marginBottom: 16 },
  card: {
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  cardBody: { marginTop: 10 },
  bodyText: { fontSize: 14, color: "#333", lineHeight: 20 },
  listTitle: { fontWeight: "600", color: "#111", marginTop: 8 },
  listItem: { fontSize: 14, color: "#333", marginVertical: 2, marginLeft: 6 },
  codeBox: {
    backgroundColor: "#1e293b",
    borderRadius: 8,
    marginTop: 8,
    padding: 10,
  },
  codeText: { color: "#f8fafc", fontFamily: Platform.OS === "ios" ? "Courier" : "monospace" },
  question: { fontWeight: "700", color: "#111", marginTop: 10 },
  answer: { fontSize: 14, color: "#333", lineHeight: 20 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 18,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2b6cb0",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    width: "48%",
    justifyContent: "center",
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    width: "48%",
    justifyContent: "center",
  },
  btnText: { marginLeft: 6, fontWeight: "600", fontSize: 14, color: "#fff" },
});
