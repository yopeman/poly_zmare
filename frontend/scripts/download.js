import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';

const DOWNLOAD_KEY = 'downloadMezmurs';
const ALBUM_NAME = 'Poly-Zmare';

/* --------------------------- Permission Handling -------------------------- */
const requestPermission = async () => {
  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission required to save files to your public folder');
      return false;
    }
    return true;
  } catch (error) {
    console.error('Error requesting media permission:', error);
    return false;
  }
};

/* --------------------------- File Utilities -------------------------- */
// Download file to app's private directory using new File/Directory API
const downloadFile = async (url, subDir = 'downloads') => {
  try {
    const filename = url.split('/').pop();
    const directory = new Directory(Paths.document, subDir);

    // Ensure directory exists
    await directory.create();

    // Create a file reference
    const file = new File(directory, filename);

    // Download the file
    const result = await file.downloadFileAsync(url);

    if (result.exists) {
      console.log('✅ File downloaded:', file.uri);
      return file.uri;
    } else {
      throw new Error('File download failed');
    }
  } catch (error) {
    console.error('❌ Error downloading file:', error);
    throw error;
  }
};

// Delete a file by URI
const deleteFile = async (uri) => {
  try {
    if (!uri) return false;

    const file = new File(uri); // reference to file
    await file.deleteAsync({ idempotent: true });
    console.log('🗑️ File deleted:', uri);
    return true;
  } catch (error) {
    console.error('❌ Error deleting file:', error);
    return false;
  }
};

// Download a file to public folder (MediaLibrary / album)
const downloadToPublicFolder = async (url) => {
  try {
    const hasPermission = await requestPermission();
    if (!hasPermission) return null;

    const filename = url.split('/').pop();

    // 1️⃣ Download to a temporary private directory
    const tempDir = new Directory(Paths.cache, 'tempDownloads');
    await tempDir.create();
    const tempFile = new File(tempDir, filename);
    const result = await tempFile.downloadFileAsync(url);

    if (!result.exists) {
      throw new Error('File download failed');
    }

    // 2️⃣ Save to MediaLibrary
    const asset = await MediaLibrary.createAssetAsync(tempFile.uri);

    // 3️⃣ Create or get album
    let album = await MediaLibrary.getAlbumAsync(ALBUM_NAME);
    if (!album) {
      album = await MediaLibrary.createAlbumAsync(ALBUM_NAME, asset, false);
      console.log(`📁 Album created: ${ALBUM_NAME}`);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    }

    console.log('✅ File saved to album:', ALBUM_NAME);
    return asset.uri;
  } catch (error) {
    console.error('❌ Error saving to public folder:', error);
    return null;
  }
};

/* -------------------------- AsyncStorage Utilities ------------------------ */
const loadDownloadMezmurs = async () => {
  try {
    const data = await AsyncStorage.getItem(DOWNLOAD_KEY);
    return data ? JSON.parse(data) : [];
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

/* ---------------------------- Core Functionality -------------------------- */
export const saveDownloadMezmur = async (mezmur) => {
  console.log('saveDownloadMezmur: ', mezmur);
  
  try {
    const downloadMezmurs = await loadDownloadMezmurs();

    const alreadyExists = downloadMezmurs.some((m) => m._id === mezmur._id);
    if (alreadyExists) {
      console.log(`⚠️ Mezmur already downloaded: ${mezmur._id}`);
      return true;
    }

    const updatedMezmur = { ...mezmur };

    // Download image if exists
    if (mezmur.poemType === 'image' && mezmur.poemContent) {
      updatedMezmur.poemContent = await downloadFile(mezmur.poemContent);
    }

    // Download audio
    if (mezmur.audioUrl) {
      updatedMezmur.audioUrl = await downloadFile(mezmur.audioUrl);
    }

    downloadMezmurs.push(updatedMezmur);
    await saveDownloadMezmurArrays(downloadMezmurs);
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

export const getDownloadMezmurs = async () => {
  return await loadDownloadMezmurs();
};

export const isDownloadMezmur = async (mezmur) => {
  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    return downloadMezmurs.some((m) => m._id === mezmur._id);
  } catch (error) {
    console.error('❌ Failed to check mezmur existence:', error);
    return false;
  }
};

export const removeDownloadMezmur = async (mezmur) => {
  try {
    const downloadMezmurs = await loadDownloadMezmurs();
    const target = downloadMezmurs.find((m) => m._id === mezmur._id);

    if (!target) {
      console.log(`⚠️ Mezmur not found: ${mezmur._id}`);
      return false;
    }

    // Delete files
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
