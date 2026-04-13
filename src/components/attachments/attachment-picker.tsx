import {
  Camera,
  FileText,
  Image as ImageIcon,
  Plus,
} from 'lucide-react-native';
import React, { useCallback, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { toast } from 'sonner-native';

import { FILE_CONSTRAINTS } from '@/api/upload';
import { Modal, Text, useModal } from '@/components/ui';

interface AttachmentPickerProps {
  onPickImage: (source: 'camera' | 'gallery') => Promise<void>;
  onPickDocument: () => Promise<void>;
  disabled?: boolean;
  remainingSlots: number;
}

interface OptionItemProps {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  description: string;
  onPress: () => void;
}

function OptionItem({
  icon,
  iconBg,
  title,
  description,
  onPress,
}: OptionItemProps) {
  return (
    <Pressable style={styles.option} onPress={onPress}>
      <View style={[styles.optionIcon, { backgroundColor: iconBg }]}>
        {icon}
      </View>
      <View style={styles.optionContent}>
        <Text style={styles.optionTitle}>{title}</Text>
        <Text style={styles.optionDescription}>{description}</Text>
      </View>
    </Pressable>
  );
}

function AddButton({
  isDisabled,
  onPress,
  remainingSlots,
}: {
  isDisabled: boolean;
  onPress: () => void;
  remainingSlots: number;
}) {
  const buttonText =
    remainingSlots > 0
      ? `Add Files (${remainingSlots} left)`
      : 'Max files reached';
  return (
    <Pressable
      style={[styles.addButton, isDisabled && styles.addButtonDisabled]}
      onPress={onPress}
      disabled={isDisabled}
    >
      <Plus size={24} color={isDisabled ? '#9ca3af' : '#3b82f6'} />
      <Text
        style={[
          styles.addButtonText,
          isDisabled && styles.addButtonTextDisabled,
        ]}
      >
        {buttonText}
      </Text>
    </Pressable>
  );
}

export function AttachmentPicker({
  onPickImage,
  onPickDocument,
  disabled = false,
  remainingSlots,
}: AttachmentPickerProps) {
  const { ref, present, dismiss } = useModal();
  const [isLoading, setIsLoading] = useState(false);
  const pendingActionRef = useRef<(() => Promise<void>) | null>(null);
  const isDisabled = disabled || isLoading || remainingSlots <= 0;

  const handleModalDismiss = useCallback(() => {
    const action = pendingActionRef.current;
    pendingActionRef.current = null;
    if (!action) return;

    const launch = async () => {
      try {
        // Small extra buffer after dismiss completes on Android to let the
        // Activity lifecycle settle before starting the picker Activity.
        if (Platform.OS === 'android') {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        await action();
      } catch (error) {
        console.warn('Attachment picker action failed:', error);
        const msg = error instanceof Error ? error.message : 'Failed to pick file';
        toast.error(msg);
      } finally {
        setIsLoading(false);
      }
    };
    launch();
  }, []);

  const handleOption = (action: () => Promise<void>) => {
    setIsLoading(true);
    pendingActionRef.current = action;
    dismiss();
  };

  return (
    <>
      <AddButton
        isDisabled={isDisabled}
        onPress={() => {
          Keyboard.dismiss();
          present();
        }}
        remainingSlots={remainingSlots}
      />
      <Modal ref={ref} title="Add Attachment" snapPoints={['55%']} onDismiss={handleModalDismiss}>
        <View style={styles.optionsContainer}>
          <OptionItem
            icon={<Camera size={24} color="#3b82f6" />}
            iconBg="#dbeafe"
            title="Take Photo"
            description="Use camera to capture a bill"
            onPress={() => handleOption(() => onPickImage('camera'))}
          />
          <OptionItem
            icon={<ImageIcon size={24} color="#22c55e" />}
            iconBg="#dcfce7"
            title="Choose from Gallery"
            description="Select images from your library"
            onPress={() => handleOption(() => onPickImage('gallery'))}
          />
          <OptionItem
            icon={<FileText size={24} color="#ef4444" />}
            iconBg="#fef2f2"
            title="Browse Files"
            description="Select PDF documents or images"
            onPress={() => handleOption(onPickDocument)}
          />
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.infoText}>
            Max {FILE_CONSTRAINTS.MAX_FILE_SIZE / (1024 * 1024)}MB per file •
            Supported: JPEG, PNG, WebP, PDF
          </Text>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3b82f6',
    borderStyle: 'dashed',
    backgroundColor: '#eff6ff',
    marginTop: 16,
  },
  addButtonDisabled: { borderColor: '#d1d5db', backgroundColor: '#f9fafb' },
  addButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#3b82f6',
  },
  addButtonTextDisabled: { color: '#9ca3af' },
  optionsContainer: { padding: 16 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 8,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionContent: { flex: 1, marginLeft: 12 },
  optionTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  optionDescription: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  infoContainer: { paddingHorizontal: 16, paddingBottom: 16 },
  infoText: { fontSize: 11, color: '#9ca3af', textAlign: 'center' },
});
