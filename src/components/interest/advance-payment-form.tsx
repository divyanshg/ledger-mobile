/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import {
  type InterestConfiguration,
  type InterestPaymentMode,
  useRecordAdvancePayment,
} from '@/api/interest';
import { Button, Select, Text } from '@/components/ui';
import { formatAmount } from '@/lib';
import BottomSheetKeyboardAwareScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';

const PAYMENT_MODES: { label: string; value: InterestPaymentMode }[] = [
  { label: 'Cash', value: 'CASH' },
  { label: 'Cheque', value: 'CHEQUE' },
  { label: 'UPI', value: 'UPI' },
  { label: 'Bank Transfer', value: 'BANK_TRANSFER' },
  { label: 'Other', value: 'OTHER' },
];

const formSchema = z.object({
  periodsCount: z
    .number()
    .min(1, 'At least 1 period required')
    .max(365, 'Maximum 365 periods allowed'),
  paymentDate: z.string().min(1, 'Payment date is required'),
  paymentMode: z.enum(['CASH', 'CHEQUE', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  reference: z.string().optional(),
  note: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AdvancePaymentFormProps {
  config: InterestConfiguration;
  onSuccess?: () => void;
  color?: string;
}

export function AdvancePaymentForm({
  config,
  onSuccess,
  color = '#193cb8',
}: AdvancePaymentFormProps) {
  const { mutateAsync: recordPayment, isPending } = useRecordAdvancePayment();

  const interestRate = config.interestRate;
  const frequencyLabel = config.frequency === 'DAILY' ? 'day' : 'month';

  const { control, handleSubmit, reset, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      periodsCount: 1,
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'CASH',
      reference: '',
      note: '',
    },
  });

  const watchedPeriods = watch('periodsCount');
  const totalAmount = interestRate * (watchedPeriods || 0);

  const onSubmit = async (data: FormData) => {
    toast.promise(
      recordPayment({
        configId: config.id,
        accountId: config.accountId,
        periodsCount: data.periodsCount,
        paymentDate: data.paymentDate,
        paymentMode: data.paymentMode,
        reference: data.reference || undefined,
        note: data.note || undefined,
      }),
      {
        success: (response) => {
          reset();
          onSuccess?.();
          return `Advance payment recorded for ${response.totalEntriesCreated} ${frequencyLabel}(s)`;
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to record advance payment',
        loading: 'Recording advance payment...',
      }
    );
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Advance Payment Info */}
        <View className="mb-4 rounded-xl bg-purple-50 p-4">
          <Text className="text-sm text-gray-600">Interest Rate</Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatAmount(interestRate, 'currency', 0)} / {frequencyLabel}
          </Text>
          {watchedPeriods > 0 && (
            <View className="mt-2 border-t border-purple-200 pt-2">
              <Text className="text-sm text-gray-600">
                Pre-paying {watchedPeriods} {frequencyLabel}
                {watchedPeriods !== 1 ? 's' : ''}
              </Text>
              <Text className="text-lg font-semibold text-purple-600">
                Total: {formatAmount(totalAmount, 'currency', 0)}
              </Text>
            </View>
          )}
        </View>

        {/* Periods Count Field */}
        <Controller
          control={control}
          name="periodsCount"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                Number of {config.frequency === 'DAILY' ? 'Days' : 'Months'} to
                Pre-pay
              </Text>
              <TextInput
                className="h-14 rounded-xl border border-gray-300 bg-white px-4 py-2"
                placeholder="Enter number of periods"
                keyboardType="numeric"
                value={value ? String(value) : ''}
                onChangeText={(text) => onChange(Number(text))}
              />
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

        {/* Summary Box */}
        <View className="mb-4 rounded-xl border border-purple-200 bg-white p-4">
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Periods</Text>
            <Text className="font-medium">{watchedPeriods || 0}</Text>
          </View>
          <View className="mt-2 flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Rate per period</Text>
            <Text className="font-medium">
              {formatAmount(interestRate, 'currency', 0)}
            </Text>
          </View>
          <View className="mt-2 flex flex-row items-center justify-between border-t border-gray-100 pt-2">
            <Text className="font-semibold text-gray-900">Total Amount</Text>
            <View className="flex flex-row items-center">
              <Text className="text-lg font-bold" style={{ color }}>
                {formatAmount(totalAmount, 'currency', 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <Button
          label={isPending ? 'Recording...' : 'Record Advance Payment'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="mt-4"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default AdvancePaymentForm;
