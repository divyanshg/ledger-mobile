import * as Linking from 'expo-linking';
import { ExternalLink, FileText, X } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { Image } from '@/components/ui/image';
import { getProxyFileUrl } from '@/lib/utils';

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
        if (response?.downloadUrl) await Linking.openURL(response.downloadUrl);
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

  if (!attachment) return null;

  const isLocal = isLocalAttachment(attachment);
  const isImage = isImageMimeType(attachment.mimeType);

  // Local attachments use localUri, remote images use proxy URL
  const imageUri = isLocal
    ? attachment.localUri
    : getProxyFileUrl(attachment.fileKey);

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
          {isImage ? (
            <Image
              source={{ uri: imageUri }}
              style={styles.image}
              contentFit="contain"
            />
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
