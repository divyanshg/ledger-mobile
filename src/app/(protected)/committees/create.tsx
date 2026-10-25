import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';

import { CreateCommitteeForm } from '@/components/committee';
import ScreenHeader from '@/components/ui/screen-header';

export default function CreateCommitteePage() {
  return (
    <View className="flex-1 bg-white">
      <View className="ios:pt-[56px] android:pt-[40px] bg-brand-blue px-4 pb-4">
        <ScreenHeader title="New Committee" backBtnEnabled darkMode />
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
          <CreateCommitteeForm />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
