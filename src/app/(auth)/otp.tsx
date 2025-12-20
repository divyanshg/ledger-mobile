import { View } from 'react-native';

import OtpForm from '@/components/auth/otp-form';
import { BaseView } from '@/components/ui';
import { useOtpVerification } from '@/lib';

export default function OTP() {
  const { handleVerify, isLoggingIn, loginError } = useOtpVerification();

  return (
    <BaseView className="p-0 !py-0">
      <View className="flex-1 items-center justify-center gap-y-6">
        <View className="">
          <OtpForm
            onSubmit={handleVerify}
            isLoading={isLoggingIn}
            error={loginError?.response?.data.message}
          />
        </View>
      </View>
    </BaseView>
  );
}
