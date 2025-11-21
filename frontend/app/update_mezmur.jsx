import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Animated,
  Dimensions,
  Platform
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { Audio } from "expo-av";
import { protectedApi } from "../scripts/api";
import { useLocalSearchParams, useRouter } from "expo-router";

const { width } = Dimensions.get('window');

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

  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0];
  const slideAnim = useState(new Animated.Value(50))[0];

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      })
    ]).start();
  }, []);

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
      
      if (poemType === "markdown") {
        formData.append("poemContent", poemContent.trim());
      } else {
        formData.append("poemContent", "");
      }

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
        <View style={styles.existingImageInfo}>
          <Ionicons name="image" size={16} color="#3b82f6" />
          <View style={styles.existingImageText}>
            <Text style={styles.existingImageTitle}>Current Image</Text>
            <Text style={styles.existingImageSubtitle}>
              Using existing image. Pick a new one to replace it.
            </Text>
          </View>
        </View>
      );
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Animated.View 
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }]
            }
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Edit Mezmur</Text>
            <Text style={styles.subtitle}>Update your spiritual poem</Text>
          </View>

          {/* Title Input */}
          <View style={styles.inputContainer}>
            <Ionicons name="text" size={20} color="#71717a" style={styles.inputIcon} />
            <TextInput
              placeholder="Mezmur Title"
              placeholderTextColor="#71717a"
              value={title}
              onChangeText={setTitle}
              style={styles.textInput}
            />
          </View>

          {/* Zemary Input */}
          <View style={styles.inputContainer}>
            <Ionicons name="person" size={20} color="#71717a" style={styles.inputIcon} />
            <TextInput
              placeholder="Author Name"
              placeholderTextColor="#71717a"
              value={zemary}
              onChangeText={setZemary}
              style={styles.textInput}
            />
          </View>

          {/* Content Type Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Content Type</Text>
            <View style={styles.typeSelector}>
              <TouchableOpacity
                onPress={() => setPoemType("markdown")}
                style={[
                  styles.typeButton,
                  poemType === "markdown" && styles.typeButtonActive
                ]}
              >
                <Ionicons 
                  name="document-text" 
                  size={20} 
                  color={poemType === "markdown" ? "#000" : "#71717a"} 
                />
                <Text style={[
                  styles.typeButtonText,
                  poemType === "markdown" && styles.typeButtonTextActive
                ]}>
                  Text
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setPoemType("image")}
                style={[
                  styles.typeButton,
                  poemType === "image" && styles.typeButtonActive
                ]}
              >
                <Ionicons 
                  name="image" 
                  size={20} 
                  color={poemType === "image" ? "#000" : "#71717a"} 
                />
                <Text style={[
                  styles.typeButtonText,
                  poemType === "image" && styles.typeButtonTextActive
                ]}>
                  Image
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Content Input */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {poemType === "markdown" ? "Poem Content" : "Image Upload"}
            </Text>
            
            {poemType === "markdown" ? (
              <TextInput
                placeholder="Write your spiritual poem here..."
                placeholderTextColor="#71717a"
                multiline
                value={poemContent}
                onChangeText={setPoemContent}
                style={styles.textArea}
                textAlignVertical="top"
              />
            ) : (
              <>
                {renderExistingImageInfo()}
                <TouchableOpacity
                  onPress={() => pickFile("image")}
                  style={styles.fileUploadButton}
                >
                  <Ionicons 
                    name={image ? "checkmark-circle" : "cloud-upload"} 
                    size={32} 
                    color={image ? "#10b981" : "#3b82f6"} 
                  />
                  <Text style={styles.fileUploadText}>
                    {image ? `Selected: ${image.name}` : "Tap to upload new image"}
                  </Text>
                  <Text style={styles.fileUploadSubtext}>
                    {image ? "Tap to change" : "JPG, PNG supported"}
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Audio Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Audio</Text>
            <View style={styles.audioButtons}>
              <TouchableOpacity
                onPress={recording ? stopRecording : startRecording}
                style={[
                  styles.audioButton,
                  recording ? styles.recordingButton : styles.recordButton
                ]}
              >
                <Ionicons 
                  name={recording ? "stop" : "mic"} 
                  size={20} 
                  color="#fff" 
                />
                <Text style={styles.audioButtonText}>
                  {recording ? "Stop Recording" : "Record"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => pickFile("audio")}
                style={[styles.audioButton, styles.uploadButton]}
              >
                <Ionicons 
                  name="musical-notes" 
                  size={20} 
                  color="#fff" 
                />
                <Text style={styles.audioButtonText}>
                  {audio ? "Change Audio" : "Upload"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Audio File Preview */}
            {audio && (
              <View style={styles.audioPreview}>
                <Ionicons name="musical-note" size={16} color="#10b981" />
                <Text style={styles.audioPreviewText} numberOfLines={1}>
                  {audio.name}
                </Text>
                <TouchableOpacity onPress={() => setAudio(null)}>
                  <Ionicons name="close" size={16} color="#71717a" />
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              onPress={handleUpdate}
              disabled={loading}
              style={[
                styles.updateButton,
                loading && styles.updateButtonDisabled
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#000" />
              ) : (
                <>
                  <Ionicons name="save" size={20} color="#000" />
                  <Text style={styles.updateButtonText}>Update Mezmur</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleDelete}
              disabled={loading}
              style={styles.deleteButton}
            >
              <Ionicons name="trash" size={20} color="#fff" />
              <Text style={styles.deleteButtonText}>Delete Mezmur</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#71717a',
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 12,
  },
  typeSelector: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 4,
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  typeButtonActive: {
    backgroundColor: '#fff',
  },
  typeButtonText: {
    color: '#71717a',
    fontWeight: '600',
    marginLeft: 8,
  },
  typeButtonTextActive: {
    color: '#000',
  },
  textArea: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#2a2a2a',
    textAlignVertical: 'top',
  },
  existingImageInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e3a5f',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  existingImageText: {
    flex: 1,
    marginLeft: 8,
  },
  existingImageTitle: {
    color: '#3b82f6',
    fontWeight: '600',
    fontSize: 14,
  },
  existingImageSubtitle: {
    color: '#93c5fd',
    fontSize: 12,
    marginTop: 2,
  },
  fileUploadButton: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#2a2a2a',
    borderStyle: 'dashed',
  },
  fileUploadText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  fileUploadSubtext: {
    color: '#71717a',
    fontSize: 14,
  },
  audioButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  audioButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  recordButton: {
    backgroundColor: '#ef4444',
  },
  recordingButton: {
    backgroundColor: '#dc2626',
  },
  uploadButton: {
    backgroundColor: '#3b82f6',
  },
  audioButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  audioPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    gap: 8,
  },
  audioPreviewText: {
    flex: 1,
    color: '#10b981',
    fontSize: 14,
    fontWeight: '500',
  },
  actionButtons: {
    gap: 12,
    marginTop: 8,
  },
  updateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  updateButtonDisabled: {
    backgroundColor: '#374151',
  },
  updateButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc2626',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});