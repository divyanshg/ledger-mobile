import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { useAuth } from '@/lib';

export default function AuthLayout() {
  const { status, userExists } = useAuth();

  return (
    <>
      <StatusBar style="light" backgroundColor="#0752AD" translucent={false} />
      <Stack>
        <Stack.Protected guard={['signOut', 'idle'].includes(status)}>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen name="email-login" options={{ headerShown: false }} />
          <Stack.Screen name="phone-number" options={{ headerShown: false }} />
          <Stack.Screen name="password-login" options={{ headerShown: false }} />
          <Stack.Screen name="otp" options={{ headerShown: false }} />
          <Stack.Screen name="signup" options={{ headerShown: false }} />
          <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
        </Stack.Protected>
        {/* 
          When user logs in via OTP but needs to set password, 
          status is 'signIn' but we want them to stay in (auth) group 
          to set password. 
          
          We can check a flag like 'isNewUser' or similar, 
          but here we just need to ensure setup-password is accessible 
          when status is 'signIn'.
      */}
        <Stack.Protected guard={status === 'signIn'}>
          <Stack.Screen name="setup-password" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
