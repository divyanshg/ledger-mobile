/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { type InterestConfiguration, useUpdateInterest } from '@/api/interest';
import { Button, Text } from '@/components/ui';
import BottomSheetKeyboardAwareScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';
import { formatAmount } from '@/lib';

const formSchema = z.object({
  newInterestAmount: z
    .number()
    .min(0.01, 'Interest amount must be greater than 0'),
});

type FormData = z.infer<typeof formSchema>;

interface UpdateInterestAmountFormProps {
  config: InterestConfiguration;
  onSuccess?: () => void;
  color?: string;
}

export function UpdateInterestAmountForm({
  config,
  onSuccess,
  color = '#193cb8',
}: UpdateInterestAmountFormProps) {
  const { mutateAsync: updateInterest, isPending } = useUpdateInterest();

  const currentInterestAmount = config.interestRate;

  const { control, handleSubmit, reset, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      newInterestAmount: currentInterestAmount,
    },
  });

  const watchedAmount = watch('newInterestAmount');

  const onSubmit = async (data: FormData) => {
    if (data.newInterestAmount === currentInterestAmount) {
      toast.info('Interest amount is the same as current amount');
      return;
    }

    toast.promise(
      updateInterest({
        id: config.id,
        data: {
          interestRate: data.newInterestAmount,
        },
      }),
      {
        success: () => {
          reset({ newInterestAmount: data.newInterestAmount });
          onSuccess?.();
          return `Interest amount updated: ${formatAmount(currentInterestAmount, 'currency', 0)} → ${formatAmount(data.newInterestAmount, 'currency', 0)}. This will apply to new entries only.`;
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to update interest amount',
        loading: 'Updating interest amount...',
      }
    );
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Current Interest Info */}
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <Text className="text-sm text-gray-600">Current Interest Amount</Text>
          <Text className="text-lg font-bold text-gray-900">
            {formatAmount(currentInterestAmount, 'currency', 0)} per{' '}
            {config.frequency === 'MONTHLY' ? 'month' : 'day'}
          </Text>
          {watchedAmount &&
            watchedAmount > 0 &&
            watchedAmount !== currentInterestAmount && (
              <View className="mt-2 border-t border-blue-200 pt-2">
                <Text className="text-sm text-gray-600">
                  New Interest Amount
                </Text>
                <Text className="text-lg font-semibold text-blue-600">
                  {formatAmount(watchedAmount, 'currency', 0)} per{' '}
                  {config.frequency === 'MONTHLY' ? 'month' : 'day'}
                </Text>
              </View>
            )}
        </View>

        {/* Warning Message */}
        <View className="mb-4 rounded-xl bg-amber-50 p-4">
          <Text className="text-sm font-medium text-amber-900">
            ⚠️ Important
          </Text>
          <Text className="mt-1 text-sm text-amber-800">
            This change will only apply to new interest entries. Existing
            entries will not be affected.
          </Text>
        </View>

        {/* New Interest Amount Field */}
        <Controller
          control={control}
          name="newInterestAmount"
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                New Interest Amount
              </Text>
              <View
                className="shadow-xs flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                style={{ borderColor: error ? '#ef4444' : color }}
              >
                <IndianRupee color={color} />
                <TextInput
                  className="h-14 flex-1 bg-white py-2"
                  placeholder="Enter new interest amount"
                  keyboardType="numeric"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const num = parseFloat(text);
                    onChange(isNaN(num) ? 0 : num);
                  }}
                />
              </View>
              {error && (
                <Text className="mt-1 text-xs text-red-500">
                  {error.message}
                </Text>
              )}
              <Text className="mt-1 text-xs text-gray-500">
                Current: {formatAmount(currentInterestAmount, 'currency', 0)}{' '}
                per {config.frequency === 'MONTHLY' ? 'month' : 'day'}
              </Text>
            </View>
          )}
        />

        {/* Submit Button */}
        <Button
          label={isPending ? 'Updating...' : 'Update Interest Amount'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="mt-4"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default UpdateInterestAmountForm;
