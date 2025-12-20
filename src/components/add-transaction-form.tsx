import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, TextInput, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateTxn } from '@/api/ledger';
import { Button, Select, Text } from '@/components/ui';
import { TransactionTypeEnum } from '@/types';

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
// eslint-disable-next-line max-lines-per-function
function AddTransactionForm({
  txnType,
  color,
  accountId,
}: {
  txnType: TransactionTypeEnum;
  color: string;
  accountId: string;
}) {
  const { mutateAsync: createTransaction, isPending } = useCreateTxn();

  const { control, handleSubmit, watch } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: TransactionTypeEnum[txnType],
      billType: '',
      amount: 0,
      description: '',
      paymentMode: '',
      accountId,
    },
  });

  const amountValue = watch('amount');

  const onSubmit = async (data: any) => {
    toast.promise(createTransaction(data), {
      success: (_) => 'Transaction added',
      error: (err: any) =>
        err.response.data.message ?? 'Failed to add transaction',
      loading: 'Adding transaction...',
    });
  };
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior="padding"
      keyboardVerticalOffset={10}
    >
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="flex-1 p-4 pb-0">
          {/* Amount Field */}
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, value } }) => (
              <View
                className="shadow-xs group flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                style={{ borderColor: color }}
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
            )}
          />
          {amountValue > 0 && (
            <>
              {/* Bill Type Dropdown */}
              <Controller
                control={control}
                name="billType"
                render={({ field: { onChange, value } }) => (
                  <View className="mt-4">
                    <Select
                      label="Bill Type"
                      options={[
                        { label: 'GST', value: 'GST' },
                        { label: 'Non GST', value: 'NON_GST' },
                        { label: 'Final', value: 'FINAL' },
                      ]}
                      value={value}
                      onSelect={(v) => onChange(v)}
                      className="h-14 border border-gray-300 bg-white"
                    />
                  </View>
                )}
              />
              {txnType == TransactionTypeEnum.PAYMENT && (
                // Payment Mode Dropdown
                <Controller
                  control={control}
                  name="paymentMode"
                  render={({ field: { onChange, value } }) => (
                    <View className="mt-4">
                      <Select
                        label="Payment Mode"
                        options={[
                          { label: 'Cash', value: 'CASH' },
                          { label: 'Cheque', value: 'CHEQUE' },
                        ]}
                        value={value}
                        onSelect={(v) => onChange(v)}
                        className="h-14 border border-gray-300 bg-white"
                      />
                    </View>
                  )}
                />
              )}
              {/* Description Text Area */}
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <View>
                    <Text>Description</Text>
                    <TextInput
                      className="mt-4 min-h-14 rounded-xl border border-gray-300 bg-white p-2"
                      placeholder="Enter Description"
                      multiline
                      numberOfLines={4}
                      value={value}
                      onChangeText={onChange}
                    />
                  </View>
                )}
              />
            </>
          )}
          {/* Spacer to push button down */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
      <View className="w-full border-t border-gray-200 bg-white p-4 pb-6">
        <Button
          label="Save"
          className="h-14 rounded-xl"
          style={{ backgroundColor: color }}
          textClassName="font-bold text-xl"
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

export default AddTransactionForm;
