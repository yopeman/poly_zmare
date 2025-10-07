import AsyncStorage from '@react-native-async-storage/async-storage';

const LIKED_KEY = 'likedIds';

/**
 * Helper: Load liked Mezmur IDs as an array
 */
const loadLikedIds = async () => {
  try {
    const data = await AsyncStorage.getItem(LIKED_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Error loading liked IDs:', e);
    return [];
  }
};

/**
 * Helper: Save liked Mezmur IDs array
 */
const saveLikedIds = async (ids) => {
  try {
    await AsyncStorage.setItem(LIKED_KEY, JSON.stringify(ids));
  } catch (e) {
    console.error('Error saving liked IDs:', e);
  }
};

/**
 * Save (like) a Mezmur ID
 */
export const saveLikedMezmur = async (id) => {
  const likedIds = await loadLikedIds();
  if (!likedIds.includes(id)) {
    likedIds.push(id);
    await saveLikedIds(likedIds);
  }
  return true;
};

/**
 * Get all liked Mezmur IDs
 */
export const getLikedMezmurs = async () => {
  const likedIds = await loadLikedIds();
  return likedIds;
};

/**
 * Check if a Mezmur is liked
 */
export const isLikedMezmur = async (id) => {
  const likedIds = await loadLikedIds();
  return likedIds.includes(id);
};

/**
 * Remove (unlike) a Mezmur ID
 */
export const removeLikedMezmur = async (id) => {
  const likedIds = await loadLikedIds();
  const updated = likedIds.filter((item) => item !== id);
  await saveLikedIds(updated);
  return true;
};
