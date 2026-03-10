import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { type Attachment, type LocalAttachment } from '@/api/upload';
import { Text } from '@/components/ui';

import { AttachmentThumbnail } from './attachment-thumbnail';

interface AttachmentListProps {
  localAttachments: LocalAttachment[];
  existingAttachments?: Attachment[];
  onRemoveLocal: (id: string) => void;
  onRemoveExisting?: (id: string) => void;
  onRetry: (id: string) => void;
  onPress?: (attachment: LocalAttachment | Attachment) => void;
  maxFiles: number;
}

export function AttachmentList({
  localAttachments,
  existingAttachments = [],
  onRemoveLocal,
  onRemoveExisting,
  onRetry,
  onPress,
  maxFiles,
}: AttachmentListProps) {
  const totalCount = localAttachments.length + existingAttachments.length;

  if (totalCount === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Attachments ({totalCount}/{maxFiles})
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {existingAttachments.map((attachment) => (
          <AttachmentThumbnail
            key={`existing-${attachment.id}`}
            attachment={attachment}
            onPress={() => onPress?.(attachment)}
            onRemove={
              onRemoveExisting
                ? () => onRemoveExisting(attachment.id)
                : undefined
            }
            showRemove={!!onRemoveExisting}
            size="medium"
          />
        ))}

        {localAttachments.map((attachment) => (
          <AttachmentThumbnail
            key={`local-${attachment.id}`}
            attachment={attachment}
            onPress={() => onPress?.(attachment)}
            onRemove={() => onRemoveLocal(attachment.id)}
            onRetry={() => onRetry(attachment.id)}
            size="medium"
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 14, fontWeight: '600', color: '#374151' },
  scrollContent: { paddingVertical: 4, paddingHorizontal: 2 },
});
