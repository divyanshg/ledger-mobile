/* eslint-disable max-lines-per-function */
import { Link } from 'expo-router';
import React from 'react';
import { Image, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';

export default function Login() {
  return (
    // 1. BACKGROUND: Changed from slate-900 to brand-blue as requested
    <View className="flex-1 bg-brand-blue">
      <SafeAreaView className="flex-1">
        <View className="flex-1 flex-col justify-between">
          {/* 2. TOP SECTION: BRANDING 
             Centered logo and text against the blue background.
          */}
          <View className="flex-1 items-center justify-center pt-10">
            {/* Added a subtle shadow and rounded corners to the icon for a 'modern app' feel */}
            <View className="shadow-xl shadow-black/20">
              <Image
                source={require('../../../assets/transparent.png')}
                resizeMode="contain"
                style={{ width: 192, height: 192, borderRadius: 32 }}
              />
            </View>

            <View className="-mt-8 items-center gap-y-1">
              <Text className="text-4xl font-bold tracking-tight text-white">
                RightKhata
              </Text>
              <Text className="text-lg font-medium text-white/80">
                Seamless Business Finance
              </Text>
            </View>
          </View>

          {/* 3. BOTTOM SECTION: ACTION CARD
             The white sheet slides up from the bottom.
          */}
          <View className="-mb-16 w-full rounded-t-[40px] bg-white px-6 pb-12 pt-10 shadow-2xl">
            <Text className="mb-8 text-center text-xl font-bold text-slate-800">
              Get Started
            </Text>

            <View className="flex-col gap-y-4">
              {/* Primary Action: Email Login */}
              {/* <Link href={'/email-login'} asChild>
                <Button className="h-16 w-full rounded-2xl bg-brand-blue shadow-lg shadow-blue-200">
                  <Text className="text-lg font-bold text-white">
                    Login with Email
                  </Text>
                </Button>
              </Link> */}

              {/* Secondary Action: Phone Login 
                 Styled as a premium 'ghost' or 'outline' button. 
                 Using slate-100 bg creates a nice tactile area without heavy borders.
              */}
              <Link href={'/phone-number'} asChild testID="login-phone-button">
                <Button
                  className="h-16 w-full rounded-2xl border border-brand-blue bg-brand-blue"
                  variant="outline"
                >
                  <Text className="text-lg font-bold text-white">
                    Login with Phone Number
                  </Text>
                </Button>
              </Link>

              {/* Sign Up Action */}
              <Link href={'/signup'} asChild>
                <Button
                  className="h-16 w-full rounded-2xl border border-blue-200 bg-blue-50"
                  variant="outline"
                >
                  <Text className="text-lg font-bold text-brand-blue">
                    Create Admin Account
                  </Text>
                </Button>
              </Link>
            </View>

            {/* Optional Terms text */}
            <Text className="mt-8 text-center text-xs text-slate-400">
              By continuing, you agree to our Terms & Privacy Policy.
            </Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
