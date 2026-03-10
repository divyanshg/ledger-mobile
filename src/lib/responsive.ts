import { Dimensions, PixelRatio, Platform } from 'react-native';

// Base dimensions (iPhone 14 Pro as reference)
const DESIGN_WIDTH = 390;
const DESIGN_HEIGHT = 844;

/**
 * Gets current window dimensions
 */
export const getWindowDimensions = () => {
  const { width, height } = Dimensions.get('window');
  return { width, height };
};

/**
 * Calculates responsive width based on design reference
 */
export const wp = (widthPercent: number): number => {
  const { width } = getWindowDimensions();
  const elemWidth = parseFloat(widthPercent.toString());
  return PixelRatio.roundToNearestPixel((width * elemWidth) / 100);
};

/**
 * Calculates responsive height based on design reference
 */
export const hp = (heightPercent: number): number => {
  const { height } = getWindowDimensions();
  const elemHeight = parseFloat(heightPercent.toString());
  return PixelRatio.roundToNearestPixel((height * elemHeight) / 100);
};

/**
 * Calculates responsive font size based on screen width
 * This ensures text scales proportionally across different device sizes
 */
export const rf = (fontSize: number): number => {
  const { width } = getWindowDimensions();
  const scale = width / DESIGN_WIDTH;
  const newSize = fontSize * scale;

  // Round to nearest pixel for crisp rendering
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

/**
 * Moderately scaled font size
 * Scales less aggressively for better readability on larger devices
 */
export const moderateScale = (size: number, factor: number = 0.5): number => {
  const { width } = getWindowDimensions();
  const scale = width / DESIGN_WIDTH;
  return Math.round(size + (scale - 1) * size * factor);
};

/**
 * Predefined responsive font sizes based on typical design system
 */
export const FONT_SIZES = {
  xs: moderateScale(10),
  sm: moderateScale(12),
  base: moderateScale(14),
  md: moderateScale(14),
  lg: moderateScale(16),
  xl: moderateScale(18),
  '2xl': moderateScale(20),
  '3xl': moderateScale(24),
  '4xl': moderateScale(28),
  '5xl': moderateScale(32),
  '6xl': moderateScale(36),
  '7xl': moderateScale(40),
  '8xl': moderateScale(48),
  '9xl': moderateScale(56),
} as const;

export type FontSizeKey = keyof typeof FONT_SIZES;

/**
 * Get responsive font size by key
 */
export const getFontSize = (key: FontSizeKey): number => {
  return FONT_SIZES[key];
};

/**
 * Checks if device is a tablet
 */
export const isTablet = (): boolean => {
  const { width, height } = getWindowDimensions();
  const aspectRatio = height / width;
  return (
    (Platform.OS === 'ios' && aspectRatio < 1.6) ||
    (Platform.OS === 'android' && (width >= 600 || height >= 600))
  );
};

/**
 * Get platform-specific responsive value
 */
export const platformValue = <T>(ios: T, android: T): T => {
  return Platform.OS === 'ios' ? ios : android;
};
