import { format } from 'date-fns';
import React from 'react';
import { Animated, Pressable, Text, View } from 'react-native';

import { type PendingCheque } from '@/api/ledger';
import { formatAmount } from '@/lib/utils';

import ApproveChequeBtn from '../accounts-page/account-tables/approve-cheque-btn';
import RoleGate from '../role-gate';

function PendingChequeItem({
  cheque,
  accountId,
}: {
  cheque: PendingCheque;
  accountId: string;
}) {
  return (
    <Pressable className="mb-2">
      <Animated.View className="flex-row items-center justify-between rounded border border-gray-200 bg-white">
        <View className="w-1/2 py-4 pl-4">
          <Text className="text-sm font-medium text-gray-700">
            {format(
              new Date(cheque.currentVersion.createdAt),
              'dd MMM yyyy · hh:mm a'
            )}
          </Text>

          <Text className="mt-1 text-lg font-semibold capitalize text-gray-900">
            {cheque.currentVersion.description ?? ''}
          </Text>
        </View>

        <View className="h-full w-1/2 flex-row">
          <View className="flex-1 items-end justify-center bg-gray-200 px-2 py-4">
            <Text className="text-lg font-semibold text-black">
              {formatAmount(cheque.currentVersion.amount, 'currency', 0)}
            </Text>
          </View>
          <RoleGate allowRoles={['ADMIN']}>
            <View className="flex-1 items-center justify-center py-4">
              <ApproveChequeBtn accountId={accountId} txnId={cheque.id} />
            </View>
          </RoleGate>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export default PendingChequeItem;
