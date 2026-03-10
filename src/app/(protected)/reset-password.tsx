import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';
import { z } from 'zod';

import { useResetPassword } from '@/api/auth/use-reset-password';
import LogoutBtn from '@/components/logout-btn';
import { Button, Input, Text, View } from '@/components/ui';
import { useCurrentUser } from '@/lib/stores';

// Validation schema using zod
const schema = z
  .object({
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmNewPassword: z
      .string()
      .min(6, 'Password must be at least 6 characters'),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: 'Passwords do not match',
    path: ['confirmNewPassword'],
  });

type FormData = z.infer<typeof schema>;

// eslint-disable-next-line max-lines-per-function
export default function ResetPassword() {
  const {
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });
  const { resetUser } = useCurrentUser();
  const router = useRouter();
  const { mutateAsync: resetPassword, isPending } = useResetPassword({
    onSuccess: () => {
      router.replace('/(index)');
    },
  });

  const onSubmit = (data: FormData) => {
    toast.promise(
      resetPassword({
        newPassword: data.newPassword,
      }),
      {
        loading: 'Updating password...',
        success(_) {
          // // resetUser();
          // // signOut();
          return 'Password updated!';
        },
        error(error: any) {
          return error.response.data.message ?? 'Failed to update password';
        },
      }
    );
  };

  React.useEffect(() => {
    register('newPassword');
    register('confirmNewPassword');
  }, [register]);

  return (
    <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View className="flex h-full flex-col justify-between p-4">
        <View className="gap-y-4">
          <Text className="text-2xl font-bold">Reset Password</Text>
          <View>
            <Input
              placeholder="New Password"
              secureTextEntry
              onChangeText={(text) => setValue('newPassword', text)}
            />
            {errors.newPassword && (
              <Text className="text-brand-primary">
                {errors.newPassword.message}
              </Text>
            )}
            <Input
              placeholder="Confirm New Password"
              secureTextEntry
              onChangeText={(text) => setValue('confirmNewPassword', text)}
            />
            {errors.confirmNewPassword && (
              <Text className="text-brand-primary">
                {errors.confirmNewPassword.message}
              </Text>
            )}
          </View>
        </View>
        <View>
          <Button
            label="Save"
            onPress={handleSubmit(onSubmit)}
            loading={isPending}
            disabled={isPending}
            className="h-14 bg-brand-blue"
          />
          <LogoutBtn />
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
}
