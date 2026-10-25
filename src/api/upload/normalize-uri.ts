import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

/**
 * On Android, the photo picker returns content:// URIs which are read-only
 * references to media. We need to copy them to a temporary file to get a
 * usable file:// URI for upload and display.
 *
 * On iOS, asset.uri is already a file:// path, so we return it as-is.
 */
export async function normalizePickerUri(contentUri: string): Promise<string> {
  if (Platform.OS !== 'android' || !contentUri.startsWith('content://')) {
    return contentUri;
  }

  try {
    // Generate a unique temp file path
    const tempPath = `${FileSystem.cacheDirectory}image-${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;

    // Copy the content:// URI to the temp cache file
    await FileSystem.copyAsync({
      from: contentUri,
      to: tempPath,
    });

    return tempPath;
  } catch (error) {
    console.error('[normalizePickerUri] Failed to normalize URI:', error);
    // Fallback to original URI and let the upload try to handle it
    return contentUri;
  }
}
