import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, Linking } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BASE_URL } from '@/constants/baseurl'
// import { isDownloadMezmur, saveDownloadMezmur, removeDownloadMezmur } from '../scripts/download';

const DownloadButton = ({ item }) => {
  const [download, setDownload] = useState(false);

  useEffect(() => {
    // Load initial downloaded state
    const loaddownloadStatus = async () => {
      const result = false; // await isDownloadMezmur(item);
      setDownload(result);
    };
    loaddownloadStatus();
  }, [item._id, item]);

  const toggleDownload = async () => {
    if (download) {
      setDownload(false);
    } else {
      setDownload(true);

      let url = `${BASE_URL}/mezmurs/downloads/${item._id}`
      try {
        const supported = await Linking.canOpenURL(url);
        if (supported) await Linking.openURL(url);
        else alert("Can't open the link on this device.");
      } catch (err) {
        console.warn("open link error:", err);
      }
    }
  };

  return (
    <TouchableOpacity style={styles.actionButton} onPress={toggleDownload}>
      <MaterialIcons 
        name="download" 
        size={32} 
        color={download ? "#f05" : "#fff"} 
      />
      {/* <Text style={styles.actionText}>{download ? "downloaded" : "download"}</Text> */}
    </TouchableOpacity>
  );
};

export default DownloadButton;

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    marginBottom: 25,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
  },
});