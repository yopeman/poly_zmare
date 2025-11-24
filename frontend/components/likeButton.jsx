import React, { useEffect, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { isLikedMezmur, saveLikedMezmur, removeLikedMezmur } from '../scripts/like';

const LikeButton = ({ item }) => {
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    // Load initial liked state
    const loadLikeStatus = async () => {
      const result = await isLikedMezmur(item._id);
      setLiked(result);
    };
    loadLikeStatus();
  }, [item._id]);

  const toggleLike = async () => {
    if (liked) {
      await removeLikedMezmur(item._id);
      setLiked(false);
    } else if(item._id) {
      await saveLikedMezmur(item._id);
      setLiked(true);
    }
  };

  return (
    <TouchableOpacity style={styles.actionButton} onPress={toggleLike}>
      <MaterialIcons 
        name="favorite" 
        size={32} 
        color={liked ? "#f05" : "#fff"} 
      />
      {/* <Text style={styles.actionText}>{liked ? "Liked" : "Like"}</Text> */}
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