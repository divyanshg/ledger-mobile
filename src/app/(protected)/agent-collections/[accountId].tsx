import { FlashList } from '@shopify/flash-list';
import { format } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { View } from 'react-native';

import { type PendingCollection, useGetMyCollections } from '@/api/collections';
import { BaseView, Text } from '@/components/ui';
import { EmptyList } from '@/components/ui/list';
import ScreenHeader from '@/components/ui/screen-header';
import { usePullToRefresh } from '@/lib/hooks';
import { formatAmount } from '@/lib/utils';

const STATUS_STYLE = {
  PENDING: 'bg-amber-100 text-amber-700',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
} as const;

function CollectionRow({ item }: { item: PendingCollection }) {
  const isGive = item.transaction?.currentVersion?.type === 'PURCHASE';
  const [bg, fg] = STATUS_STYLE[item.status].split(' ');

  return (
    <View className="mb-3 rounded-lg border border-gray-200 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <View>
          <Text
            className={`text-base font-semibold ${isGive ? 'text-red-700' : 'text-emerald-700'}`}
          >
            {isGive ? 'देना' : 'लेना'} · {formatAmount(item.amount)}
          </Text>
          <Text className="mt-0.5 text-xs text-gray-500">
            {format(new Date(item.createdAt), 'dd MMM yyyy, hh:mm a')}
          </Text>
        </View>
        <View className={`rounded-full px-2 py-0.5 ${bg}`}>
          <Text className={`text-[10px] font-bold uppercase ${fg}`}>
            {item.status}
          </Text>
        </View>
      </View>
      {item.remarks ? (
        <Text className="mt-2 text-xs italic text-gray-500">
          &quot;{item.remarks}&quot;
        </Text>
      ) : null}
      {item.status === 'REJECTED' && item.rejectionReason ? (
        <Text className="mt-1 text-xs text-red-600">
          Rejected: {item.rejectionReason}
        </Text>
      ) : null}
    </View>
  );
}

// An agent's own collections with one user
export default function AgentCollectionsScreen() {
  const { accountId, userName } = useLocalSearchParams<{
    accountId: string;
    userName: string;
  }>();
  const { data, isLoading, refetch } = useGetMyCollections();
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch);

  // ponytail: filters the agent's full list client-side; add an accountId
  // query param to /collections/mine if that list gets large.
  const items = useMemo(
    () => (data?.data ?? []).filter((c) => c.accountId === accountId),
    [data, accountId]
  );

  return (
    <BaseView>
      <ScreenHeader title={userName ?? 'Transactions'} />
      <FlashList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CollectionRow item={item} />}
        estimatedItemSize={90}
        ListEmptyComponent={<EmptyList isLoading={isLoading} />}
        onRefresh={onRefresh}
        refreshing={isRefreshing}
      />
    </BaseView>
  );
}
