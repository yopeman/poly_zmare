import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Dimensions,
  Platform
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { Audio } from "expo-av";
import { protectedApi } from "../scripts/api";
import { useLocalSearchParams, useRouter } from "expo-router";

export default function UpdateMezmurScreen() {
  const { mezmur } = useLocalSearchParams();
  const item = mezmur ? JSON.parse(mezmur) : null;
  
  const router = useRouter();

  const [title, setTitle] = useState(item?.title || "");
  const [zemary, setZemary] = useState(item?.zemary || "");
  const [poemType, setPoemType] = useState(item?.poemType || "markdown");
  const [poemContent, setPoemContent] = useState(item?.poemContent || "");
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

  const handleUpdate = async () => {
    console.log("Update button pressed - Starting validation");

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
    if (poemType === "image" && !image && !item?.poemContent) {
      Alert.alert("Error", "Please select an image or keep the existing one");
      return;
    }
    if (!item?._id) {
      Alert.alert("Error", "Invalid mezmur ID");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("zemary", zemary.trim());
      formData.append("poemType", poemType);
      
      // Only append poemContent for markdown type
      if (poemType === "markdown") {
        formData.append("poemContent", poemContent.trim());
      } else {
        // For image type, clear the poemContent if we're uploading a new image
        formData.append("poemContent", "");
      }

      // For React Native, append files directly using the file object format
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

      const response = await protectedApi.put(`/api/mezmurs/${item._id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Response received:", response.data);

      if (response.data.success) {
        Alert.alert("Success", "Mezmur updated successfully!");
        // Optionally navigate back or reset form
        // router.back();
      } else {
        Alert.alert("Error", response.data.message || "Failed to update mezmur");
      }
    } catch (error) {
      console.error("Update error:", error);
      let errorMessage = error.response?.data?.message || error.message || "Failed to update mezmur";
      Alert.alert("Update Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!item?._id) {
      Alert.alert("Error", "Invalid mezmur ID");
      return;
    }

    const confirmDelete =
      Platform.OS === "web"
        ? window.confirm("Are you sure you want to delete this Mezmur?")
        : await new Promise((resolve) => {
            Alert.alert(
              "Confirm Delete",
              "Are you sure you want to delete this Mezmur?",
              [
                { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => resolve(true),
                },
              ]
            );
          });

    if (!confirmDelete) return;

    try {
      setLoading(true);
      const response = await protectedApi.delete(`/api/mezmurs/${item._id}`);

      if (response.data.success) {
        if (Platform.OS === "web") {
          window.alert("Mezmur deleted successfully!");
        } else {
          Alert.alert("Deleted", "Mezmur deleted successfully!");
        }
        router.replace('/mezmur_management');
      } else {
        const message = response.data.message || "Failed to delete";
        if (Platform.OS === "web") {
          window.alert(`Error: ${message}`);
        } else {
          Alert.alert("Error", message);
        }
      }
    } catch (error) {
      console.error("Delete error:", error);
      const errorMsg = error.response?.data?.message || "Failed to delete";
      if (Platform.OS === "web") {
        window.alert(`Error: ${errorMsg}`);
      } else {
        Alert.alert("Error", errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  // Show existing image info if available
  const renderExistingImageInfo = () => {
    if (poemType === "image" && item?.poemContent && !image) {
      return (
        <View style={{ 
          backgroundColor: "#e7f3ff", 
          padding: 10, 
          borderRadius: 6, 
          marginBottom: 10,
          borderLeftWidth: 4,
          borderLeftColor: "#007bff"
        }}>
          <Text style={{ fontWeight: "bold", color: "#007bff" }}>Current Image:</Text>
          <Text style={{ color: "#666", fontSize: 12 }}>
            Using existing image. Pick a new one to replace it.
          </Text>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={{ flex: 1, padding: 20, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8 }}>
        Update Mezmur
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
        <>
          {renderExistingImageInfo()}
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
              {image ? `New Image: ${image.name}` : "Pick New Image"}
            </Text>
          </TouchableOpacity>
        </>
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
          <Text style={{ fontWeight: "bold" }}>New Audio File:</Text>
          <Text>{audio.name}</Text>
        </View>
      )}

      <TouchableOpacity
        onPress={handleUpdate}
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
            Update Mezmur
          </Text>
        )}
      </TouchableOpacity>
      
      <TouchableOpacity
        onPress={handleDelete}
        disabled={loading}
        style={{
          backgroundColor: "#dc3545",
          padding: 15,
          borderRadius: 8,
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 16 }}>
          Delete Mezmur
        </Text>
      </TouchableOpacity>
    </View>
  );
}