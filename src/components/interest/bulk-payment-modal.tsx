/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Check } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import {
  type InterestEntry,
  type InterestPaymentMode,
  useRecordBulkInterestPayment,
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
  paymentDate: z.string().min(1, 'Payment date is required'),
  paymentMode: z.enum(['CASH', 'CHEQUE', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  reference: z.string().optional(),
  note: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface BulkPaymentModalProps {
  entries: InterestEntry[];
  accountId: string;
  configId: string;
  onSuccess?: () => void;
  color?: string;
}

export function BulkPaymentModal({
  entries,
  accountId,
  configId,
  onSuccess,
  color = '#193cb8',
}: BulkPaymentModalProps) {
  const { mutateAsync: recordBulkPayment, isPending } =
    useRecordBulkInterestPayment();

  const [selectedEntries, setSelectedEntries] = useState<Set<string>>(
    new Set()
  );

  // Filter to only unpaid or partially paid entries
  const unpaidEntries = useMemo(
    () =>
      entries.filter((e) => {
        const remaining = e.remainingAmount ?? e.amount - (e.totalPaid ?? 0);
        return remaining > 0;
      }),
    [entries]
  );

  const { control, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'CASH',
      reference: '',
      note: '',
    },
  });

  const toggleEntry = (entryId: string) => {
    const newSelected = new Set(selectedEntries);
    if (newSelected.has(entryId)) {
      newSelected.delete(entryId);
    } else {
      newSelected.add(entryId);
    }
    setSelectedEntries(newSelected);
  };

  const selectAll = () => {
    if (selectedEntries.size === unpaidEntries.length) {
      setSelectedEntries(new Set());
    } else {
      setSelectedEntries(new Set(unpaidEntries.map((e) => e.id)));
    }
  };

  const selectedTotal = useMemo(() => {
    return unpaidEntries
      .filter((e) => selectedEntries.has(e.id))
      .reduce((sum, e) => {
        const remaining = e.remainingAmount ?? e.amount - (e.totalPaid ?? 0);
        return sum + remaining;
      }, 0);
  }, [unpaidEntries, selectedEntries]);

  const onSubmit = async (data: FormData) => {
    if (selectedEntries.size === 0) {
      toast.error('Please select at least one entry');
      return;
    }

    const payments = unpaidEntries
      .filter((e) => selectedEntries.has(e.id))
      .map((e) => ({
        entryId: e.id,
        amount: e.remainingAmount ?? e.amount - (e.totalPaid ?? 0),
      }));

    toast.promise(
      recordBulkPayment({
        payments,
        accountId,
        configId,
        paymentDate: data.paymentDate,
        paymentMode: data.paymentMode,
        reference: data.reference || undefined,
        note: data.note || undefined,
      }),
      {
        success: (response) => {
          reset();
          setSelectedEntries(new Set());
          onSuccess?.();
          return `Recorded ${response.totalPayments} payments totaling ${formatAmount(response.totalAmount, 'currency', 0)}`;
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to record bulk payment',
        loading: 'Recording payments...',
      }
    );
  };

  if (unpaidEntries.length === 0) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="text-center text-gray-500">
          All interest entries are fully paid!
        </Text>
      </View>
    );
  }

  return (
    <BottomSheetKeyboardAwareScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 100 }}
    >
      <View className="p-4">
        {/* Selection Summary */}
        <View className="mb-4 rounded-xl bg-blue-50 p-4">
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Selected Entries</Text>
            <Text className="font-bold text-blue-600">
              {selectedEntries.size} / {unpaidEntries.length}
            </Text>
          </View>
          <View className="mt-2 flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Total Amount</Text>
            <Text className="text-lg font-bold text-blue-600">
              {formatAmount(selectedTotal, 'currency', 0)}
            </Text>
          </View>
        </View>

        {/* Select All Button */}
        <Pressable
          onPress={selectAll}
          className="mb-4 flex flex-row items-center justify-center rounded-xl border border-gray-300 bg-white py-3"
        >
          <Text className="font-medium text-gray-700">
            {selectedEntries.size === unpaidEntries.length
              ? 'Deselect All'
              : 'Select All'}
          </Text>
        </Pressable>

        {/* Entry List */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium">
            Select Entries to Pay
          </Text>
          {unpaidEntries.map((entry) => {
            const isSelected = selectedEntries.has(entry.id);
            const remaining =
              entry.remainingAmount ?? entry.amount - (entry.totalPaid ?? 0);

            return (
              <Pressable
                key={entry.id}
                onPress={() => toggleEntry(entry.id)}
                className={`mb-2 flex flex-row items-center rounded-xl border p-3 ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <View
                  className={`mr-3 size-6 items-center justify-center rounded-md border ${
                    isSelected
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300 bg-white'
                  }`}
                >
                  {isSelected && <Check size={16} color="white" />}
                </View>
                <View className="flex-1">
                  <Text className="text-sm text-gray-600">
                    {format(new Date(entry.periodStart), 'dd MMM')} -{' '}
                    {format(new Date(entry.periodEnd), 'dd MMM yyyy')}
                  </Text>
                  <View className="flex flex-row items-center justify-between">
                    <Text className="font-semibold text-gray-900">
                      {formatAmount(remaining, 'currency', 0)}
                    </Text>
                    {(entry.totalPaid ?? 0) > 0 && (
                      <Text className="text-xs text-green-600">
                        Partial:{' '}
                        {formatAmount(entry.totalPaid ?? 0, 'currency', 0)} paid
                      </Text>
                    )}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Payment Details */}
        <View className="mb-4 border-t border-gray-200 pt-4">
          <Text className="mb-3 text-base font-semibold">Payment Details</Text>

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
                <Text className="mb-2 text-sm font-medium">
                  Note (Optional)
                </Text>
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
        </View>

        {/* Summary Box */}
        <View className="mb-4 rounded-xl border border-blue-200 bg-white p-4">
          <View className="flex flex-row items-center justify-between">
            <Text className="text-sm text-gray-600">Selected Entries</Text>
            <Text className="font-medium">{selectedEntries.size}</Text>
          </View>
          <View className="mt-2 flex flex-row items-center justify-between border-t border-gray-100 pt-2">
            <Text className="font-semibold text-gray-900">Total Payment</Text>
            <View className="flex flex-row items-center">
              <Text className="text-lg font-bold" style={{ color }}>
                {formatAmount(selectedTotal, 'currency', 0)}
              </Text>
            </View>
          </View>
        </View>

        {/* Submit Button */}
        <Button
          label={
            isPending
              ? 'Recording...'
              : `Pay ${selectedEntries.size} Entries (${formatAmount(selectedTotal, 'currency', 0)})`
          }
          onPress={handleSubmit(onSubmit)}
          disabled={isPending || selectedEntries.size === 0}
          className="mt-4"
        />
      </View>
    </BottomSheetKeyboardAwareScrollView>
  );
}

export default BulkPaymentModal;
