import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { View } from 'react-native';

import { type Transaction } from '@/api/ledger';
import TransactionItem from '@/components/common/transaction-item';
import { EmptyList, Text } from '@/components/ui';

function Table({ entries }: { entries: Transaction[] }) {
  return (
    <View className="flex-1">
      <View className="flex flex-row items-center justify-between">
        <View className="w-1/2 flex-col gap-y-1 py-4 pl-4">
          <Text size="xs" className="text-md">
            ENTRIES/AMOUNT
          </Text>
          {/* <View className={'rounded bg-emerald-100 p-0.5 px-2'}>
            <Text className="text-sm font-medium">Bal. $5000</Text>
          </View> */}
        </View>
        <View className="flex w-1/2 flex-row items-center">
          <View className="flex w-1/2 flex-1 items-center justify-center">
            <Text size="xs">PENDING</Text>
          </View>
          <View className="flex w-1/2 items-center justify-center p-4">
            <Text size="xs">PAID</Text>
          </View>
        </View>
      </View>
      <FlashList
        data={entries}
        keyExtractor={({ id }) => id}
        renderItem={({ item }) => <TransactionItem {...item} />}
        estimatedItemSize={70}
        ListEmptyComponent={<EmptyList isLoading={false} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

function PendingBalanceTable({
  transactions,
}: {
  transactions: Transaction[];
}) {
  return (
    <View className="flex-1">
      <Table entries={transactions} />
    </View>
  );
}

export default PendingBalanceTable;
