import { Image } from '@/components/ui/image';
import { AlertCircle, FileText, RefreshCw, X } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import {
  type Attachment,
  formatFileSize,
  isImageMimeType,
  type LocalAttachment,
} from '@/api/upload';
import { Text } from '@/components/ui';
import { getProxyFileUrl } from '@/lib/utils';

interface AttachmentThumbnailProps {
  attachment: LocalAttachment | Attachment;
  onPress?: () => void;
  onRemove?: () => void;
  onRetry?: () => void;
  size?: 'small' | 'medium' | 'large';
  showRemove?: boolean;
}

const SIZES = { small: 60, medium: 80, large: 100 };

function ThumbnailContent({
  isImage,
  imageUri,
  dimension,
}: {
  isImage: boolean;
  imageUri: string;
  dimension: number;
}) {
  if (isImage) {
    return (
      <Image
        source={{ uri: imageUri }}
        style={styles.image}
        contentFit="cover"
        transition={200}
      />
    );
  }
  return (
    <View style={styles.pdfContainer}>
      <FileText size={dimension * 0.4} color="#ef4444" />
      <Text style={styles.pdfLabel}>PDF</Text>
    </View>
  );
}

export function AttachmentThumbnail({
  attachment,
  onPress,
  onRemove,
  onRetry,
  size = 'medium',
  showRemove = true,
}: AttachmentThumbnailProps) {
  const dimension = SIZES[size];
  const isLocal = 'localUri' in attachment;
  const localAttachment = isLocal ? (attachment as LocalAttachment) : null;
  const isImage = isImageMimeType(attachment.mimeType);
  const imageUri = isLocal
    ? (attachment as LocalAttachment).localUri
    : getProxyFileUrl((attachment as Attachment).fileKey);
  const isUploading = localAttachment?.status === 'uploading';
  const hasError = localAttachment?.status === 'error';

  return (
    <View style={[styles.container, { width: dimension, height: dimension }]}>
      <Pressable
        style={[styles.content, { width: dimension, height: dimension }]}
        onPress={onPress}
        disabled={isUploading}
      >
        <ThumbnailContent
          isImage={isImage}
          imageUri={imageUri}
          dimension={dimension}
        />
        {isUploading && (
          <View style={styles.overlay}>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={styles.progressText}>
              {localAttachment?.progress}%
            </Text>
          </View>
        )}
        {hasError && (
          <Pressable style={styles.errorOverlay} onPress={onRetry}>
            <AlertCircle size={20} color="#fff" />
            {localAttachment?.error && (
              <Text style={styles.errorText} numberOfLines={2}>
                {localAttachment.error}
              </Text>
            )}
            <RefreshCw size={14} color="#fff" style={styles.retryIcon} />
          </Pressable>
        )}
      </Pressable>
      {showRemove && onRemove && !isUploading && (
        <Pressable style={styles.removeButton} onPress={onRemove} hitSlop={8}>
          <X size={12} color="#fff" />
        </Pressable>
      )}
      <View style={styles.sizeLabel}>
        <Text style={styles.sizeLabelText}>
          {formatFileSize(attachment.fileSize)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', marginRight: 8, marginBottom: 8 },
  content: {
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  image: { flex: 1, width: '100%', height: '100%' },
  pdfContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fef2f2',
  },
  pdfLabel: { fontSize: 10, fontWeight: '600', color: '#ef4444', marginTop: 2 },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  errorText: {
    color: '#fff',
    fontSize: 8,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: 10,
  },
  retryIcon: { marginTop: 4 },
  removeButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#6b7280',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  sizeLabel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderBottomLeftRadius: 7,
    borderBottomRightRadius: 7,
  },
  sizeLabelText: {
    color: '#fff',
    fontSize: 8,
    textAlign: 'center',
    fontWeight: '500',
  },
});
