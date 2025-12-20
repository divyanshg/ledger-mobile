import { FlashList } from '@shopify/flash-list';
import { skipToken } from '@tanstack/react-query';
import React from 'react';
import { View } from 'react-native';

import { type LedgerEntry } from '@/api/ledger';
import { useGetEntries } from '@/api/ledger/use-get-entries';
import EntryItem from '@/components/common/entry-item';
import { EmptyList, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import { Tabs } from '@/components/ui/tabs';

export function EntryTable({
  entries,
  clickable = true,
  refetch,
  isRefetching,
}: {
  entries: LedgerEntry[];
  clickable?: boolean;
  refetch?: () => void;
  isRefetching?: boolean;
}) {
  return (
    <View className="flex-1">
      <View className="flex flex-row items-center justify-between">
        <View className="w-1/2 flex-col gap-y-1 py-4 pl-4">
          <Text className="text-md">ENTRIES</Text>
          {/* <View className={'rounded bg-emerald-100 p-0.5 px-2'}>
            <Text className="text-sm font-medium">Bal. $5000</Text>
          </View> */}
        </View>
        <View className="flex w-1/2 flex-row items-center">
          <View className="flex w-1/2 flex-1 items-center justify-center">
            <Text>CREDIT</Text>
          </View>
          <View className="flex w-1/2 items-center justify-center p-4">
            <Text>DEBIT</Text>
          </View>
        </View>
      </View>
      <View className="flex-1">
        <FlashList
          data={entries}
          keyExtractor={({ id }) => id}
          renderItem={({ item }) => (
            <EntryItem entry={item} clickable={clickable} />
          )}
          estimatedItemSize={70}
          ListEmptyComponent={<EmptyList isLoading={false} />}
          showsVerticalScrollIndicator={false}
          refreshing={isRefetching}
          onRefresh={refetch}
        />
      </View>
    </View>
  );
}

function EntriesTable({ accountId }: { accountId: string }) {
  const { data, isLoading, refetch, isRefetching } = useGetEntries({
    variables: accountId
      ? {
          id: accountId,
        }
      : skipToken,
  });
  const tabs = [
    { key: 'gst', label: 'GST' },
    { key: 'non_gst', label: 'NON GST' },
    { key: 'final', label: 'FINAL' },
  ];
  const [activeTab, setActiveTab] = React.useState('gst');

  if (isLoading) return <LoadingState message="Loading entries..." />;

  const tableData = data?.data ?? { gst: [], non_gst: [], final: [] };

  return (
    <View className="flex-1">
      <Tabs tabs={tabs} onChange={setActiveTab} />
      <View className="mt-4 flex-1">
        <EntryTable
          entries={tableData[activeTab.toLowerCase() as never]}
          refetch={refetch}
          isRefetching={isRefetching}
        />
      </View>
    </View>
  );
}

export default EntriesTable;
