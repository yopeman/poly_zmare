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
  Dimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { Audio } from "expo-av";
import { protectedApi } from "../../scripts/api";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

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
        
        // Haptic feedback could be added here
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
            <Text style={styles.title}>Create New Mezmur</Text>
            <Text style={styles.subtitle}>Share your spiritual poem with the community</Text>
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
                  {image ? `Selected: ${image.name}` : "Tap to upload image"}
                </Text>
                <Text style={styles.fileUploadSubtext}>
                  {image ? "Tap to change" : "JPG, PNG supported"}
                </Text>
              </TouchableOpacity>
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

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={loading}
            style={[
              styles.submitButton,
              loading && styles.submitButtonDisabled
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <>
                <Ionicons name="cloud-upload" size={20} color="#000" />
                <Text style={styles.submitButtonText}>Publish Mezmur</Text>
              </>
            )}
          </TouchableOpacity>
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
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#374151',
  },
  submitButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: 'bold',
  },
});