import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Image } from './ui';

export default function Splashscreen() {
  return (
    <View className="flex-1 items-center justify-center bg-brand-blue">
      {/* 1. CENTERED BRANDING
         Removed flex-1 here so it stops pushing the loader down.
      */}
      <View className="items-center justify-center pt-10">
        {/* Added a subtle shadow and rounded corners to the icon for a 'modern app' feel */}
        <View className="shadow-xl shadow-black/20">
          <Image
            source={require('../../assets/transparent.png')}
            resizeMode="cover"
            className="size-48 rounded-[32px]"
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

      {/* 2. LOADING INDICATOR
         Now naturally flows directly below the branding.
      */}
      <View className="mt-12">
        <ActivityIndicator size="large" color="#60a5fa" />
        {/* #60a5fa is tailwind blue-400 */}
      </View>
    </View>
  );
}
