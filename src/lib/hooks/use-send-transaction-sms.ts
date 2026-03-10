/* eslint-disable max-lines-per-function */
import * as Linking from 'expo-linking';
import * as SMS from 'expo-sms';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { generateTransactionSMS } from '@/lib/sms-templates';

import {
  hasSmsPermission,
  isDirectSmsAvailable,
  sendDirectSms,
} from '../../../modules/direct-sms';

type TransactionData = {
  type: 'PURCHASE' | 'PAYMENT';
  amount: number;
  description: string;
};

type UseSendTransactionSMSReturn = {
  /** Whether SMS is available on the device */
  isSMSAvailable: boolean;
  /** Whether direct SMS (without UI) is available (Android only) */
  isDirectSmsAvailable: boolean;
  /** Whether SMS permission is granted (Android only) */
  hasPermission: boolean;
  /** Send SMS with transaction details */
  sendTransactionSMS: (
    phoneNumber: string,
    transaction: TransactionData
  ) => Promise<{ success: boolean }>;
  /** Request SMS permission (opens app settings on Android) */
  requestPermission: () => Promise<void>;
  /** Whether the SMS availability check is still loading */
  isLoading: boolean;
};

/**
 * Hook to handle sending transaction SMS notifications
 * On Android: Sends SMS directly without opening UI (requires SEND_SMS permission)
 * On iOS: Opens the native SMS composer (user interaction required)
 */
export function useSendTransactionSMS(): UseSendTransactionSMSReturn {
  const [isSMSAvailable, setIsSMSAvailable] = useState(false);
  const [directSmsAvailable, setDirectSmsAvailable] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function checkSMSAvailability() {
      try {
        // Check basic SMS availability (works on both platforms)
        const available = await SMS.isAvailableAsync();
        setIsSMSAvailable(available);

        // Check Android-specific direct SMS availability
        if (Platform.OS === 'android') {
          const directAvailable = await isDirectSmsAvailable();
          setDirectSmsAvailable(directAvailable);

          if (directAvailable) {
            const permission = await hasSmsPermission();
            setHasPermission(permission);
          }
        }
      } catch {
        setIsSMSAvailable(false);
        setDirectSmsAvailable(false);
      } finally {
        setIsLoading(false);
      }
    }

    checkSMSAvailability();
  }, []);

  const requestPermission = useCallback(async () => {
    if (Platform.OS !== 'android') return;

    Alert.alert(
      'SMS Permission Required',
      'To send SMS notifications automatically, please grant SMS permission in app settings.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => Linking.openSettings(),
        },
      ]
    );
  }, []);

  const sendTransactionSMS = useCallback(
    async (
      phoneNumber: string,
      transaction: TransactionData
    ): Promise<{ success: boolean }> => {
      const message = generateTransactionSMS({
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        date: new Date(),
      });

      // On Android with permission: send directly
      if (Platform.OS === 'android' && directSmsAvailable && hasPermission) {
        const result = await sendDirectSms(phoneNumber, message);
        return { success: result.success };
      }

      // Fallback: use expo-sms (opens system UI)
      if (!isSMSAvailable) {
        return { success: false };
      }

      try {
        const { result } = await SMS.sendSMSAsync([phoneNumber], message);
        // result can be 'sent', 'cancelled', or 'unknown'
        return { success: result === 'sent' };
      } catch {
        return { success: false };
      }
    },
    [isSMSAvailable, directSmsAvailable, hasPermission]
  );

  return {
    isSMSAvailable,
    isDirectSmsAvailable: directSmsAvailable,
    hasPermission,
    sendTransactionSMS,
    requestPermission,
    isLoading,
  };
}
