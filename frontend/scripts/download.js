// utils/fileManager.js

import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';

const DOWNLOAD_KEY = 'downloadMezmurs';
const ALBUM_NAME = 'Poly-Zmare';

/////////////////////////////////////////////////
// 🔒 Request permission to write to MediaLibrary
/////////////////////////////////////////////////
export const requestMediaPermission = async () => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission required to save files publicly.');
      return false;
    }
    return true;
  } catch (error) {
    console.error('❌ Permission error:', error);
    return false;
  }
};

/////////////////////////////////////////////////
// 📁 Ensure directory exists
/////////////////////////////////////////////////
const ensureDirExists = async (directoryUri) => {
  try {
    const info = await FileSystem.getInfoAsync(directoryUri);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(directoryUri, { intermediates: true });
    }
  } catch (error) {
    console.error('❌ Directory creation failed:', error);
  }
};

/////////////////////////////////////////////////
// 💾 Download file to app's document directory
/////////////////////////////////////////////////
export const downloadFile = async (url, subDir = 'downloads') => {
  if (!url) throw new Error('Invalid URL');

  const filename = url.split('/').pop();
  const dir = `${FileSystem.documentDirectory}${subDir}/`;
  const fileUri = `${dir}${filename}`;

  await ensureDirExists(dir);

  try {
    const { uri, status } = await FileSystem.downloadAsync(url, fileUri);
    if (status === 200) {
      console.log('✅ File downloaded to local storage:', uri);
      return uri;
    }
    throw new Error(`Download failed: ${status}`);
  } catch (error) {
    console.error('❌ Error downloading file:', error);
    throw error;
  }
};

/////////////////////////////////////////////////
// 💾 Save file to device's public folder
/////////////////////////////////////////////////
export const downloadToPublicFolder = async (url) => {
  if (!url) return null;
  const hasPermission = await requestMediaPermission();
  if (!hasPermission) return null;

  const filename = url.split('/').pop();
  const tempDir = `${FileSystem.cacheDirectory}tempDownloads/`;
  const tempFile = `${tempDir}${filename}`;

  await ensureDirExists(tempDir);

  try {
    const { uri, status } = await FileSystem.downloadAsync(url, tempFile);
    if (status !== 200) throw new Error('Temporary download failed');

    const asset = await MediaLibrary.createAssetAsync(uri);

    let album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
    if (!album) {
      album = await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, false);
      console.log(`📁 Album created: ${ALBUM_NAME}`);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    await FileSystem.deleteAsync(tempFile, { idempotent: true });
    console.log('✅ Saved to album:', asset.uri);
    return asset.uri;
  } catch (error) {
    console.error('❌ Public save failed:', error);
    return null;
  }
};

/////////////////////////////////////////////////
// 🧠 AsyncStorage helper functions
/////////////////////////////////////////////////
const safeParse = (json, fallback = []) => {
  try {
    return JSON.parse(json);
  } catch {
    return fallback;
  }
};

const loadDownloadMezmurs = async () => {
  try {
    const data = await AsyncStorage.getItem(DOWNLOAD_KEY);
    return safeParse(data);
  } catch (error) {
    console.error('❌ Failed to load AsyncStorage:', error);
    return [];
  }
};

const saveDownloadArray = async (mezmurs) => {
  try {
    await AsyncStorage.setItem(DOWNLOAD_KEY, JSON.stringify(mezmurs));
  } catch (error) {
    console.error('❌ Failed to save AsyncStorage:', error);
  }
};

/////////////////////////////////////////////////
// ⚙️ Core Download Management
/////////////////////////////////////////////////
export const saveDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) return false;

  try {
    const list = await loadDownloadMezmurs();
    const exists = list.some((m) => m._id === mezmur._id);
    if (exists) return true;

    const updated = { ...mezmur };
    if (mezmur.poemType === 'image' && mezmur.poemContent)
      updated.poemContent = await downloadFile(mezmur.poemContent);

    if (mezmur.audioUrl)
      updated.audioUrl = await downloadFile(mezmur.audioUrl);

    await saveDownloadArray([...list, updated]);
    console.log('✅ Saved locally:', mezmur._id);
    return true;
  } catch (error) {
    console.error('❌ Save failed:', error);
    return false;
  }
};

export const saveToPublicFolder = async (mezmur) => {
  try {
    const updated = { ...mezmur };
    if (mezmur.poemType === 'image' && mezmur.poemContent)
      updated.poemContent = await downloadToPublicFolder(mezmur.poemContent);

    if (mezmur.audioUrl)
      updated.audioUrl = await downloadToPublicFolder(mezmur.audioUrl);

    console.log('✅ Saved to public folder:', mezmur._id);
    return updated;
  } catch (error) {
    console.error('❌ Public save failed:', error);
    return null;
  }
};

export const removeDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) return false;
  try {
    const list = await loadDownloadMezmurs();
    const target = list.find((m) => m._id === mezmur._id);
    if (!target) return false;

    if (target.poemType === 'image' && target.poemContent)
      await FileSystem.deleteAsync(target.poemContent, { idempotent: true });

    if (target.audioUrl)
      await FileSystem.deleteAsync(target.audioUrl, { idempotent: true });

    const updated = list.filter((m) => m._id !== mezmur._id);
    await saveDownloadArray(updated);
    console.log('🗑️ Removed mezmur:', mezmur._id);
    return true;
  } catch (error) {
    console.error('❌ Remove failed:', error);
    return false;
  }
};

export const getDownloadMezmurs = loadDownloadMezmurs;
