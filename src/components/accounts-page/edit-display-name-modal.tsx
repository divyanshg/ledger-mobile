import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Modal, Pressable, TextInput, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useUpdateDisplayName } from '@/api/accounts';

import { Text } from '../ui';

const displayNameSchema = z.object({
  displayName: z.string().optional(),
});

type DisplayNameFormData = z.infer<typeof displayNameSchema>;

interface EditDisplayNameModalProps {
  visible: boolean;
  onClose: () => void;
  accountId: string;
  currentDisplayName: string | null;
  realName: string;
}

interface ModalContentProps {
  realName: string;
  onClose: () => void;
  isPending: boolean;
  control: any;
  errors: any;
  onSubmit: () => void;
}

function FormInput({
  control,
  errors,
  isPending,
  realName,
}: Pick<ModalContentProps, 'control' | 'errors' | 'isPending' | 'realName'>) {
  return (
    <View className="mb-4">
      <Text className="mb-2 text-sm font-medium text-gray-700">
        Display Name (Optional)
      </Text>
      <Controller
        control={control}
        name="displayName"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={`e.g., ${realName.split(' ')[0]} from Downtown`}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-base"
            editable={!isPending}
          />
        )}
      />
      {errors.displayName && (
        <Text className="mt-1 text-xs text-red-500">
          {errors.displayName.message}
        </Text>
      )}
    </View>
  );
}

function ActionButtons({
  onClose,
  onSubmit,
  isPending,
}: Pick<ModalContentProps, 'onClose' | 'onSubmit' | 'isPending'>) {
  return (
    <View className="flex-row gap-3">
      <Pressable
        onPress={onClose}
        disabled={isPending}
        className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3"
      >
        <Text className="text-center font-semibold text-gray-700">Cancel</Text>
      </Pressable>
      <Pressable
        onPress={onSubmit}
        disabled={isPending}
        className="flex-1 rounded-lg bg-brand-blue px-4 py-3 disabled:opacity-50"
      >
        <Text className="text-center font-semibold text-white">
          {isPending ? 'Saving...' : 'Save'}
        </Text>
      </Pressable>
    </View>
  );
}

function ModalContent({
  realName,
  onClose,
  isPending,
  control,
  errors,
  onSubmit,
}: ModalContentProps) {
  return (
    <Pressable
      className="mx-4 w-full max-w-md rounded-lg bg-white p-6"
      onPress={(e) => e.stopPropagation()}
    >
      <Text className="mb-2 text-xl font-bold text-gray-900">
        Edit Display Name
      </Text>

      <Text className="mb-4 text-sm text-gray-600">
        Set a custom name for <Text className="font-semibold">{realName}</Text>{' '}
        to easily identify them in your records.
      </Text>

      <FormInput
        control={control}
        errors={errors}
        isPending={isPending}
        realName={realName}
      />

      <ActionButtons
        onClose={onClose}
        onSubmit={onSubmit}
        isPending={isPending}
      />
    </Pressable>
  );
}

export function EditDisplayNameModal({
  visible,
  onClose,
  accountId,
  currentDisplayName,
  realName,
}: EditDisplayNameModalProps) {
  const { mutateAsync: updateDisplayName, isPending } = useUpdateDisplayName();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<DisplayNameFormData>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: {
      displayName: currentDisplayName || '',
    },
  });

  const onSubmit = async (data: DisplayNameFormData) => {
    toast.promise(
      updateDisplayName({
        accountId,
        displayName: data.displayName || null,
      }),
      {
        success: () => {
          onClose();
          reset();
          return 'Display name updated';
        },
        error: (err: any) =>
          err.response?.data?.message ?? 'Failed to update display name',
        loading: 'Updating...',
      }
    );
  };

  const handleCancel = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <Pressable
        className="flex-1 items-center justify-center bg-black/50"
        onPress={handleCancel}
      >
        <ModalContent
          realName={realName}
          onClose={handleCancel}
          isPending={isPending}
          control={control}
          errors={errors}
          onSubmit={handleSubmit(onSubmit)}
        />
      </Pressable>
    </Modal>
  );
}
