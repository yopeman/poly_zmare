import React from 'react';
import { View, Text, StyleSheet, Dimensions, Image } from 'react-native';
// import Markdown from 'react-markdown';

const { height } = Dimensions.get('window');

export default function MezmurDisplay({ item }) {
  return (
    <View style={[styles.card, { height: height * 0.95 }]}>
      {/* <Text>{JSON.stringify(item)}</Text> */}
      {item.poemType === 'image' ? (
        <Image
          source={{uri: item.poemContent}}
          style={styles.image}
        />
      ) : (
        // <Markdown>{item.poemContent}</Markdown>
        <Text>{item.poemContent}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    elevation: 3,
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    margin: 16,
    position: 'relative'
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
});