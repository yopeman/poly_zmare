import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { isDownloadMezmur, saveDownloadMezmur, removeDownloadMezmur } from '../scripts/download';

const DownloadButton = ({ item }) => {
  const [download, setDownload] = useState(false);

  useEffect(() => {
    // Load initial downloaded state
    const loaddownloadStatus = async () => {
      const result = await isDownloadMezmur(item);
      setDownload(result);
    };
    loaddownloadStatus();
  }, [item._id, item]);

  const toggledownload = async () => {
    if (download) {
      await removeDownloadMezmur(item);
      setDownload(false);
    } else {
      await saveDownloadMezmur(item);
      setDownload(true);
    }
  };

  return (
    <TouchableOpacity style={styles.actionButton} onPress={toggledownload}>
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