import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

export default function Splashscreen() {
  return (
    <View className="flex-1 items-center justify-center bg-brand-blue">
      {/* 1. CENTERED BRANDING
         Replaced the image with the text logo to match the Login Screen.
      */}
      <View className="items-center gap-y-3">
        <Text className="text-5xl font-bold tracking-tight text-white">
          Right<Text className="text-orange-500">Khata</Text>
        </Text>
        <Text className="text-lg font-medium uppercase tracking-widest text-slate-400">
          Business Management
        </Text>
      </View>

      {/* 2. LOADING INDICATOR
         A subtle spinner shows the app is active and processing.
      */}
      <View className="mt-12">
        <ActivityIndicator size="large" color="#60a5fa" />
        {/* #60a5fa is tailwind blue-400 */}
      </View>

      {/* 3. PROFESSIONAL FOOTER 
         Absolute positioning to pin this to the bottom.
         Great for B2B branding.
      */}
      {/* <View className="absolute bottom-12 items-center">
        <Text className="text-xs font-semibold uppercase tracking-widest text-slate-600">
          Powered by
        </Text>
        <Text className="mt-1 text-sm font-bold text-slate-500">
          Avyukt Tech Labs
        </Text>
      </View> */}
    </View>
  );
}
