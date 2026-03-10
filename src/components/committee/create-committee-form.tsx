/* eslint-disable max-lines-per-function */
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { useForm } from 'react-hook-form';
import { View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateCommittee } from '@/api/committee';

import { Button, Text } from '../ui';
import { ControlledInput } from '../ui/input';
import { ControlledSelect } from '../ui/select';

const createCommitteeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  contributionAmount: z.string().min(1, 'Contribution amount is required'),
  totalMembers: z.string().min(1, 'Total members is required'),
  startDate: z.string().min(1, 'Start date is required'),
  frequency: z.enum(['WEEKLY', 'BIWEEKLY', 'MONTHLY']),
});

type CreateCommitteeFormData = z.infer<typeof createCommitteeSchema>;

const frequencyOptions = [
  { label: 'Weekly', value: 'WEEKLY' },
  { label: 'Bi-Weekly', value: 'BIWEEKLY' },
  { label: 'Monthly', value: 'MONTHLY' },
];

export function CreateCommitteeForm() {
  const { mutateAsync: createCommittee, isPending } = useCreateCommittee();

  const { control, handleSubmit } = useForm<CreateCommitteeFormData>({
    resolver: zodResolver(createCommitteeSchema),
    defaultValues: {
      name: '',
      description: '',
      contributionAmount: '',
      totalMembers: '',
      startDate: new Date().toISOString().split('T')[0],
      frequency: 'MONTHLY',
    },
  });

  const onSubmit = async (data: CreateCommitteeFormData) => {
    toast.promise(
      createCommittee({
        name: data.name,
        description: data.description,
        contributionAmount: parseFloat(data.contributionAmount),
        totalMembers: parseInt(data.totalMembers, 10),
        startDate: data.startDate,
        frequency: data.frequency,
      }),
      {
        success: () => 'Committee created successfully',
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to create committee',
        loading: 'Creating committee...',
      }
    );
  };

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
      showsVerticalScrollIndicator={false}
    >
      <Text className="mb-6 text-2xl font-bold text-gray-900">
        Create New Committee
      </Text>

      <ControlledInput
        control={control}
        name="name"
        label="Committee Name"
        placeholder="Enter committee name"
      />

      <ControlledInput
        control={control}
        name="description"
        label="Description (Optional)"
        placeholder="Enter a brief description"
        multiline
        numberOfLines={3}
      />

      <ControlledInput
        control={control}
        name="contributionAmount"
        label="Contribution Amount (₹)"
        placeholder="e.g., 5000"
        keyboardType="numeric"
      />

      <ControlledInput
        control={control}
        name="totalMembers"
        label="Total Members"
        placeholder="e.g., 12"
        keyboardType="numeric"
      />

      <ControlledInput
        control={control}
        name="startDate"
        label="Start Date"
        placeholder="YYYY-MM-DD"
      />

      <ControlledSelect
        control={control}
        name="frequency"
        label="Frequency"
        options={frequencyOptions}
        placeholder="Select frequency"
      />

      <View className="mt-4">
        <Button
          label={isPending ? 'Creating...' : 'Create Committee'}
          onPress={handleSubmit(onSubmit)}
          disabled={isPending}
          className="bg-brand-blue"
        />
      </View>
    </KeyboardAwareScrollView>
  );
}

export default CreateCommitteeForm;
