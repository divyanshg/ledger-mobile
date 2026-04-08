import { FlashList } from '@shopify/flash-list';
import React from 'react';
import { View } from 'react-native';

import { type BaseTransaction } from '@/api/ledger';

import HistoryItem from '../common/history-item';
import { EmptyList } from '../ui';

export default function ChangeHistory({
  history,
}: {
  history: BaseTransaction[];
}) {
  return (
    <View className="flex-1">
      {/* <Text className="my-3 text-lg font-bold">Change History</Text> */}
      <View className="flex-1">
        <FlashList
          data={history.reverse()}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => <HistoryItem {...item} />}
          estimatedItemSize={70}
          ListEmptyComponent={<EmptyList isLoading={false} />}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}
