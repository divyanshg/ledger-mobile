import { FlashList } from '@shopify/flash-list';
import { skipToken } from '@tanstack/react-query';
import React from 'react';
import { View } from 'react-native';

import { type PendingCheque } from '@/api/ledger';
import { useGetPendingCheques } from '@/api/ledger/use-get-pending-cheques';
import PendingChequeItem from '@/components/common/pending-cheque';
import { EmptyList, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import { usePullToRefresh } from '@/lib/hooks';

function Table({
  cheques,
  accountId,
  refetch,
}: {
  cheques: PendingCheque[];
  accountId: string;
  refetch?: () => void;
}) {
  const { isRefreshing, onRefresh } = usePullToRefresh(refetch ?? (() => { }));
  return (
    <View className="flex-1">
      <View className="flex flex-row items-center justify-between">
        <View className="w-1/2 flex-col gap-y-1 py-4 pl-4">
          <Text className="text-sm">CHEQUE HISTORY</Text>
        </View>
        <View className="flex w-1/2 flex-row items-center">
          <View className="flex w-1/2 flex-1 items-center justify-center">
            <Text className="text-sm">AMOUNT</Text>
          </View>
          <View className="flex w-1/2 items-center justify-center p-4 px-0">
            <Text className="text-sm">STATUS</Text>
          </View>
        </View>
      </View>
      <FlashList
        data={cheques}
        keyExtractor={({ id }) => id}
        renderItem={({ item }) => (
          <PendingChequeItem cheque={item} accountId={accountId} />
        )}
        estimatedItemSize={70}
        ListEmptyComponent={<EmptyList isLoading={false} />}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

function PendingChequesTable({ accountId }: { accountId: string }) {
  const { data, isLoading, refetch } = useGetPendingCheques({
    variables: accountId
      ? {
        accountId,
      }
      : skipToken,
  });

  if (isLoading) {
    return <LoadingState message="Loading cheques..." />;
  }

  const cheques = data?.data ?? [];
  return (
    <View className="flex-1">
      <Table cheques={cheques} accountId={accountId} refetch={refetch} />
    </View>
  );
}

export default PendingChequesTable;
