/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import {
  type InterestConfiguration,
  type InterestPaymentMode,
  useRecordPrincipalPayment,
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
  newInterestRate: z
    .number()
    .min(0.01, 'Interest amount must be greater than 0')
    .optional(),
});

type FormData = z.infer<typeof formSchema>;

interface PrincipalPaymentFormProps {
  config: InterestConfiguration;
  onSuccess?: () => void;
  color?: string;
}

export function PrincipalPaymentForm({
  config,
  onSuccess,
  color = '#193cb8',
}: PrincipalPaymentFormProps) {
  const { mutateAsync: recordPayment, isPending } = useRecordPrincipalPayment();

  const currentPrincipal = config.principalAmount;

  const { control, handleSubmit, reset, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      amount: 0,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'CASH',
      reference: '',
      note: '',
      newInterestRate: undefined,
    },
  });

  const watchedAmount = watch('amount');
  const watchedNewInterestRate = watch('newInterestRate');
  const newPrincipal = currentPrincipal - (watchedAmount || 0);

  const onSubmit = async (data: FormData) => {
    if (data.amount > currentPrincipal) {
      toast.error(
        `Amount cannot exceed principal of ${formatAmount(currentPrincipal, 'currency', 0)}`
      );
      return;
    }

    toast.promise(
      recordPayment({
        configId: config.id,
        accountId: config.accountId,
        amount: data.amount,
        paymentDate: data.paymentDate,
        paymentMode: data.paymentMode,
        reference: data.reference || undefined,
        note: data.note || undefined,
        newInterestRate: data.newInterestRate || undefined,
      }),
      {
        success: (response) => {
          reset();
          onSuccess?.();
          const rateChangeMsg = response.newInterestRate
            ? ` Interest: ${formatAmount(response.previousInterestRate || 0, 'currency', 0)} → ${formatAmount(response.newInterestRate, 'currency', 0)}.`
            : '';
          return `Principal payment recorded. Remaining: ${formatAmount(response.remainingPrincipal, 'currency', 0)}.${rateChangeMsg}`;
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to record payment',
        loading: 'Recording principal payment...',
      }
    );
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Principal Info */}
        <View className="mb-4 rounded-xl bg-green-50 p-4">
          <Text className="text-sm text-gray-600">Current Principal</Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatAmount(currentPrincipal, 'currency', 0)}
          </Text>
          {watchedAmount > 0 && watchedAmount <= currentPrincipal && (
            <View className="mt-2 border-t border-green-200 pt-2">
              <Text className="text-sm text-gray-600">After Payment</Text>
              <Text className="text-lg font-semibold text-green-600">
                {formatAmount(newPrincipal, 'currency', 0)}
              </Text>
            </View>
          )}
        </View>

        {/* Interest Amount Info */}
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <Text className="text-sm text-gray-600">Current Interest Amount</Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatAmount(config.interestRate, 'currency', 0)} per{' '}
            {config.frequency === 'MONTHLY' ? 'month' : 'day'}
          </Text>
          {watchedNewInterestRate && watchedNewInterestRate > 0 && (
            <View className="mt-2 border-t border-blue-200 pt-2">
              <Text className="text-sm text-gray-600">New Interest Amount</Text>
              <Text className="text-lg font-semibold text-blue-600">
                {formatAmount(watchedNewInterestRate, 'currency', 0)} per{' '}
                {config.frequency === 'MONTHLY' ? 'month' : 'day'}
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

        {/* New Interest Amount */}
        <Controller
          control={control}
          name="newInterestRate"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                New Interest Amount (Optional)
              </Text>
              <View
                className="shadow-xs flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                style={{ borderColor: error ? '#ef4444' : '#d1d5db' }}
              >
                <IndianRupee color="#6b7280" />
                <TextInput
                  className="h-14 flex-1 bg-white py-2"
                  placeholder={`Current: ${formatAmount(config.interestRate, 'currency', 0)}`}
                  keyboardType="numeric"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const num = parseFloat(text);
                    onChange(isNaN(num) ? undefined : num);
                  }}
                />
              </View>
              {error && (
                <Text className="mt-1 text-xs text-red-500">
                  {error.message}
                </Text>
              )}
              <Text className="mt-1 text-xs text-gray-500">
                Leave empty to keep current amount of{' '}
                {formatAmount(config.interestRate, 'currency', 0)} per{' '}
                {config.frequency === 'MONTHLY' ? 'month' : 'day'}
              </Text>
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
          label={isPending ? 'Recording...' : 'Record Principal Payment'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="mt-4"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default PrincipalPaymentForm;
