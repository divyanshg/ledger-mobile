/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, CheckCircle } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import {
  type InterestConfiguration,
  type InterestEntry,
  useMarkConfigComplete,
} from '@/api/interest';
import { Button, Text } from '@/components/ui';
import { formatAmount } from '@/lib';
import BottomSheetKeyboardAwareScrollView from '@/components/ui/modal-keyboard-aware-scroll-view';

const formSchema = z.object({
  completionDate: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface CompleteConfigModalProps {
  config: InterestConfiguration;
  entries: InterestEntry[];
  onSuccess?: () => void;
}

export function CompleteConfigModal({
  config,
  entries,
  onSuccess,
}: CompleteConfigModalProps) {
  const { mutateAsync: markComplete, isPending } = useMarkConfigComplete();

  const { control, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      completionDate: new Date().toISOString().split('T')[0],
    },
  });

  // Calculate summary
  const totalInterestDue = entries.reduce((sum, e) => sum + e.amount, 0);
  const totalInterestPaid = entries.reduce(
    (sum, e) => sum + (e.totalPaid ?? 0),
    0
  );
  const totalInterestUnpaid = totalInterestDue - totalInterestPaid;
  const unpaidEntriesCount = entries.filter((e) => {
    const remaining = e.remainingAmount ?? e.amount - (e.totalPaid ?? 0);
    return remaining > 0;
  }).length;

  const onSubmit = async (data: FormData) => {
    toast.promise(
      markComplete({
        configId: config.id,
        accountId: config.accountId,
        completionDate: data.completionDate || undefined,
      }),
      {
        success: (response) => {
          reset();
          onSuccess?.();
          return `Interest marked complete. Total due: ${formatAmount(response.summary.totalInterestDue, 'currency', 0)}`;
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to complete interest',
        loading: 'Completing interest...',
      }
    );
  };

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Warning Banner */}
        <View className="mb-4 flex flex-row items-start rounded-xl bg-amber-50 p-4">
          <AlertTriangle size={24} color="#f59e0b" className="mr-3" />
          <View className="flex-1">
            <Text className="font-semibold text-amber-800">
              Are you sure you want to complete this interest?
            </Text>
            <Text className="mt-1 text-sm text-amber-700">
              This will stop future interest calculations and set the end date.
              This action cannot be undone.
            </Text>
          </View>
        </View>

        {/* Configuration Summary */}
        <View className="mb-4 rounded-xl bg-gray-50 p-4">
          <Text className="mb-3 font-semibold text-gray-900">
            Interest Summary
          </Text>

          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Principal Amount</Text>
            <Text className="font-medium">
              {formatAmount(config.principalAmount, 'currency', 0)}
            </Text>
          </View>

          <View className="mt-2 flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Interest Rate</Text>
            <Text className="font-medium">
              {formatAmount(config.interestRate, 'currency', 0)} /{' '}
              {config.frequency.toLowerCase()}
            </Text>
          </View>

          <View className="mt-2 flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Total Entries</Text>
            <Text className="font-medium">{entries.length}</Text>
          </View>
        </View>

        {/* Payment Summary */}
        <View className="mb-4 rounded-xl border border-gray-200 bg-white p-4">
          <Text className="mb-3 font-semibold text-gray-900">
            Interest Payment Summary
          </Text>

          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Total Interest Due</Text>
            <Text className="font-medium">
              {formatAmount(totalInterestDue, 'currency', 0)}
            </Text>
          </View>

          <View className="mt-2 flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Total Paid</Text>
            <Text className="font-medium text-green-600">
              {formatAmount(totalInterestPaid, 'currency', 0)}
            </Text>
          </View>

          <View className="mt-2 flex flex-row items-center justify-between border-t border-gray-100 pt-2">
            <Text className="font-semibold text-gray-900">Outstanding</Text>
            <Text
              className={`text-lg font-bold ${
                totalInterestUnpaid > 0 ? 'text-red-600' : 'text-green-600'
              }`}
            >
              {formatAmount(totalInterestUnpaid, 'currency', 0)}
            </Text>
          </View>

          {unpaidEntriesCount > 0 && (
            <View className="mt-3 rounded-lg bg-red-50 p-2">
              <Text className="text-center text-sm text-red-700">
                {unpaidEntriesCount} unpaid{' '}
                {unpaidEntriesCount === 1 ? 'entry' : 'entries'} remaining
              </Text>
            </View>
          )}
        </View>

        {/* Completion Date */}
        <Controller
          control={control}
          name="completionDate"
          render={({ field: { onChange, value } }) => (
            <View className="mb-4">
              <Text className="mb-2 text-sm font-medium">
                Completion Date (Optional)
              </Text>
              <TextInput
                className="h-14 rounded-xl border border-gray-300 bg-white px-4 py-2"
                placeholder="YYYY-MM-DD (defaults to today)"
                value={value}
                onChangeText={onChange}
              />
              <Text className="mt-1 text-xs text-gray-500">
                Interest will be calculated up to this date. Leave empty for
                today.
              </Text>
            </View>
          )}
        />

        {/* What Happens Section */}
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <Text className="mb-2 font-semibold text-blue-800">
            What happens when you complete:
          </Text>
          <View className="flex flex-row items-start">
            <CheckCircle size={16} color="#2563eb" className="mr-2 mt-0.5" />
            <Text className="flex-1 text-sm text-blue-700">
              End date will be set to completion date
            </Text>
          </View>
          <View className="mt-1 flex flex-row items-start">
            <CheckCircle size={16} color="#2563eb" className="mr-2 mt-0.5" />
            <Text className="flex-1 text-sm text-blue-700">
              Interest will be marked as inactive
            </Text>
          </View>
          <View className="mt-1 flex flex-row items-start">
            <CheckCircle size={16} color="#2563eb" className="mr-2 mt-0.5" />
            <Text className="flex-1 text-sm text-blue-700">
              Any remaining interest up to completion date will be calculated
            </Text>
          </View>
          <View className="mt-1 flex flex-row items-start">
            <CheckCircle size={16} color="#2563eb" className="mr-2 mt-0.5" />
            <Text className="flex-1 text-sm text-blue-700">
              No new interest will be generated after this
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <Button
          label={isPending ? 'Completing...' : 'Mark as Complete'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="mt-4 bg-amber-600"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default CompleteConfigModal;
