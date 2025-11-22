import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TouchableOpacity,
  Linking,
  Dimensions
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { BASE_URL } from '@/constants/baseurl'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const DownloadButton = ({ item }) => {
  const [visible, setVisible] = useState(false);

  const toggleModal = () => setVisible((prev) => !prev);

  const handleDownload = async (type) => {
    try {
      // Determine the actual download type
      const downloadType = type === 'poem' 
        ? (item.poemType?.toLowerCase() === 'image' ? 'image' : 'markdown')
        : type;
      
      const url = `${BASE_URL}/api/mezmurs/${item._id}/download?type=${downloadType}`;
      
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        toggleModal(); // Close modal after successful download initiation
      } else {
        alert("Cannot open download link on this device.");
      }
    } catch (error) {
      console.error("Download error:", error);
      alert("Failed to download. Please try again.");
    }
  };

  const getPoemDownloadText = () => {
    return item.poemType?.toLowerCase() === 'image' 
      ? 'Download Image' 
      : 'Download Markdown';
  };

  return (
    <View style={styles.container}>
      {/* Download icon */}
      <TouchableOpacity 
        onPress={toggleModal} 
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        style={styles.iconButton}
      >
        <MaterialIcons name="download" size={32} color="#fff"/>
      </TouchableOpacity>
      
      {/* Centered Modal */}
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={toggleModal}
      >
        <Pressable style={styles.overlay} onPress={toggleModal}>
          <View style={styles.centeredView}>
            <Pressable 
              style={styles.modalContainer}
              onPress={(e) => e.stopPropagation()} // Prevent closing when clicking inside
            >
              <Text style={styles.modalHeader}>Download Options</Text>
              
              <Text style={styles.fileInfo}>
                {item.title}
              </Text>

              <View style={styles.buttonContainer}>
                <Pressable 
                  style={[styles.downloadButton, styles.audioButton]}
                  onPress={() => handleDownload("audio")}
                >
                  <MaterialIcons name="audiotrack" size={20} color="#fff" />
                  <Text style={styles.downloadButtonText}>Download Audio</Text>
                </Pressable>

                <Pressable 
                  style={[styles.downloadButton, styles.poemButton]}
                  onPress={() => handleDownload("poem")}
                >
                  <MaterialIcons 
                    name={item.poemType?.toLowerCase() === 'image' ? "image" : "description"} 
                    size={20} 
                    color="#fff" 
                  />
                  <Text style={styles.downloadButtonText}>
                    {getPoemDownloadText()}
                  </Text>
                </Pressable>
              </View>

              <Pressable 
                onPress={toggleModal} 
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>Cancel</Text>
              </Pressable>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
  iconButton: {
    padding: 4,
    borderRadius: 8,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: SCREEN_WIDTH * 0.85,
    maxWidth: 400,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    textAlign: "center",
    marginBottom: 8,
  },
  fileInfo: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    fontStyle: "italic",
  },
  buttonContainer: {
    gap: 12,
    marginBottom: 20,
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  audioButton: {
    backgroundColor: "#007AFF",
  },
  poemButton: {
    backgroundColor: "#34C759",
  },
  downloadButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },
  closeButton: {
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#f8f8f8",
    borderWidth: 1,
    borderColor: "#e5e5e5",
  },
  closeText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
  },
});

export default DownloadButton;