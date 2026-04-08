import * as SMS from 'expo-sms';
import { useCallback, useEffect, useState } from 'react';

import { generateTransactionSMS } from '@/lib/sms-templates';

type TransactionData = {
  type: 'PURCHASE' | 'PAYMENT';
  amount: number;
  description: string;
};

type UseSendTransactionSMSReturn = {
  /** Whether SMS is available on the device */
  isSMSAvailable: boolean;
  /** Send SMS with transaction details */
  sendTransactionSMS: (
    phoneNumber: string,
    transaction: TransactionData
  ) => Promise<{ success: boolean }>;
  /** Whether the SMS availability check is still loading */
  isLoading: boolean;
};

/**
 * Hook to handle sending transaction SMS notifications.
 * Opens the native system SMS composer — no special permissions required.
 */
export function useSendTransactionSMS(): UseSendTransactionSMSReturn {
  const [isSMSAvailable, setIsSMSAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    SMS.isAvailableAsync()
      .then(setIsSMSAvailable)
      .catch(() => setIsSMSAvailable(false))
      .finally(() => setIsLoading(false));
  }, []);

  const sendTransactionSMS = useCallback(
    async (
      phoneNumber: string,
      transaction: TransactionData
    ): Promise<{ success: boolean }> => {
      if (!isSMSAvailable) return { success: false };

      const message = generateTransactionSMS({
        type: transaction.type,
        amount: transaction.amount,
        description: transaction.description,
        date: new Date(),
      });

      try {
        const { result } = await SMS.sendSMSAsync([phoneNumber], message);
        return { success: result === 'sent' };
      } catch {
        return { success: false };
      }
    },
    [isSMSAvailable]
  );

  return {
    isSMSAvailable,
    sendTransactionSMS,
    isLoading,
  };
}
