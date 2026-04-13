/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams } from 'expo-router';
import { AlertCircle, IndianRupee, X } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, TouchableOpacity } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { type LedgerEntry } from '@/api/ledger';
import { useEditEntry } from '@/api/ledger/use-edit-entry';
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
import Premium from '@/components/premium';
import {
  BaseView,
  Button,
  Checkbox,
  Select,
  Text,
  View,
} from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

const formSchema = z
  .object({
    type: z.string(),
    billType: z.string().optional(),
    moveToFinal: z.boolean().optional(),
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

  // Attachment management
  const {
    attachments,
    existingAttachments,
    removedAttachmentIds,
    isUploading,
    hasErrors,
    pickImage,
    pickDocument,
    removeAttachment,
    removeExistingAttachment,
    retryUpload,
    getUploadedAttachments,
    getTotalCount,
  } = useAttachments({
    accountId: entry.accountId,
    existingAttachments: entry.attachments ?? [],
  });

  // Attachment viewer state
  const [viewingAttachment, setViewingAttachment] = useState<
    LocalAttachment | Attachment | null
  >(null);

  // Error state for displaying validation errors
  const [errors, setErrors] = useState<string[]>([]);

  const [selectedDate, setSelectedDate] = useState(
    entry.transactionDate
      ? new Date(entry.transactionDate)
      : new Date(entry.createdAt)
  );
  const [showDatePicker, setShowDatePicker] = useState(false);

  const { control, handleSubmit, watch } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: entry.type,
      billType: entry.billType,
      moveToFinal: false,
      amount: entry.type === 'PAYMENT' ? entry.credit : entry.debit,
      description: entry.description,
      paymentMode: (entry as any).paymentMode,
      accountId: entry.accountId,
    },
  });

  const billType = watch('billType');

  const onSubmit = async (data: any) => {
    // Clear previous errors
    setErrors([]);

    // Check if there are uploads still in progress
    if (isUploading) {
      toast.error('Please wait for file uploads to complete');
      return;
    }

    // Check for upload errors
    if (hasErrors) {
      toast.error('Some files failed to upload. Please retry or remove them.');
      return;
    }

    // Get uploaded attachments
    const uploadedAttachments = getUploadedAttachments();

    try {
      await editTransaction({
        id: entry.id,
        ...data,
        transactionDate: selectedDate.toISOString(),
        attachments:
          uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
        removeAttachmentIds:
          removedAttachmentIds.length > 0 ? removedAttachmentIds : undefined,
      });
      toast.success('Transaction saved');
    } catch (err: any) {
      const errorData = err.response?.data;

      // Handle validation errors from class-validator (array of messages)
      if (errorData?.message && Array.isArray(errorData.message)) {
        setErrors(errorData.message);
        toast.error('Please fix the validation errors');
        return;
      }

      // Handle single message string
      if (typeof errorData?.message === 'string') {
        setErrors([errorData.message]);
        toast.error('An error occurred');
        return;
      }

      // Fallback to generic error
      const fallbackMessage = errorData ?? 'Failed to save transaction';
      setErrors([fallbackMessage]);
      toast.error(fallbackMessage);
    }
  };

  return (
    <BaseView className="px-0">
      <View className="px-4">
        <ScreenHeader title="Edit Entry" />
      </View>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 gap-y-4 p-4">
          {/* Error Display */}
          {errors.length > 0 && (
            <View className="rounded-2xl border border-red-200 bg-red-50 p-4">
              <View className="mb-2 flex-row items-center justify-between">
                <View className="flex-row items-center gap-x-2">
                  <AlertCircle size={20} color="#dc2626" />
                  <Text className="text-base font-bold text-red-600">
                    {errors.length === 1 ? 'Error' : 'Validation Errors'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setErrors([])}
                  className="size-8 items-center justify-center rounded-full bg-red-100"
                >
                  <X size={16} color="#dc2626" />
                </TouchableOpacity>
              </View>
              <View className="gap-y-1">
                {errors.map((error, index) => (
                  <Text key={index} className="text-sm leading-5 text-red-700">
                    • {error}
                  </Text>
                ))}
              </View>
            </View>
          )}

          {/* Entry Type */}
          <View>
            <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Type
            </Text>
            <View className="h-14 items-start justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4">
              <Text className="text-base font-semibold text-slate-700">
                {entry.type === 'PAYMENT'
                  ? 'Debit (लेना/नाम)'
                  : 'Credit (देना/जमा)'}
              </Text>
            </View>
          </View>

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

          <Premium>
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

            {billType !== 'FINAL' && (
              <Controller
                control={control}
                name="moveToFinal"
                render={({ field: { onChange, value } }) => (
                  <View className="flex flex-row items-center justify-between">
                    <Checkbox
                      checked={value}
                      onChange={(v) => onChange(v)}
                      className="h-14"
                      accessibilityLabel="Move to final?"
                    />
                    <Text className="ml-2 flex-1">Move to final?</Text>
                  </View>
                )}
              />
            )}
            <>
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
                        { label: 'E-Fund Transfer', value: 'E_TRANSFER' },
                      ]}
                      value={value}
                      onSelect={(v) => onChange(v)}
                      className="h-14 rounded-2xl border border-slate-200 bg-white"
                    />
                  )}
                />
              </View>
            </>
          </Premium>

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

          {/* Transaction Date */}
          <View>
            <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Transaction Date
            </Text>
            <TouchableOpacity
              className="h-14 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white px-4"
              onPress={() => setShowDatePicker(true)}
            >
              <Text className="text-base text-slate-700">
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
          <View>
            <Text className="mb-2 ml-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Bill Attachments
            </Text>

            {/* Attachment List */}
            <AttachmentList
              localAttachments={attachments}
              existingAttachments={existingAttachments}
              onRemoveLocal={removeAttachment}
              onRemoveExisting={removeExistingAttachment}
              onRetry={retryUpload}
              onPress={setViewingAttachment}
              maxFiles={FILE_CONSTRAINTS.MAX_FILES_PER_TRANSACTION}
            />

            {/* Add Attachment Button */}
            <AttachmentPicker
              onPickImage={pickImage}
              onPickDocument={pickDocument}
              disabled={isPending}
              remainingSlots={
                FILE_CONSTRAINTS.MAX_FILES_PER_TRANSACTION - getTotalCount()
              }
            />
          </View>
        </View>

        {/* Save Button */}
        <View className="p-4 pb-10">
          <Button
            label={isUploading ? 'Uploading files...' : 'Save Changes'}
            className="h-14 rounded-2xl bg-brand-blue shadow-lg shadow-blue-900/20"
            textClassName="font-bold text-lg text-white"
            onPress={handleSubmit(onSubmit)}
            disabled={isPending || isUploading}
            loading={isPending}
          />
        </View>

        {/* Attachment Viewer Modal */}
        <AttachmentViewer
          attachment={viewingAttachment}
          visible={viewingAttachment !== null}
          onClose={() => setViewingAttachment(null)}
        />
      </KeyboardAwareScrollView>
    </BaseView>
  );
}
