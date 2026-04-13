/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { IndianRupee } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useGetAccountById } from '@/api/accounts';
import { useCreateTxn } from '@/api/ledger';
import {
  type Attachment,
  FILE_CONSTRAINTS,
  type LocalAttachment,
} from '@/api/upload';
import {
  AttachmentList,
  AttachmentPicker,
  AttachmentViewer,
  useAttachments,
} from '@/components/attachments';
import { Button, Checkbox, Select, Text } from '@/components/ui';
import { useSendTransactionSMS } from '@/lib/hooks';
import { extractPhoneFromAuthIds } from '@/lib/utils';
import { TransactionTypeEnum } from '@/types';

import Premium from './premium';

const formSchema = z.object({
  type: z.string(),
  billType: z.string().optional(),
  moveToFinal: z.boolean().optional(),
  // Allow string during input, transform to number for submission
  amount: z
    .union([z.string(), z.number()])
    .transform((val) => Number(val))
    .refine((val) => !isNaN(val) && val > 0, {
      message: 'Amount must be greater than 0',
    }),
  description: z.string().min(1, 'Description is required'),
  accountId: z.string().min(1, 'Account id is required'),
  paymentMode: z.string().min(1, 'Payment mode is required'),
});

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
  const {
    isSMSAvailable,
    sendTransactionSMS,
    isLoading: isSMSLoading,
  } = useSendTransactionSMS();

  const { data: accountData } = useGetAccountById({
    variables: { id: accountId },
  });

  const phoneNumber = useMemo(() => {
    return extractPhoneFromAuthIds(accountData?.data?.user?.authIds);
  }, [accountData?.data?.user?.authIds]);

  const canSendSMS = isSMSAvailable && !isSMSLoading && phoneNumber !== null;
  const [sendSMSEnabled, setSendSMSEnabled] = useState(false);

  const {
    attachments,
    isUploading,
    hasErrors,
    pickImage,
    pickDocument,
    removeAttachment,
    retryUpload,
    getUploadedAttachments,
    getTotalCount,
  } = useAttachments({ accountId });

  const [viewingAttachment, setViewingAttachment] = useState<
    LocalAttachment | Attachment | null
  >(null);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { control, handleSubmit, watch, formState } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: TransactionTypeEnum[txnType],
      billType: 'FINAL',
      moveToFinal: false,
      amount: '', // Default to empty string so placeholder shows cleanly
      description: '',
      paymentMode: 'CASH',
      accountId,
    },
  });

  const { errors } = formState;

  const amountValue = watch('amount');
  const billType = watch('billType');

  // Safely parse for UI rendering logic
  const parsedAmount = Number(amountValue);

  const onSubmit = async (data: any) => {
    if (isUploading) {
      toast.error('Please wait for file uploads to complete');
      return;
    }
    if (hasErrors) {
      toast.error('Some files failed to upload. Please retry or remove them.');
      return;
    }

    const uploadedAttachments = getUploadedAttachments();

    toast.promise(
      createTransaction({
        ...data,
        transactionDate: selectedDate.toISOString(),
        attachments:
          uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
      }).then(async (result) => {
        if (sendSMSEnabled && phoneNumber) {
          await sendTransactionSMS(phoneNumber, {
            type: data.type as 'PURCHASE' | 'PAYMENT',
            amount: data.amount,
            description: data.description,
          });
        }
        return result;
      }),
      {
        success: (_) => 'Transaction added',
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to add transaction',
        loading: 'Adding transaction...',
      }
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#ffffff' }}
      // Force Android to calculate the height changes explicitly
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
    >
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 pb-0">
          {/* KHATABOOK STYLE AMOUNT FIELD */}
          <Controller
            control={control}
            name="amount"
            render={({ field: { onChange, value } }) => (
              <View className="mb-4 flex flex-col items-center justify-center bg-gray-50 px-4 py-10">
                <View className="flex flex-row items-center justify-center">
                  <IndianRupee
                    color={errors.amount ? '#DC2626' : color}
                    strokeWidth={2.5}
                    className="text-6xl"
                  />
                  <TextInput
                    className={`ios:pt-3 android:py-0 ml-2 h-20 text-6xl font-bold tracking-tight ${errors.amount ? 'text-red-600' : ''
                      }`}
                    style={{
                      color: errors.amount ? '#DC2626' : color,
                      minWidth: 100,
                    }}
                    placeholder="0"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="decimal-pad"
                    autoFocus={true}
                    value={
                      value !== undefined && value !== null ? String(value) : ''
                    }
                    onChangeText={(text) => {
                      // Allow digits and exactly one decimal point
                      const formatted = text
                        .replace(/[^0-9.]/g, '')
                        .replace(/(\..*?)\..*/g, '$1');
                      onChange(formatted);
                    }}
                  />
                </View>
                {errors.amount && (
                  <Text className="mt-2 text-sm font-medium text-red-600">
                    {errors.amount.message}
                  </Text>
                )}
              </View>
            )}
          />

          {parsedAmount > 0 && (
            <View className="px-5">
              {/* Description Field */}
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, value } }) => (
                  <View className="mb-4">
                    <Text className="mb-2 text-sm font-medium text-gray-700">
                      Details (Item Name, Bill No)
                    </Text>
                    <TextInput
                      className={`min-h-[56px] rounded-xl px-4 py-3 text-base ${errors.description
                          ? 'border-2 border-red-600 bg-red-50'
                          : 'bg-gray-50'
                        }`}
                      placeholder="Enter Details"
                      placeholderTextColor="#9CA3AF"
                      multiline
                      value={value}
                      onChangeText={onChange}
                    />
                    {errors.description && (
                      <Text className="mt-1 text-sm font-medium text-red-600">
                        {errors.description.message}
                      </Text>
                    )}
                  </View>
                )}
              />

              <Premium>
                <Controller
                  control={control}
                  name="billType"
                  render={({ field: { onChange, value } }) => (
                    <View className="mb-4">
                      <Select
                        label="Bill Type"
                        options={[
                          { label: 'GST', value: 'GST' },
                          { label: 'Non GST', value: 'NON_GST' },
                          { label: 'Final', value: 'FINAL' },
                        ]}
                        value={value}
                        onSelect={(v) => onChange(v)}
                        className="h-14 rounded-xl border-0 bg-gray-50"
                        error={errors.billType?.message}
                      />
                    </View>
                  )}
                />

                {billType !== 'FINAL' && (
                  <Controller
                    control={control}
                    name="moveToFinal"
                    render={({ field: { onChange, value } }) => (
                      <View className="mb-4 flex flex-row items-center justify-between rounded-xl bg-gray-50 p-4">
                        <Text className="text-base text-gray-800">
                          Move to final?
                        </Text>
                        <Checkbox
                          checked={value}
                          onChange={(v) => onChange(v)}
                          accessibilityLabel="Move to final?"
                        />
                      </View>
                    )}
                  />
                )}

                <Controller
                  control={control}
                  name="paymentMode"
                  render={({ field: { onChange, value } }) => (
                    <View className="mb-4">
                      <Select
                        label="Payment Mode"
                        options={[
                          { label: 'Cash', value: 'CASH' },
                          { label: 'Cheque', value: 'CHEQUE' },
                          { label: 'E-Fund Transfer', value: 'E_TRANSFER' },
                        ]}
                        value={value}
                        onSelect={(v) => onChange(v)}
                        className="h-14 rounded-xl border-0 bg-gray-50"
                        error={errors.paymentMode?.message}
                      />
                    </View>
                  )}
                />
              </Premium>

              {/* Transaction Date */}
              <View className="mb-4 rounded-xl bg-gray-50">
                <TouchableOpacity
                  className="h-14 flex-row items-center justify-between px-4"
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text className="text-sm font-medium text-gray-700">
                    Transaction Date
                  </Text>
                  <Text className="text-sm font-medium text-gray-900">
                    {selectedDate.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={selectedDate}
                    mode="date"
                    onChange={(_, date) => {
                      setShowDatePicker(false);
                      if (date) setSelectedDate(date);
                    }}
                  />
                )}
              </View>

              {/* Attachments Section */}
              <View className="mb-6 mt-2">
                <Text className="mb-3 text-sm font-medium text-gray-700">
                  Attach Bills / Receipts
                </Text>
                <AttachmentList
                  localAttachments={attachments}
                  onRemoveLocal={removeAttachment}
                  onRetry={retryUpload}
                  onPress={setViewingAttachment}
                  maxFiles={FILE_CONSTRAINTS.MAX_FILES_PER_TRANSACTION}
                />
                <AttachmentPicker
                  onPickImage={pickImage}
                  onPickDocument={pickDocument}
                  disabled={isPending}
                  remainingSlots={
                    FILE_CONSTRAINTS.MAX_FILES_PER_TRANSACTION - getTotalCount()
                  }
                />
              </View>

              {/* SMS Notification Toggle */}
              {canSendSMS && (
                <View className="mb-6 rounded-xl border border-gray-100 bg-gray-50 p-4">
                  <View className="flex flex-row items-center justify-between">
                    <Text className="text-base text-gray-800">
                      Send free SMS to customer
                    </Text>
                    <Checkbox
                      checked={sendSMSEnabled}
                      onChange={setSendSMSEnabled}
                      accessibilityLabel="Send SMS notification"
                    />
                  </View>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Fixed Bottom Save Button */}
      {parsedAmount > 0 && (
        <View className="w-full border-t border-gray-100 bg-white p-4 pb-8 shadow-md">
          <Button
            label={isUploading ? 'Uploading files...' : 'Save'}
            className="h-14 rounded-xl"
            style={{ backgroundColor: color }}
            textClassName="font-bold text-xl text-white"
            onPress={handleSubmit(onSubmit)}
            disabled={isPending || isUploading}
            loading={isPending}
          />
        </View>
      )}

      {/* Attachment Viewer Modal */}
      <AttachmentViewer
        attachment={viewingAttachment}
        visible={viewingAttachment !== null}
        onClose={() => setViewingAttachment(null)}
      />
    </KeyboardAvoidingView>
  );
}

export default AddTransactionForm;
