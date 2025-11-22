import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { saveToPublicFolder } from '../scripts/download';

const LikeButton = ({ item }) => {
  const [saved, setSaved] = useState(false);


  const toggleLike = async () => {
    if (saved) {
      setSaved(false);
    } else {
      await saveToPublicFolder(item);
      setSaved(true);
    }
  };

  return (
    <TouchableOpacity style={styles.actionButton} onPress={toggleLike}>
      <MaterialIcons 
        name="save" 
        size={32} 
        color={saved ? "#f05" : "#fff"} 
      />
      {/* <Text style={styles.actionText}>{saved ? "Saved" : "Save To File"}</Text> */}
    </TouchableOpacity>
  );
};

export default LikeButton;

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