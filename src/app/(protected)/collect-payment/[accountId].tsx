import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useRecordCollection } from '@/api/collections';
import { BaseView, Button, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { formatSignedAmount, signedAmountColor } from '@/lib/utils';

const collectPaymentSchema = z.object({
  amount: z.number().min(0.01, 'Amount must be greater than 0'),
  remarks: z.string().optional(),
});

type CollectPaymentForm = z.infer<typeof collectPaymentSchema>;

export default function CollectPaymentScreen() {
  const router = useRouter();
  const { accountId, userName, outstanding, type } = useLocalSearchParams<{
    accountId: string;
    userName: string;
    outstanding: string;
    type?: 'PAYMENT' | 'PURCHASE';
  }>();
  // PAYMENT = लेना (agent collects), PURCHASE = देना (agent gives)
  const isGive = type === 'PURCHASE';
  const { mutateAsync: recordCollection, isPending } = useRecordCollection();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CollectPaymentForm>({
    resolver: zodResolver(collectPaymentSchema),
    defaultValues: { amount: 0, remarks: '' },
  });

  const outstandingAmount = parseFloat(outstanding ?? '0');

  const onSubmit = async (data: CollectPaymentForm) => {
    try {
      await recordCollection({
        accountId,
        type: isGive ? 'PURCHASE' : 'PAYMENT',
        amount: data.amount,
        remarks: data.remarks?.trim() || undefined,
      });
      toast.success(
        `${isGive ? 'Payment' : 'Collection'} recorded, pending owner approval`
      );
      router.back();
    } catch (err: any) {
      const message =
        err?.response?.data?.message ?? 'Failed to record collection';
      toast.error(message);
    }
  };

  return (
    <BaseView>
      <ScreenHeader
        title={isGive ? 'Give Payment (देना)' : 'Collect Payment (लेना)'}
      />
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 16 }}
      >
        <View
          className={`mb-6 rounded-xl p-4 ${isGive ? 'bg-red-50' : 'bg-emerald-50'}`}
        >
          <Text className="text-sm text-gray-600">
            {isGive ? 'Giving to' : 'Collecting from'}
          </Text>
          <Text className="text-lg font-bold text-gray-900">{userName}</Text>
          <Text className="mt-2 text-sm text-gray-600">
            Outstanding:{' '}
            <Text
              className={`text-sm font-semibold ${signedAmountColor(outstandingAmount)}`}
            >
              {formatSignedAmount(outstandingAmount)}
            </Text>
          </Text>
        </View>

        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                {isGive ? 'Amount Given *' : 'Amount Collected *'}
              </Text>
              <View
                className="flex-row items-center gap-x-2 rounded-xl border bg-white px-4"
                style={{
                  borderColor: errors.amount ? '#ef4444' : '#e5e7eb',
                }}
              >
                <IndianRupee size={18} color="#6B7280" />
                <TextInput
                  className="h-14 flex-1 bg-white py-2 text-base"
                  placeholder="0"
                  keyboardType="numeric"
                  value={value ? String(value) : ''}
                  onChangeText={(text) => {
                    const num = parseFloat(text);
                    onChange(isNaN(num) ? 0 : num);
                  }}
                />
              </View>
              {errors.amount ? (
                <Text className="mt-1 text-xs text-red-500">
                  {errors.amount.message}
                </Text>
              ) : null}
            </View>
          )}
        />

        <Controller
          control={control}
          name="remarks"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                Remarks{' '}
                <Text className="text-xs text-gray-400">(optional)</Text>
              </Text>
              <TextInput
                className="min-h-20 rounded-xl border border-gray-200 bg-white p-4 text-base"
                placeholder="Any notes about this collection"
                value={value}
                onChangeText={onChange}
                multiline
              />
            </View>
          )}
        />

        <View className="mt-4">
          <Button
            label={isGive ? 'Record Payment' : 'Record Collection'}
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            className={`h-14 ${isGive ? 'bg-red-700' : 'bg-emerald-600'}`}
          />
        </View>
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
