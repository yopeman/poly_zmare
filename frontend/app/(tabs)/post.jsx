import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Audio } from "expo-av";
import * as FileSystem from 'expo-file-system';
import { protectedApi } from "../../scripts/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from 'expo-router';

export default function PostScreen() {
  const { token } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.replace('/login');
    }
  }, [token]);

  const [title, setTitle] = useState("");
  const [zemary, setZemary] = useState("");
  const [poemType, setPoemType] = useState("markdown");
  const [poemContent, setPoemContent] = useState("");
  const [image, setImage] = useState(null);
  const [audio, setAudio] = useState(null);
  const [recording, setRecording] = useState(null);
  const [loading, setLoading] = useState(false);
  const { height } = Dimensions.get('window');

  const pickFile = async (fileType) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: fileType === "image" ? "image/*" : "audio/*",
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        console.log("User cancelled file picker");
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const file = {
          uri: asset.uri,
          name: asset.name || `file.${fileType === "image" ? "jpg" : "m4a"}`,
          type: asset.mimeType || (fileType === "image" ? "image/jpeg" : "audio/m4a"),
        };

        if (fileType === "image") setImage(file);
        else setAudio(file);
      }
    } catch (error) {
      console.error("File picker error:", error);
      Alert.alert("Error", "Failed to pick file");
    }
  };

  const startRecording = async () => {
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== "granted") {
        Alert.alert("Permission Denied", "Please grant microphone permission");
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );

      setRecording(recording);
      Alert.alert("Recording Started", "Recording in progress...");
    } catch (error) {
      console.error("Failed to start recording", error);
      Alert.alert("Error", "Failed to start recording");
    }
  };

  const stopRecording = async () => {
    if (!recording) return;

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      if (uri) {
        setAudio({
          uri,
          name: `recording-${Date.now()}.m4a`,
          type: "audio/m4a",
        });
        Alert.alert("Recording Saved", "Audio recorded successfully!");
      }
      setRecording(null);
    } catch (error) {
      console.error("Failed to stop recording", error);
      Alert.alert("Error", "Failed to stop recording");
    }
  };

  const handleSubmit = async () => {
    console.log("Submit button pressed - Starting validation");

    // Validation
    if (!title.trim()) {
      Alert.alert("Error", "Please enter a title");
      return;
    }
    if (!zemary.trim()) {
      Alert.alert("Error", "Please enter zemary");
      return;
    }
    if (poemType === "markdown" && !poemContent.trim()) {
      Alert.alert("Error", "Please enter poem content");
      return;
    }
    if (poemType === "image" && !image) {
      Alert.alert("Error", "Please select an image");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("zemary", zemary.trim());
      formData.append("poemType", poemType);
      formData.append("poemContent", poemType === "markdown" ? poemContent.trim() : "");

      // For React Native, we can append files directly using the file objects
      if (poemType === "image" && image) {
        formData.append("image", {
          uri: image.uri,
          type: image.type,
          name: image.name,
        });
        console.log("Added image:", image.name);
      }

      if (audio) {
        formData.append("audio", {
          uri: audio.uri,
          type: audio.type,
          name: audio.name,
        });
        console.log("Added audio:", audio.name);
      }

      const response = await protectedApi.post("/api/mezmurs", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Response received:", response.data);

      if (response.data.success) {
        Alert.alert("Success", "Mezmur uploaded successfully!");
        setTitle("");
        setZemary("");
        setPoemContent("");
        setImage(null);
        setAudio(null);
      } else {
        Alert.alert("Error", response.data.message || "Failed to create mezmur");
      }
    } catch (error) {
      console.error("Upload error:", error);
      let errorMessage = error.response?.data?.message || error.message || "Failed to upload mezmur";
      Alert.alert("Upload Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // ... rest of your JSX remains the same ...
  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8 }}>
        New Mezmur
      </Text>
      <TextInput
        placeholder="Title"
          placeholderTextColor="gray"
        value={title}
        onChangeText={setTitle}
        style={{ 
          borderWidth: 1, 
          borderColor: "#ddd",
          padding: 10, 
          marginBottom: 10, 
          borderRadius: 6 
        }}
      />

      <TextInput
        placeholder="Zemary"
          placeholderTextColor="gray"
        value={zemary}
        onChangeText={setZemary}
        style={{ 
          borderWidth: 1, 
          borderColor: "#ddd",
          padding: 10, 
          marginBottom: 10, 
          borderRadius: 6 
        }}
      />

      <View style={{ flexDirection: "row", marginBottom: 15 }}>
        <TouchableOpacity
          onPress={() => setPoemType("markdown")}
          style={{
            flex: 1,
            padding: 10,
            backgroundColor: poemType === "markdown" ? "#007bff" : "#f0f0f0",
            borderRadius: 6,
            marginRight: 5,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: poemType === "markdown" ? "#fff" : "#000",
              fontWeight: "bold",
            }}
          >
            Markdown
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setPoemType("image")}
          style={{
            flex: 1,
            padding: 10,
            backgroundColor: poemType === "image" ? "#007bff" : "#f0f0f0",
            borderRadius: 6,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: poemType === "image" ? "#fff" : "#000",
              fontWeight: "bold",
            }}
          >
            Image
          </Text>
        </TouchableOpacity>
      </View>

      {poemType === "markdown" ? (
        <TextInput
          placeholder="Enter poem content..."
          placeholderTextColor="gray"
          multiline
          value={poemContent}
          onChangeText={setPoemContent}
          style={{
            borderWidth: 1,
            borderColor: "#ddd",
            padding: 10,
            height: 150,
            borderRadius: 6,
            marginBottom: 10,
            textAlignVertical: "top",
          }}
        />
      ) : (
        <TouchableOpacity
          onPress={() => pickFile("image")}
          style={{
            backgroundColor: "#f0f0f0",
            padding: 15,
            borderRadius: 6,
            marginBottom: 10,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ddd",
            borderStyle: image ? "solid" : "dashed",
          }}
        >
          <Text style={{ color: image ? "#000" : "#666" }}>
            {image ? `Image Selected: ${image.name}` : "Pick Image"}
          </Text>
        </TouchableOpacity>
      )}

      <Text style={{ fontWeight: "bold", marginBottom: 10 }}>Audio:</Text>
      <View style={{ flexDirection: "row", marginBottom: 20 }}>
        <TouchableOpacity
          onPress={recording ? stopRecording : startRecording}
          style={{
            flex: 1,
            padding: 12,
            backgroundColor: recording ? "#dc3545" : "#28a745",
            borderRadius: 6,
            marginRight: 5,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            {recording ? "Stop Recording" : "Record Audio"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => pickFile("audio")}
          style={{
            flex: 1,
            padding: 12,
            backgroundColor: "#17a2b8",
            borderRadius: 6,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            {audio ? "Change Audio" : "Upload Audio"}
          </Text>
        </TouchableOpacity>
      </View>
      {audio && (
        <View style={{ 
          backgroundColor: "#e9f7ef", 
          padding: 10, 
          borderRadius: 6, 
          marginBottom: 20,
          borderLeftWidth: 4,
          borderLeftColor: "#28a745"
        }}>
          <Text style={{ fontWeight: "bold" }}>Audio File:</Text>
          <Text>{audio.name}</Text>
        </View>
      )}

      <TouchableOpacity
        onPress={handleSubmit}
        disabled={loading}
        style={{
          backgroundColor: loading ? "#6c757d" : "#007bff",
          padding: 15,
          borderRadius: 8,
          alignItems: "center",
          marginTop: 10,
        }}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
            Submit Mezmur
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}