/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import { IndianRupee } from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { TextInput, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateInterest } from '@/api/interest';
import { Button, Select, Text } from '@/components/ui';

const formSchema = z.object({
  principalAmount: z
    .number()
    .min(0.01, 'Principal amount must be greater than 0'),
  interestRate: z.number().min(0.01, 'Interest rate must be greater than 0'),
  frequency: z.enum(['DAILY', 'MONTHLY']),
  isActive: z.boolean(),
  startDate: z.string().min(1, 'Start date is required'),
  description: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddInterestFormProps {
  accountId: string;
  onSuccess?: () => void;
  color?: string;
}

function AddInterestForm({
  accountId,
  onSuccess,
  color = '#193cb8',
}: AddInterestFormProps) {
  const { mutateAsync: createInterest, isPending } = useCreateInterest();

  const { control, handleSubmit, reset } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      principalAmount: 0,
      interestRate: 0,
      frequency: 'MONTHLY',
      isActive: true,
      startDate: new Date().toISOString().split('T')[0],
      description: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    toast.promise(
      createInterest({
        accountId,
        ...data,
      }),
      {
        success: (_) => {
          reset();
          onSuccess?.();
          return 'Interest Entry created successfully';
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to create Interest Entry',
        loading: 'Creating Interest Entry...',
      }
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View className="mb-4 flex flex-row items-center justify-between border-b border-gray-200 px-4 pb-2 ">
        <Text className="text-xl font-bold text-gray-900">
          Add Interest Entry
        </Text>
      </View>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="p-4">
          {/* Principal Amount Field */}
          <Controller
            control={control}
            name="principalAmount"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium">
                  Principal Amount
                </Text>
                <View
                  className="shadow-xs flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                  style={{ borderColor: error ? '#ef4444' : color }}
                >
                  <IndianRupee color={color} />
                  <TextInput
                    className="h-14 flex-1 bg-white py-2"
                    placeholder="Enter principal amount"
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

          {/* Interest Rate Field */}
          <Controller
            control={control}
            name="interestRate"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium">
                  Interest Amount (per period)
                </Text>
                <View
                  className="shadow-xs flex flex-row items-center justify-start gap-x-2 rounded-xl border bg-white px-4"
                  style={{ borderColor: error ? '#ef4444' : '#d1d5db' }}
                >
                  <IndianRupee color={color} />
                  <TextInput
                    className="h-14 flex-1 bg-white py-2"
                    placeholder="Enter interest amount"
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

          {/* Frequency Dropdown */}
          <Controller
            control={control}
            name="frequency"
            render={({ field: { onChange, value } }) => (
              <View className="mb-4">
                <Select
                  label="Interest Frequency"
                  options={[
                    { label: 'Daily', value: 'DAILY' },
                    { label: 'Monthly', value: 'MONTHLY' },
                  ]}
                  value={value}
                  onSelect={(v) => onChange(v)}
                  className="h-14 border border-gray-300 bg-white"
                />
              </View>
            )}
          />

          {/* Start Date */}
          <Controller
            control={control}
            name="startDate"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium">Start Date</Text>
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
                <Text className="mt-1 text-xs text-gray-500">
                  Format: YYYY-MM-DD (e.g., 2026-02-05)
                </Text>
              </View>
            )}
          />

          {/* Status Toggle */}
          <Controller
            control={control}
            name="isActive"
            render={({ field: { onChange, value } }) => (
              <View className="mb-4">
                <Select
                  label="Status"
                  options={[
                    { label: 'Active', value: true },
                    { label: 'Inactive', value: false },
                  ]}
                  value={value}
                  onSelect={(v) => onChange(v)}
                  className="h-14 border border-gray-300 bg-white"
                />
              </View>
            )}
          />

          {/* Description Text Area */}
          <Controller
            control={control}
            name="description"
            render={({ field: { onChange, value } }) => (
              <View className="mb-4">
                <Text className="mb-2 text-sm font-medium">
                  Description (Optional)
                </Text>
                <TextInput
                  className="min-h-14 rounded-xl border border-gray-300 bg-white p-2"
                  placeholder="Enter description"
                  multiline
                  numberOfLines={4}
                  value={value}
                  onChangeText={onChange}
                />
              </View>
            )}
          />

          {/* Submit Button - Now inside ScrollView */}
          <View className="mt-4 w-full px-0 pb-4">
            <Button
              label="Create"
              className="h-14 w-full rounded-xl"
              style={{ backgroundColor: color }}
              textClassName="font-bold text-sm"
              onPress={handleSubmit(onSubmit)}
              disabled={isPending}
            />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

export default AddInterestForm;
