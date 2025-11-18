import React, { useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Image, 
  TouchableOpacity
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import LikeButton from '@/components/likeButton';
import DownloadButton from '@/components/downloadButton';
import SavedToPublicFolderButton from '@/components/savedToPublicFolderButton';
import { useAudio } from '@/contexts/AudioContext';

const { height, width } = Dimensions.get('window');

export default function MezmurDisplay({ item, isCurrent = false }) {
  const { playSound, toggleSound, isPlaying, stopSound } = useAudio();
  useEffect(() => {
    // console.log(isCurrent);      

    const timeout = setTimeout(() => {
      if (isCurrent) {
        playSound(item.audioUrl);
        console.log('play');        
      } else if (isPlaying) {
        stopSound();
        console.log('stop');    
      }
    }, 150);
    return () => clearTimeout(timeout);
  }, [isCurrent]);

  return (
    <View style={[styles.card, { height }]}>
        {item.poemType === 'image' && (
          <Image
            source={{ uri: item.poemContent }}
            style={styles.backgroundImage}
            blurRadius={2}
          />
        )}
      <View style={styles.overlay} />

      <View style={styles.content}>
        <View style={styles.topBar}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.author}>
              {item.zemary || 'Unknown Author'}
            </Text>
          </View>

          <TouchableOpacity style={styles.playButton} onPress={(toggleSound)}>
            <MaterialIcons 
              name={isPlaying ? 'pause' : 'play-arrow'} 
              size={32} 
              color="#fff" 
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.poemContainer} onPress={toggleSound}>
          {item.poemType !== 'image' && (
            <Text style={styles.poemContent} numberOfLines={10}>
              {item.poemContent}
            </Text>
          )}
        </TouchableOpacity>

        <View style={styles.sideBar}>
          <LikeButton item={item} />
          <DownloadButton item={item} />
          {/* <SavedToPublicFolderButton item={item} /> */}
        </View>

        <View style={styles.bottomBar}>
          <Text style={styles.description} numberOfLines={2}>
            {item.description || `${item.title} by ${item.zemary}`}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: width,
    backgroundColor: '#000',
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  textBackground: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1a1a1a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 5,
  },
  menuBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleContainer: {
    flex: 1,
    marginRight: 20,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  author: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
  },
  playButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 14,
    width: 64,
    height: 64,
    borderRadius: 50,
  },
  searchButton:{
    padding: 15,
    borderRadius: 30,
  },
  poemContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  poemText: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 28,
  },
  poemContent: {
    color: '#fff',
    fontSize: 20,
    textAlign: 'center',
    lineHeight: 32,
    fontWeight: '500',
  },
  sideBar: {
    position: 'absolute',
    right: 20,
    bottom: height * 0.35,
    alignItems: 'center',
  },
  profileButton: {
    marginBottom: 20,
  },
  profileCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  actionButton: {
    alignItems: 'center',
    marginBottom: 25,
  },
  actionText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
  },
  bottomBar: {
    marginBottom: 50,
  },
  description: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    lineHeight: 20,
  },
});