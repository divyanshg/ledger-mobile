/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import {
  type InterestEntry,
  type InterestPaymentMode,
  useRecordInterestPayment,
} from '@/api/interest';
import { Button, Select, Text } from '@/components/ui';
import BottomSheetKeyboardAwareScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';
import { formatAmount } from '@/lib';

const PAYMENT_MODES: { label: string; value: InterestPaymentMode }[] = [
  { label: 'Cash', value: 'CASH' },
  { label: 'Cheque', value: 'CHEQUE' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
  { label: 'Other', value: 'OTHER' },
];

const formSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  paymentDate: z.string().min(1, 'Payment date is required'),
  paymentMode: z.enum(['CASH', 'CHEQUE', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  reference: z.string().optional(),
  note: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface InterestPaymentFormProps {
  entry: InterestEntry;
  accountId: string;
  configId: string;
  onSuccess?: () => void;
  color?: string;
}

export function InterestPaymentForm({
  entry,
  accountId,
  configId,
  onSuccess,
  color = '#193cb8',
}: InterestPaymentFormProps) {
  const { mutateAsync: recordPayment, isPending } = useRecordInterestPayment();

  const totalPaid = entry.totalPaid ?? 0;
  const remainingAmount = entry.remainingAmount ?? entry.amount - totalPaid;

  const { control, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: remainingAmount,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'CASH',
      reference: '',
      note: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    if (data.amount > remainingAmount) {
      toast.error(
        `Amount cannot exceed remaining balance of ${formatAmount(remainingAmount, 'currency', 0)}`
      );
      return;
    }

    toast.promise(
      recordPayment({
        entryId: entry.id,
        accountId,
        configId,
        amount: data.amount,
        paymentDate: data.paymentDate,
        paymentMode: data.paymentMode,
        reference: data.reference || undefined,
        note: data.note || undefined,
      }),
      {
        success: (response) => {
          reset();
          onSuccess?.();
          return response.isFullyPaid
            ? 'Payment recorded - Entry fully paid!'
            : 'Partial payment recorded successfully';
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to record payment',
        loading: 'Saving payment...',
      }
    );
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Entry Info */}
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <Text className="text-sm text-gray-600">Interest Entry</Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatAmount(entry.amount, 'currency', 0)}
          </Text>
          {totalPaid > 0 && (
            <View className="mt-2">
              <Text className="text-sm text-green-600">
                Paid: {formatAmount(totalPaid, 'currency', 0)}
              </Text>
              <Text className="text-sm font-semibold text-orange-600">
                Remaining: {formatAmount(remainingAmount, 'currency', 0)}
              </Text>
            </View>
          )}
        </View>

        {/* Amount Field */}
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">Payment Amount</Text>
              <View
                className="shadow-xs flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                style={{ borderColor: error ? '#ef4444' : color }}
              >
                <IndianRupee color={color} />
                <TextInput
                  className="h-14 flex-1 bg-white py-2"
                  placeholder="Enter amount"
                  keyboardType="numeric"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => onChange(Number(text))}
                />
              </View>
              {error && (
                <Text className="mt-1 text-xs text-red-500">
                  {error.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Payment Date */}
        <Controller
          control={control}
          name="paymentDate"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">Payment Date</Text>
              <TextInput
                className="h-14 rounded-xl border border-gray-300 bg-white px-4 py-2"
                placeholder="YYYY-MM-DD"
                value={value}
                onChangeText={onChange}
              />
              {error && (
                <Text className="mt-1 text-xs text-red-500">
                  {error.message}
                </Text>
              )}
            </View>
          )}
        />

        {/* Payment Mode */}
        <Controller
          control={control}
          name="paymentMode"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Select
                label="Payment Mode"
                options={PAYMENT_MODES}
                value={value}
                onSelect={(v) => onChange(v)}
                className="h-14 border border-gray-300 bg-white"
              />
            </View>
          )}
        />

        {/* Reference */}
        <Controller
          control={control}
          name="reference"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                Reference (Optional)
              </Text>
              <TextInput
                className="h-14 rounded-xl border border-gray-300 bg-white px-4 py-2"
                placeholder="Transaction reference, cheque number, etc."
                value={value}
                onChangeText={onChange}
              />
            </View>
          )}
        />

        {/* Note */}
        <Controller
          control={control}
          name="note"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">Note (Optional)</Text>
              <TextInput
                className="min-h-[80px] rounded-xl border border-gray-300 bg-white px-4 py-2"
                placeholder="Additional notes..."
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={3}
              />
            </View>
          )}
        />

        {/* Submit Button */}
        <Button
          label={isPending ? 'Saving...' : 'Save'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="mt-4"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default InterestPaymentForm;
