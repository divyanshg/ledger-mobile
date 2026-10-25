/* eslint-disable max-lines-per-function */
import {
  Camera,
  Eye,
  ImageIcon,
  Pencil,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, View } from 'react-native';
import ImageViewing from 'react-native-image-viewing';

import { useAuth } from '@/lib/auth';
import { useProfilePictureUpload } from '@/lib/hooks';

import { Image } from './ui/image';
import { Text } from './ui/text';

interface ProfilePicturePickerProps {
  currentPictureUrl?: string | null;
  size?: number;
  editable?: boolean;
}

function ProfilePictureDisplay({
  isUploading,
  uploadProgress,
  currentPictureUrl,
  size,
}: {
  isUploading: boolean;
  uploadProgress: number;
  currentPictureUrl?: string | null;
  size: number;
}) {
  if (isUploading) {
    return (
      <View className="items-center justify-center">
        <ActivityIndicator size="large" color="#3B82F6" />
        {uploadProgress > 0 && (
          <Text className="mt-1 text-xs text-gray-500">{uploadProgress}%</Text>
        )}
      </View>
    );
  }

  if (currentPictureUrl) {
    return (
      <Image
        source={{ uri: currentPictureUrl }}
        style={{ width: size, height: size }}
        contentFit="cover"
        transition={200}
      />
    );
  }

  return <UserIcon size={size * 0.5} color="#3B82F6" />;
}

function EditButton({
  currentPictureUrl,
  editable,
  isUploading,
}: {
  currentPictureUrl?: string | null;
  editable: boolean;
  isUploading: boolean;
}) {
  if (!editable || isUploading) return null;

  return (
    <View className="absolute bottom-0 right-0 size-8 items-center justify-center rounded-full bg-brand-blue">
      {currentPictureUrl ? (
        <Pencil size={16} color="white" />
      ) : (
        <Camera size={16} color="white" />
      )}
    </View>
  );
}

interface ActionSheetOption {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  destructive?: boolean;
}

function ActionSheet({
  visible,
  onClose,
  title,
  options,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: ActionSheetOption[];
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <Pressable className="flex-1 justify-end bg-black/50" onPress={onClose}>
        <Pressable
          className="rounded-t-3xl bg-white pb-8"
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View className="flex-row items-center justify-between border-b border-gray-200 px-5 py-4">
            <Text className="text-lg font-semibold text-gray-900">{title}</Text>
            <Pressable
              onPress={onClose}
              className="size-8 items-center justify-center rounded-full bg-gray-100"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={18} color="#6B7280" />
            </Pressable>
          </View>

          {/* Options */}
          <View className="px-4 pt-2">
            {options.map((option, index) => (
              <Pressable
                key={index}
                onPress={() => {
                  onClose();
                  option.onPress();
                }}
                className="flex-row items-center gap-4 rounded-xl p-4 active:bg-gray-100"
              >
                <View
                  className={`size-10 items-center justify-center rounded-full ${option.destructive ? 'bg-red-100' : 'bg-blue-100'
                    }`}
                >
                  {option.icon}
                </View>
                <Text
                  className={`text-base font-medium ${option.destructive ? 'text-red-600' : 'text-gray-900'
                    }`}
                >
                  {option.label}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Cancel Button */}
          <View className="mx-4 mb-8 mt-2">
            <Pressable
              onPress={onClose}
              className="items-center rounded-xl bg-gray-100 py-4 active:bg-gray-200"
            >
              <Text className="text-base font-semibold text-gray-700">
                Cancel
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function ProfilePicturePicker({
  currentPictureUrl,
  size = 96,
  editable = true,
}: ProfilePicturePickerProps) {
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const [isActionSheetVisible, setIsActionSheetVisible] = useState(false);
  const {
    isUploading,
    uploadProgress,
    pickImage,
    takePhoto,
    confirmRemovePicture,
  } = useProfilePictureUpload();
  const token = useAuth.use.token();

  const getActionSheetOptions = useCallback((): ActionSheetOption[] => {
    const options: ActionSheetOption[] = [];

    // Add "View Photo" option if there's a picture (WhatsApp style)
    if (currentPictureUrl) {
      options.push({
        label: 'View Photo',
        icon: <Eye size={20} color="#3B82F6" />,
        onPress: () => setIsViewerVisible(true),
      });
    }

    if (editable) {
      options.push(
        {
          label: 'Take Photo',
          icon: <Camera size={20} color="#3B82F6" />,
          onPress: takePhoto,
        },
        {
          label: 'Choose from Library',
          icon: <ImageIcon size={20} color="#3B82F6" />,
          onPress: pickImage,
        }
      );

      if (currentPictureUrl) {
        options.push({
          label: 'Remove Photo',
          icon: <Trash2 size={20} color="#DC2626" />,
          onPress: confirmRemovePicture,
          destructive: true,
        });
      }
    }

    return options;
  }, [currentPictureUrl, editable, takePhoto, pickImage, confirmRemovePicture]);

  const images = currentPictureUrl
    ? [
      {
        uri: currentPictureUrl,
        ...(token?.access && currentPictureUrl.includes('/upload/file/')
          ? { headers: { Authorization: `Bearer ${token.access}` } }
          : {}),
      },
    ]
    : [];

  return (
    <View className="items-center">
      <Pressable
        onPress={() => setIsActionSheetVisible(true)}
        disabled={isUploading}
        className="relative"
      >
        <View
          style={{ width: size, height: size }}
          className="items-center justify-center overflow-hidden rounded-full bg-white"
        >
          <ProfilePictureDisplay
            isUploading={isUploading}
            uploadProgress={uploadProgress}
            currentPictureUrl={currentPictureUrl}
            size={size}
          />
        </View>

        <EditButton
          currentPictureUrl={currentPictureUrl}
          editable={editable}
          isUploading={isUploading}
        />
      </Pressable>

      {editable && (
        <Text className="mt-2 text-sm text-gray-500">
          {isUploading ? 'Uploading...' : 'Tap to change photo'}
        </Text>
      )}

      {/* Custom Action Sheet */}
      <ActionSheet
        visible={isActionSheetVisible}
        onClose={() => setIsActionSheetVisible(false)}
        title="Profile Picture"
        options={getActionSheetOptions()}
      />

      {/* WhatsApp-style full-screen image viewer */}
      <ImageViewing
        images={images}
        imageIndex={0}
        visible={isViewerVisible}
        onRequestClose={() => setIsViewerVisible(false)}
        backgroundColor="rgba(0, 0, 0, 0.95)"
        swipeToCloseEnabled={true}
        doubleTapToZoomEnabled={true}
      />
    </View>
  );
}
