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
      return uri;
    } else {
      throw new Error(`Download failed with status: ${status}`);
    }
  } catch (error) {
    throw error;
  }
};

export const deleteFile = async (uri) => {
  if (!uri) return false;

  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) {
      return false;
    }

    await FileSystem.deleteAsync(uri, { idempotent: true });
    return true;
  } catch (error) {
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
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    await FileSystem.deleteAsync(tempFileUri, { idempotent: true });
    return asset.uri;
  } catch (error) {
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
    return [];
  }
};

const saveDownloadMezmurArrays = async (mezmurs) => {
  try {
    await AsyncStorage.setItem(DOWNLOAD_KEY, JSON.stringify(mezmurs));
  } catch (error) {
  }
};

////////////////////////////////////////
// ⚙️ Core Functionality
////////////////////////////////////////

export const saveDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) {
    return false;
  }

  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    const alreadyExists = downloadMezmurs.some((m) => m._id === mezmur._id);
    if (alreadyExists) {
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
    return true;
  } catch (error) {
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

    return updatedMezmur;
  } catch (error) {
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
    return false;
  }
};

export const removeDownloadMezmur = async (mezmur) => {
  if (!mezmur?._id) return false;

  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    const target = downloadMezmurs.find((m) => m._id === mezmur._id);
    if (!target) {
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

    return true;
  } catch (error) {
    return false;
  }
};
