import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useCreateUser } from '@/api/admin/use-create-user';
import { BaseView } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';

// Define form schema
const formSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  // gurantor: z.string(),
});

type FormData = z.infer<typeof formSchema>;

// eslint-disable-next-line max-lines-per-function
export default function AddUserPage() {
  const router = useRouter();
  const { mutateAsync: createUser } = useCreateUser();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: FormData) => {
    toast.promise(
      createUser({
        ...data,
        role: 'USER',
      } as any),
      {
        success: () => {
          router.back();
          return 'User created';
        },
        error: (err: any) =>
          err.response.data.message ?? 'Failed to create user',
        loading: 'Creating user...',
      }
    );
  };

  return (
    <BaseView>
      <ScreenHeader title="Add User" />
      <View>
        {/* First Name */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">First Name</Text>
          <Controller
            control={control}
            name="firstName"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="rounded-lg border border-gray-200 bg-white px-2 py-4"
              />
            )}
          />
          {errors.firstName && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.firstName.message}
            </Text>
          )}
        </View>
        {/* Middle Name */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">
            Middle Name (Optional)
          </Text>
          <Controller
            control={control}
            name="middleName"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="rounded-lg border border-gray-200 bg-white px-2 py-4"
              />
            )}
          />
          {errors.middleName && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.middleName.message}
            </Text>
          )}
        </View>
        {/* Last Name */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">Last Name</Text>
          <Controller
            control={control}
            name="lastName"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="rounded-lg border border-gray-200 bg-white px-2 py-4"
              />
            )}
          />
          {errors.lastName && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.lastName.message}
            </Text>
          )}
        </View>
        {/* Email */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">Email</Text>
          <Controller
            control={control}
            name="email"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                keyboardType="email-address"
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="rounded-lg border border-gray-200 bg-white px-2 py-4"
              />
            )}
          />
          {errors.email && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.email.message}
            </Text>
          )}
        </View>
        {/* Password */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">Password</Text>
          <Controller
            control={control}
            name="password"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                secureTextEntry
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="rounded-lg border border-gray-200 bg-white px-2 py-4"
              />
            )}
          />
          {errors.password && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.password.message}
            </Text>
          )}
        </View>
        {/* Gurantor */}
        {/* <View className="mb-4">
          <Text className="text-sm font-medium text-gray-700">Gurantor</Text>
          <Controller
            control={control}
            name="gurantor"
            defaultValue=""
            render={({ field: { onChange, onBlur, value } }) => (
              <TextInput
                onBlur={onBlur}
                onChangeText={onChange}
                value={value}
                className="mt-1 rounded border p-2"
              />
            )}
          />
          {errors.gurantor && (
            <Text className="mt-1 text-xs text-red-500">
              {errors.gurantor.message}
            </Text>
          )}
        </View> */}
        <TouchableOpacity
          onPress={handleSubmit(onSubmit)}
          className="rounded-lg bg-brand-blue p-4"
        >
          <Text className="text-center font-bold text-white">Add User</Text>
        </TouchableOpacity>
      </View>
    </BaseView>
  );
}
