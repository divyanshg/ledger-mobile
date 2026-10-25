import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { AddInterestForm } from '@/components/interest';
import ScreenHeader from '@/components/ui/screen-header';

function AddInterest() {
  const { id: accountId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  return (
    <>
      <View className="ios:pt-[56px] android:pt-[40px] px-4">
        <ScreenHeader title="" />
      </View>
      <AddInterestForm
        accountId={accountId}
        onSuccess={() => router.back()}
        color="#193cb8"
      />
    </>
  );
}

export default AddInterest;
