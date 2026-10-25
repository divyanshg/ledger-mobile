import { X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import ImageViewing from 'react-native-image-viewing';

import { Image, type ImgProps } from './image';

import { useAuth } from '@/lib/auth';

interface ViewableImageProps extends Omit<ImgProps, 'source'> {
  uri?: string | null;
  disabled?: boolean;
  children?: React.ReactNode;
}

/**
 * WhatsApp-styled image viewer component that shows a full-screen
 * preview when the image is tapped.
 */
export function ViewableImage({
  uri,
  disabled = false,
  children,
  ...imageProps
}: ViewableImageProps) {
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const token = useAuth.use.token();

  if (!uri) {
    return children ? <>{children}</> : null;
  }

  const images = [
    {
      uri,
      ...(token?.access && uri.includes('/upload/file/')
        ? { headers: { Authorization: `Bearer ${token.access}` } }
        : {}),
    },
  ];

  const handlePress = () => {
    if (!disabled) {
      setIsViewerVisible(true);
    }
  };

  const HeaderComponent = () => (
    <View className="absolute right-4 top-14 z-50">
      <Pressable
        onPress={() => setIsViewerVisible(false)}
        className="size-10 items-center justify-center rounded-full bg-black/50"
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <X size={24} color="white" />
      </Pressable>
    </View>
  );

  return (
    <>
      <Pressable onPress={handlePress} disabled={disabled}>
        {children || <Image source={{ uri }} {...imageProps} />}
      </Pressable>
      <ImageViewing
        images={images}
        imageIndex={0}
        visible={isViewerVisible}
        onRequestClose={() => setIsViewerVisible(false)}
        HeaderComponent={HeaderComponent}
        backgroundColor="rgba(0, 0, 0, 0.95)"
        swipeToCloseEnabled={true}
        doubleTapToZoomEnabled={true}
      />
    </>
  );
}
