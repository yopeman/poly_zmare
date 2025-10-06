import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Dimensions, 
  Image, 
  TouchableOpacity 
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import MenuOptions from './menuOptions';

const { height, width } = Dimensions.get('window');

export default function MezmurDisplay({ item, toggleSound = () => {}, isPlaying = false }) {  
  return (
    <View style={[styles.card, { height }]}>
      {/* Background Image or Content */}
        {item.poemType === 'image' && (
          <Image
            source={{ uri: item.poemContent }}
            style={styles.backgroundImage}
            blurRadius={2}
          />
        )}      

      {/* Dark overlay for better text readability */}
      <View style={styles.overlay} />

      {/* Main Content */}
      <View style={styles.content}>
        {/* Top Bar - Title and Author */}
        <View style={styles.topBar}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.author}>
              {item.zemary || 'Unknown Author'}
            </Text>
          </View>

          <View>
            <View style={styles.menuBar}>
              {/* Search Button */}
              <Link href={'/search'}>
                <MaterialIcons 
                  name={'search'} 
                  size={32}
                  color="#fff" 
                />
              </Link>
              {/* Menu Options */}
              <MenuOptions />
            </View>

            {/* Play/Pause Button */}
            <TouchableOpacity style={styles.playButton} onPress={toggleSound}>
              <MaterialIcons 
                name={isPlaying ? 'pause' : 'play-arrow'} 
                size={32} 
                color="#fff" 
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Poem Content */}
        <TouchableOpacity style={styles.poemContainer} onPress={toggleSound}>
          {item.poemType !== 'image' && (
            <Text style={styles.poemContent} numberOfLines={10}>
              {item.poemContent}
            </Text>
          )}
        </TouchableOpacity>

        {/* Side Action Bar */}
        <View style={styles.sideBar}>

          {/* Like Button */}
          <TouchableOpacity style={styles.actionButton}
            onPress={() => console.log('Like:', item._id)}
          >
            <MaterialIcons name="favorite" size={32} color="#fff" />
            <Text style={styles.actionText}>Like</Text>
          </TouchableOpacity>

          {/* Download Button */}
          <TouchableOpacity style={styles.actionButton}
            onPress={() => console.log('Download:', item._id)}
          >
            <MaterialIcons name="download" size={32} color="#fff" />
            <Text style={styles.actionText}>Download</Text>
          </TouchableOpacity>

        </View>

        {/* Bottom Description */}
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
    bottom: 120,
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