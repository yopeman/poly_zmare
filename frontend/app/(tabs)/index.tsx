import { searchMezmur } from '@/scripts/fetchMezmure';
import React, { useEffect, useState, useRef } from 'react';
import { 
  ActivityIndicator, 
  StyleSheet, 
  Text, 
  View, 
  Button, 
  FlatList 
} from 'react-native';
import MezmurDisplay from '@/components/mezmurDisplay';
import { Audio } from 'expo-av';

export default function HomeScreen() {
  type Mezmur = {
    _id: string;
    [key: string]: any;
  };

  const [loading, setLoading] = useState(true);
  const [mezmurs, setMezmurs] = useState<Mezmur[]>([]);
  const [error, setError] = useState(null);
  const [currentItem, setCurrentItem] = useState(null);

  const viewabilityConfig = {
    itemVisiblePercentThreshold: 50, // Adjust this threshold as needed
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrentItem(viewableItems[0].item); // Set the current displayed item ID
      (async() => {
        const { sound } = await Audio.Sound.createAsync(
          { uri: viewableItems[0].item.audioUrl }
        );
        await sound.playAsync();
      })();

      console.log(viewableItems[0].item);
    }
  }).current;

  useEffect(() => {
    (async () => {
      const mezmurResponse = await searchMezmur({ setLoading, setError });
      setMezmurs(mezmurResponse?.data || []);
    })();
  }, []);

  if (loading) {
    return (
      <View>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View>
        <Text>Error: {JSON.stringify(error)}</Text>
      </View>
    );
  }

  if (mezmurs.length === 0) {
    return (
      <View>
        <Text>No items available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={mezmurs}
        renderItem={({ item }) => (
          <MezmurDisplay item={item} />
        )}
        keyExtractor={item => item._id}
        // horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        snapToAlignment="center"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
      />

      <View style={styles.overlayView}>
        <Button onPress={() => {}} title="Save" />
        <Button onPress={() => {}} title="Download" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayView: {
    position: 'absolute',
    bottom: 25,
    // left: 0,
    right: 0,
    // flexDirection: 'row',
    // justifyContent: 'space-around',
    paddingVertical: 10,
  },
});