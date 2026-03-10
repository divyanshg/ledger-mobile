import { requireNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

// Define the native module interface
interface DirectSmsModule {
  hasPermission(): Promise<boolean>;
  isAvailable(): Promise<boolean>;
  sendSms(
    phoneNumber: string,
    message: string
  ): Promise<{ success: boolean; message: string }>;
}

// Get the native module (only available on Android)
const DirectSmsNative: DirectSmsModule | null =
  Platform.OS === 'android' ? requireNativeModule('DirectSms') : null;

/**
 * Check if direct SMS sending is available on this device
 * Only available on Android devices with telephony capability
 */
export async function isDirectSmsAvailable(): Promise<boolean> {
  if (Platform.OS !== 'android' || !DirectSmsNative) {
    return false;
  }

  try {
    return await DirectSmsNative.isAvailable();
  } catch {
    return false;
  }
}

/**
 * Check if SEND_SMS permission has been granted
 */
export async function hasSmsPermission(): Promise<boolean> {
  if (Platform.OS !== 'android' || !DirectSmsNative) {
    return false;
  }

  try {
    return await DirectSmsNative.hasPermission();
  } catch {
    return false;
  }
}

/**
 * Send SMS directly without opening the system UI
 * Only works on Android with SEND_SMS permission granted
 *
 * @param phoneNumber - The recipient phone number
 * @param message - The SMS message content
 * @returns Promise with success status
 */
export async function sendDirectSms(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; error?: string }> {
  if (Platform.OS !== 'android' || !DirectSmsNative) {
    return { success: false, error: 'Direct SMS is only available on Android' };
  }

  try {
    const result = await DirectSmsNative.sendSms(phoneNumber, message);
    return { success: result.success };
  } catch (error: any) {
    return {
      success: false,
      error: error?.message || 'Failed to send SMS',
    };
  }
}

export default {
  isDirectSmsAvailable,
  hasSmsPermission,
  sendDirectSms,
};
