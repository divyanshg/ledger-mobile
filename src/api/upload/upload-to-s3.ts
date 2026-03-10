import { type AllowedMimeType } from './types';

interface UploadToS3Options {
  uploadUrl: string;
  fileUri: string;
  mimeType: AllowedMimeType;
  onProgress?: (progress: number) => void;
}

interface UploadToS3Result {
  success: boolean;
  error?: string;
}

function setupXhrEventListeners(
  xhr: XMLHttpRequest,
  resolve: (result: UploadToS3Result) => void,
  onProgress?: (progress: number) => void
) {
  xhr.upload.addEventListener('progress', (event) => {
    if (event.lengthComputable && onProgress) {
      const progress = Math.round((event.loaded / event.total) * 100);
      onProgress(progress);
    }
  });

  xhr.addEventListener('load', () => {
    if (xhr.status >= 200 && xhr.status < 300) {
      resolve({ success: true });
    } else {
      // Include response text for better debugging
      const errorDetails = xhr.responseText
        ? `Upload failed: ${xhr.status} - ${xhr.responseText.substring(0, 200)}`
        : `Upload failed: ${xhr.status}`;
      console.error('S3 Upload Error:', {
        status: xhr.status,
        statusText: xhr.statusText,
        response: xhr.responseText,
      });
      resolve({ success: false, error: errorDetails });
    }
  });

  xhr.addEventListener('error', () => {
    resolve({ success: false, error: 'Network error during upload' });
  });

  xhr.addEventListener('abort', () => {
    resolve({ success: false, error: 'Upload was cancelled' });
  });

  xhr.addEventListener('timeout', () => {
    resolve({ success: false, error: 'Upload timed out' });
  });
}

/**
 * Upload a file directly to S3 using a presigned URL
 */
export async function uploadToS3({
  uploadUrl,
  fileUri,
  mimeType,
  onProgress,
}: UploadToS3Options): Promise<UploadToS3Result> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    setupXhrEventListeners(xhr, resolve, onProgress);

    xhr.open('PUT', uploadUrl);
    // Content-Type must match the mimeType used when generating the presigned URL
    xhr.setRequestHeader('Content-Type', mimeType);
    xhr.timeout = 60000;

    fetch(fileUri)
      .then((response) => response.blob())
      .then((blob) => xhr.send(blob))
      .catch((error) => {
        resolve({
          success: false,
          error: error.message || 'Failed to read file',
        });
      });
  });
}
