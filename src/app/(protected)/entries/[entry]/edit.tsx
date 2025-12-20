/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams } from 'expo-router';
import { IndianRupee } from 'lucide-react-native';
import React, { useEffect, useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, TextInput } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { type LedgerEntry } from '@/api/ledger';
import { useEditEntry } from '@/api/ledger/use-edit-entry';
import { BaseView, Button, Select, Text, View } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const formSchema = z
  .object({
    type: z.string(),
    billType: z.string(),
    amount: z.number().min(0.01, 'Amount must be greater than 0'),
    description: z.string().min(1, 'Description is required'),
    accountId: z.string().min(1, 'Account id is required'),
    paymentMode: z.string().optional().nullable(),
  })
  .refine(
    (data) => {
      if (data.type === 'PAYMENT') {
        return data.paymentMode != null && data.paymentMode !== '';
      }
      return true;
    },
    {
      message: 'Payment mode is required for payment transactions',
      path: ['paymentMode'],
    }
  );

export default function EditEntry() {
  const params = useLocalSearchParams<{ entry: string }>();
  const entry = useMemo(
    () => JSON.parse(params.entry) as unknown as LedgerEntry,
    [params]
  );
  const { mutateAsync: editTransaction, isPending } = useEditEntry();

  const { control, handleSubmit, setValue } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: entry.type,
      billType: entry.billType,
      amount: entry.type === 'PAYMENT' ? entry.credit : entry.debit,
      description: entry.description,
      paymentMode: (entry as any).paymentMode,
      accountId: entry.accountId,
    },
  });

  useEffect(() => {
    if (!entry) return;
    setValue('type', entry.type as never);
    setValue('billType', entry.billType as never);
    setValue('amount', entry.type === 'PAYMENT' ? entry.credit : entry.debit);
    setValue('description', entry.description as never);
    setValue('paymentMode', (entry as any).paymentMode as never);
    setValue('accountId', entry.accountId as never);
  }, [entry, setValue]);

  const onSubmit = async (data: any) => {
    toast.promise(
      editTransaction({
        id: entry.id,
        ...data,
      }),
      {
        success: (_) => 'Transaction saved',
        error: (err: any) =>
          err.response.data.message ?? 'Failed to save transaction',
        loading: 'Saving transaction...',
      }
    );
  };

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Edit Entry" />
      </View>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <ScrollView
          className="flex-1"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
        >
          <View className="flex-1 gap-y-4 p-4">
            {/* Amount Field */}
            <View>
              <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Amount *
              </Text>
              <Controller
                control={control}
                name="amount"
                render={({ field: { onChange, value } }) => (
                  <View className="flex-row items-center gap-x-2 rounded-2xl border border-slate-200 bg-white px-4">
                    <IndianRupee size={20} color="#3b82f6" />
                    <TextInput
                      className="h-14 flex-1 text-base"
                      placeholder="Enter amount"
                      placeholderTextColor="#94a3b8"
                      keyboardType="numeric"
                      value={value ? String(value) : ''}
                      onChangeText={(text) => onChange(Number(text))}
                    />
                  </View>
                )}
              />
            </View>

            {/* Bill Type Dropdown */}
            <View>
              <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Bill Type *
              </Text>
              <Controller
                control={control}
                name="billType"
                render={({ field: { onChange, value } }) => (
                  <Select
                    options={[
                      { label: 'GST', value: 'GST' },
                      { label: 'Non GST', value: 'NON_GST' },
                      { label: 'Final', value: 'FINAL' },
                    ]}
                    value={value}
                    onSelect={(v) => onChange(v)}
                    className="h-14 rounded-2xl border border-slate-200 bg-white"
                  />
                )}
              />
            </View>

            {entry.type === 'PAYMENT' && (
              <View>
                <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Payment Mode *
                </Text>
                <Controller
                  control={control}
                  name="paymentMode"
                  render={({ field: { onChange, value } }) => (
                    <Select
                      options={[
                        { label: 'Cash', value: 'CASH' },
                        { label: 'Cheque', value: 'CHEQUE' },
                      ]}
                      value={value}
                      onSelect={(v) => onChange(v)}
                      className="h-14 rounded-2xl border border-slate-200 bg-white"
                    />
                  )}
                />
              </View>
            )}

            {/* Description Text Area */}
            <View>
              <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Description *
              </Text>
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <TextInput
                    className="min-h-24 rounded-2xl border border-slate-200 bg-white p-4 text-base"
                    placeholder="Enter description"
                    placeholderTextColor="#94a3b8"
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    value={value ?? ''}
                    onChangeText={onChange}
                  />
                )}
              />
            </View>

            {/* Spacer */}
            <View style={{ height: 100 }} />
          </View>
        </ScrollView>

        {/* Save Button */}
        <View className="border-t border-slate-200 bg-white p-4 pb-10">
          <Button
            label="Save Changes"
            className="h-14 rounded-2xl bg-brand-blue shadow-lg shadow-blue-900/20"
            textClassName="font-bold text-lg text-white"
            onPress={handleSubmit(onSubmit)}
            disabled={isPending}
            loading={isPending}
          />
        </View>
      </KeyboardAvoidingView>
    </BaseView>
  );
}
