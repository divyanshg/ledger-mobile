import { skipToken } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Alert, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { useGetCommitteeById, useUpdateCommittee } from '@/api/committee';
import { Button, Text } from '@/components/ui';
import { ControlledInput } from '@/components/ui/input';
import { LoadingScreen } from '@/components/ui/loading-state';
import { NotFoundState } from '@/components/ui/not-found-state';
import ScreenHeader from '@/components/ui/screen-header';
import { ControlledSelect } from '@/components/ui/select';

interface SettingsFormData {
  name: string;
  description: string;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'DRAFT';
}

const statusOptions = [
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export default function CommitteeSettingsPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: committee, isLoading } = useGetCommitteeById({
    variables: id ? { id } : skipToken,
  });

  const { mutateAsync: updateCommittee, isPending } = useUpdateCommittee();

  const { control, handleSubmit } = useForm<SettingsFormData>({
    values: {
      name: committee?.name ?? '',
      description: committee?.description ?? '',
      status: committee?.status ?? 'DRAFT',
    },
  });

  if (isLoading) {
    return <LoadingScreen message="Loading settings..." />;
  }

  if (!committee) {
    return <NotFoundState message="Committee not found!" />;
  }

  const onSubmit = async (data: SettingsFormData) => {
    toast.promise(
      updateCommittee({
        id: committee.id,
        name: data.name,
        description: data.description,
        status: data.status,
      }),
      {
        success: () => {
          router.back();
          return 'Settings updated';
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to update settings',
        loading: 'Updating...',
      }
    );
  };

  const handleStartCommittee = () => {
    if ((committee.members?.length ?? 0) < committee.totalMembers) {
      Alert.alert(
        'Cannot Start',
        `This committee needs ${committee.totalMembers} members to start. Currently has ${committee.members?.length ?? 0} members.`
      );
      return;
    }

    Alert.alert(
      'Start Committee',
      'Are you sure you want to start this committee? This will activate the committee and begin the rounds.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start',
          onPress: () => {
            toast.promise(
              updateCommittee({
                id: committee.id,
                status: 'ACTIVE',
              }),
              {
                success: () => {
                  router.back();
                  return 'Committee started!';
                },
                error: (err: any) =>
                  err.response?.data?.message ?? 'Failed to start committee',
                loading: 'Starting committee...',
              }
            );
          },
        },
      ]
    );
  };

  const handleCancelCommittee = () => {
    Alert.alert(
      'Cancel Committee',
      'Are you sure you want to cancel this committee? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            toast.promise(
              updateCommittee({
                id: committee.id,
                status: 'CANCELLED',
              }),
              {
                success: () => {
                  router.back();
                  return 'Committee cancelled';
                },
                error: (err: any) =>
                  err.response?.data?.message ?? 'Failed to cancel committee',
                loading: 'Cancelling...',
              }
            );
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-white">
      <View className="ios:pt-[60px] android:pt-[15px] bg-brand-blue px-4 pb-4">
        <ScreenHeader title="Committee Settings" backBtnEnabled darkMode />
      </View>

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        className="p-4"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        <ControlledInput
          control={control}
          name="name"
          label="Committee Name"
          placeholder="Enter committee name"
        />

        <ControlledInput
          control={control}
          name="description"
          label="Description"
          placeholder="Enter description"
          multiline
          numberOfLines={3}
        />

        <ControlledSelect
          control={control}
          name="status"
          label="Status"
          options={statusOptions}
          disabled={committee.status === 'COMPLETED'}
        />

        <View className="mt-6">
          <Button
            label={isPending ? 'Saving...' : 'Save Changes'}
            onPress={handleSubmit(onSubmit)}
            disabled={isPending}
            className="bg-brand-blue"
          />
        </View>

        {/* Action Buttons based on status */}
        {committee.status === 'DRAFT' && (
          <View className="mt-4">
            <Button
              label="Start Committee"
              onPress={handleStartCommittee}
              className="bg-green-600"
            />
            <Text className="mt-2 text-center text-xs text-gray-500">
              Make sure all {committee.totalMembers} members are added before
              starting
            </Text>
          </View>
        )}

        {(committee.status === 'DRAFT' || committee.status === 'ACTIVE') && (
          <View className="mt-4">
            <Button
              label="Cancel Committee"
              onPress={handleCancelCommittee}
              variant="outline"
              className="border-red-500"
              textClassName="text-red-500"
            />
          </View>
        )}

        {/* Committee Info (Read-only) */}
        <View className="mt-8 rounded-xl bg-gray-50 p-4">
          <Text className="mb-3 font-semibold text-gray-700">
            Committee Details
          </Text>
          <View className="space-y-2">
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Contribution Amount</Text>
              <Text className="font-medium">
                ₹{committee.contributionAmount}
              </Text>
            </View>
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Total Members</Text>
              <Text className="font-medium">{committee.totalMembers}</Text>
            </View>
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Frequency</Text>
              <Text className="font-medium">{committee.frequency}</Text>
            </View>
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Total Rounds</Text>
              <Text className="font-medium">{committee.totalRounds}</Text>
            </View>
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Start Date</Text>
              <Text className="font-medium">
                {new Date(committee.startDate).toLocaleDateString('en-IN')}
              </Text>
            </View>
            <View className="flex flex-row justify-between">
              <Text className="text-gray-500">Created</Text>
              <Text className="font-medium">
                {new Date(committee.createdAt).toLocaleDateString('en-IN')}
              </Text>
            </View>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}
