import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import AddTransactionForm from '@/components/add-transaction-form';
import { colors, Text } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { TransactionTypeEnum } from '@/types';

function getNewTxnType(_enum: string) {
  switch (_enum) {
    case '0':
      return 'Credit (देना/जमा)';
    case '1':
      return 'Debit (लेना/नाम)';
    default:
      return 'Unknown';
  }
}

function AddTransactionPage() {
  const { id, txnType } = useLocalSearchParams<any>() as {
    id: string;
    txnType: TransactionTypeEnum;
  };

  const color =
    txnType == TransactionTypeEnum.PURCHASE
      ? colors.brand.primary
      : colors.brand.green;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-brand-light-gray"
      behavior={
        Platform.select({
          android: 'height',
          ios: 'padding',
          default: 'height',
        }) as never
      }
    >
      <View className="ios:pt-[16px] android:pt-[24px] h-auto bg-white px-[16px] pb-4">
        <ScreenHeader title="" className="-mb-2" />
        <Text className="text-2xl font-semibold capitalize" style={{ color }}>
          Add {getNewTxnType(txnType).toLowerCase()}
        </Text>
      </View>
      <AddTransactionForm
        txnType={txnType}
        color={color}
        accountId={id}
      />
    </KeyboardAvoidingView>
  );
}

export default AddTransactionPage;
