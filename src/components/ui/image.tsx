import type { ImageProps } from 'expo-image';
import { Image as ExpoImage } from 'expo-image';
import { cssInterop } from 'nativewind';
import * as React from 'react';
import { Image as RNImage, Platform } from 'react-native';

export type ImgProps = ImageProps & {
  className?: string;
};

const isAndroid = Platform.OS === 'android';

// Register NativeWind className → style for both engines
cssInterop(ExpoImage, { className: 'style' });
cssInterop(RNImage, { className: 'style' });

/**
 * On Android, expo-image uses Glide which re-encodes percent-encoded chars
 * in URLs, breaking AWS presigned URLs and some proxy URLs.
 * React Native's built-in <Image> (backed by OkHttp) doesn't have this issue.
 * So on Android we use RNImage for any remote URL; on iOS we use expo-image.
 */
export const Image = ({
  style,
  className,
  placeholder = 'L6PZfSi_.AyE_3t7t7R**0o#DgR4',
  source,
  contentFit,
  transition,
  ...props
}: ImgProps) => {
  if (isAndroid) {
    const resizeMode =
      contentFit === 'contain'
        ? 'contain'
        : contentFit === 'fill'
          ? 'stretch'
          : 'cover';

    return (
      <RNImage
        source={source as any}
        className={className}
        style={style as any}
        resizeMode={resizeMode}
      />
    );
  }

  return (
    <ExpoImage
      className={className}
      placeholder={placeholder}
      style={style}
      source={source}
      contentFit={contentFit}
      transition={transition}
      {...props}
    />
  );
};

export const preloadImages = (sources: string[]) => {
  ExpoImage.prefetch(sources);
};
