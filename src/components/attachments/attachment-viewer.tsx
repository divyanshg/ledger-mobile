/* eslint-disable max-lines-per-function */
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { ExternalLink, FileText, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  View,
} from 'react-native';

import { useGetDownloadUrl } from '@/api/upload';
import {
  type Attachment,
  formatFileSize,
  isImageMimeType,
  type LocalAttachment,
} from '@/api/upload/types';
import { Text } from '@/components/ui';

interface AttachmentViewerProps {
  attachment: Attachment | LocalAttachment | null;
  visible: boolean;
  onClose: () => void;
}

// Check if attachment is a local one (has localUri)
function isLocalAttachment(
  attachment: Attachment | LocalAttachment
): attachment is LocalAttachment {
  return 'localUri' in attachment;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

function ViewerHeader({
  attachment,
  onClose,
  onOpenExternal,
  isLoading,
}: {
  attachment: Attachment | LocalAttachment;
  onClose: () => void;
  onOpenExternal: () => void;
  isLoading: boolean;
}) {
  return (
    <View style={styles.header}>
      <Pressable style={styles.closeButton} onPress={onClose}>
        <X size={24} color="#fff" />
      </Pressable>
      <View style={styles.headerInfo}>
        <Text style={styles.fileName} numberOfLines={1}>
          {attachment.fileName}
        </Text>
        <Text style={styles.fileSize}>
          {formatFileSize(attachment.fileSize)}
        </Text>
      </View>
      {/* <Pressable
        style={styles.actionButton}
        onPress={onOpenExternal}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <ExternalLink size={20} color="#fff" />
        )}
      </Pressable> */}
    </View>
  );
}

function useOpenExternal(
  attachment: Attachment | LocalAttachment | null,
  getDownloadUrl: ReturnType<typeof useGetDownloadUrl>['mutateAsync']
) {
  const [isLoading, setIsLoading] = useState(false);
  const isLocal = attachment && 'localUri' in attachment;

  const handleOpen = async () => {
    if (!attachment) return;
    setIsLoading(true);
    try {
      if (isLocal) {
        await Linking.openURL((attachment as LocalAttachment).localUri);
      } else {
        const response = await getDownloadUrl({
          fileKey: (attachment as Attachment).fileKey,
        });
        if (response.data?.downloadUrl)
          await Linking.openURL(response.data.downloadUrl);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return { isLoading, handleOpen };
}

export function AttachmentViewer({
  attachment,
  visible,
  onClose,
}: AttachmentViewerProps) {
  const { mutateAsync: getDownloadUrl } = useGetDownloadUrl();
  const { isLoading, handleOpen } = useOpenExternal(attachment, getDownloadUrl);

  // For remote attachments, we need to fetch a signed URL
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);

  useEffect(() => {
    if (!attachment || !visible) {
      setSignedUrl(null);
      return;
    }

    // Local attachments don't need signed URLs
    if (isLocalAttachment(attachment)) {
      return;
    }

    // Fetch signed URL for remote attachments
    const fetchSignedUrl = async () => {
      setIsLoadingUrl(true);
      try {
        const response = await getDownloadUrl({
          fileKey: attachment.fileKey,
        });
        if (response?.downloadUrl) {
          setSignedUrl(response.downloadUrl);
        }
      } catch (error) {
        console.error('Failed to fetch signed URL:', error);
      } finally {
        setIsLoadingUrl(false);
      }
    };

    fetchSignedUrl();
  }, [attachment, visible, getDownloadUrl]);

  if (!attachment) return null;

  const isLocal = isLocalAttachment(attachment);
  const isImage = isImageMimeType(attachment.mimeType);

  // Use local URI for local attachments, signed URL for remote ones
  const imageUri = isLocal ? attachment.localUri : signedUrl;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <ViewerHeader
          attachment={attachment}
          onClose={onClose}
          onOpenExternal={handleOpen}
          isLoading={isLoading}
        />
        <View style={styles.content}>
          {isLoadingUrl ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#fff" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          ) : isImage ? (
            imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.image}
                contentFit="contain"
              />
            ) : (
              <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Failed to load image</Text>
              </View>
            )
          ) : (
            <View style={styles.pdfContainer}>
              <FileText size={80} color="#ef4444" />
              <Text style={styles.pdfTitle}>{attachment.fileName}</Text>
              <Pressable
                style={styles.openButton}
                onPress={handleOpen}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <ExternalLink size={18} color="#fff" />
                )}
                <Text style={styles.openButtonText}>Open PDF</Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  headerInfo: { flex: 1, marginHorizontal: 12 },
  fileName: { color: '#fff', fontSize: 16, fontWeight: '600' },
  fileSize: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 12, marginTop: 2 },
  actionButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT - 120 },
  loadingContainer: { alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#fff', fontSize: 16, marginTop: 12 },
  pdfContainer: { alignItems: 'center', justifyContent: 'center', padding: 32 },
  pdfTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  openButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#ef4444',
    marginTop: 24,
  },
  openButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});
