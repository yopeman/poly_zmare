// Expo File Management Utilities
import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';

////////////////////////////////////////
const DOWNLOAD_KEY = 'downloadMezmurs';
const ALBUM_NAME = 'Poly-Zmare';

////////////////////////////////////////
// 🔒 Permissions
////////////////////////////////////////

const requestMediaPermission = async () => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission required to save files to your public folder.');
      return false;
    }
    return true;
  } catch (error) {
    console.error('❌ Error requesting media permission:', error);
    return false;
  }
};

////////////////////////////////////////
// 💾 File Utilities
////////////////////////////////////////

const ensureDirExists = async (directoryUri) => {
  try {
    const info = await FileSystem.getInfoAsync(directoryUri);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(directoryUri, { intermediates: true });
    }
  } catch (error) {
    console.error('❌ Failed to ensure directory:', directoryUri, error);
  }
};

export const downloadFile = async (url, subDir = 'downloads') => {
  if (!url) throw new Error('Invalid URL provided for download.');

  try {
    const filename = url.split('/').pop();
    const directoryUri = `${FileSystem.documentDirectory}${subDir}/`;
    const fileUri = `${directoryUri}${filename}`;

    await ensureDirExists(directoryUri);

    const { status, uri } = await FileSystem.downloadAsync(url, fileUri);

    if (status === 200) {
      console.log('✅ File downloaded:', uri);
      return uri;
    } else {
      throw new Error(`Download failed with status: ${status}`);
    }
  } catch (error) {
    console.error('❌ Error downloading file:', error);
    throw error;
  }
};

export const deleteFile = async (uri) => {
  if (!uri) return false;

  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) {
      console.log('⚠️ File not found (already deleted):', uri);
      return false;
    }

    await FileSystem.deleteAsync(uri, { idempotent: true });
    console.log('🗑️ File deleted:', uri);
    return true;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

export const downloadToPublicFolder = async (url) => {
  if (!url) return null;

  try {
    const hasPermission = await requestMediaPermission();
    if (!hasPermission) return null;

    const filename = url.split('/').pop();
    const tempDirUri = `${FileSystem.cacheDirectory}tempDownloads/`;
    const tempFileUri = `${tempDirUri}${filename}`;

    await ensureDirExists(tempDirUri);

    const { status } = await FileSystem.downloadAsync(url, tempFileUri);
    if (status !== 200) throw new Error('Temporary file download failed.');

    const asset = await MediaLibrary.createAssetAsync(tempFileUri);

    let album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
    if (!album) {
      album = await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, false);
      console.log(`📁 Album created: ${ALBUM_NAME}`);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    await FileSystem.deleteAsync(tempFileUri, { idempotent: true });
    console.log('✅ File saved to album:', ALBUM_NAME);

    return asset.uri;
  } catch (error) {
    console.error('❌ Error saving to public folder:', error);
    return null;
  }
};

////////////////////////////////////////
// 🧠 AsyncStorage Utilities
////////////////////////////////////////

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
    console.error('❌ Failed to load downloads:', error);
    return [];
  }
};

const saveDownloadMezmurArrays = async (mezmurs) => {
  try {
    await AsyncStorage.setItem(DOWNLOAD_KEY, JSON.stringify(mezmurs));
  } catch (error) {
    console.error('❌ Failed to save downloads:', error);
  }
};

////////////////////////////////////////
// ⚙️ Core Functionality
////////////////////////////////////////

export const saveDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) {
    console.warn('⚠️ Invalid mezmur object.');
    return false;
  }

  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    const alreadyExists = downloadMezmurs.some((m) => m._id === mezmur._id);
    if (alreadyExists) {
      console.log(`⚠️ Mezmur already downloaded: ${mezmur._id}`);
      return true;
    }

    const updatedMezmur = { ...mezmur };

    if (mezmur.poemType === 'image' && mezmur.poemContent) {
      updatedMezmur.poemContent = await downloadFile(mezmur.poemContent);
    }

    if (mezmur.audioUrl) {
      updatedMezmur.audioUrl = await downloadFile(mezmur.audioUrl);
    }

    await saveDownloadMezmurArrays([...downloadMezmurs, updatedMezmur]);
    console.log(`✅ Mezmur saved: ${mezmur._id}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to save mezmur:', error);
    return false;
  }
};

export const saveToPublicFolder = async (mezmur) => {
  try {
    const updatedMezmur = { ...mezmur };

    if (mezmur.poemType === 'image' && mezmur.poemContent) {
      updatedMezmur.poemContent = await downloadToPublicFolder(mezmur.poemContent);
    }

    if (mezmur.audioUrl) {
      updatedMezmur.audioUrl = await downloadToPublicFolder(mezmur.audioUrl);
    }

    console.log(`✅ Mezmur saved to public folder: ${mezmur._id}`);
    return updatedMezmur;
  } catch (error) {
    console.error('❌ Failed to save mezmur to public folder:', error);
    return null;
  }
};

export const getDownloadMezmurs = async () => loadDownloadMezmurs();

export const isDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) return false;
  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    return downloadMezmurs?.some((m) => m._id === mezmur._id);
  } catch (error) {
    console.error('❌ Failed to check mezmur existence:', error);
    return false;
  }
};

export const removeDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) return false;

  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    const target = downloadMezmurs.find((m) => m._id === mezmur._id);
    if (!target) {
      console.log(`⚠️ Mezmur not found: ${mezmur._id}`);
      return false;
    }

    if (target.poemType === 'image' && target.poemContent) {
      await deleteFile(target.poemContent);
    }

    if (target.audioUrl) {
      await deleteFile(target.audioUrl);
    }

    const updated = downloadMezmurs.filter((m) => m._id !== mezmur._id);
    await saveDownloadMezmurArrays(updated);

    console.log(`🗑️ Mezmur removed: ${mezmur._id}`);
    return true;
  } catch (error) {
    console.error('❌ Failed to remove mezmur:', error);
    return false;
  }
};
