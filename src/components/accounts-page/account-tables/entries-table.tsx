/* eslint-disable max-lines-per-function */
import { FlashList } from '@shopify/flash-list';
import { skipToken } from '@tanstack/react-query';
import { format, parseISO } from 'date-fns';
import React from 'react';
import { View } from 'react-native';

import { type LedgerEntry } from '@/api/ledger';
import { useGetEntries } from '@/api/ledger/use-get-entries';
import EntryItem from '@/components/common/entry-item';
import Premium from '@/components/premium';
import RoleGate from '@/components/role-gate';
import { EmptyList, Text } from '@/components/ui';
import { LoadingState } from '@/components/ui/loading-state';
import { Tabs } from '@/components/ui/tabs';

type ListItem =
  | { type: 'date'; date: string; id: string }
  | { type: 'entry'; entry: LedgerEntry; id: string };

function groupEntriesByDate(entries: LedgerEntry[]): ListItem[] {
  const grouped: ListItem[] = [];
  let lastDate: string | null = null;

  entries.forEach((entry) => {
    // Assuming entry has a 'date' or 'createdAt' field - adjust field name as needed
    const entryDate = entry.date || entry.createdAt;
    if (!entryDate) {
      grouped.push({ type: 'entry', entry, id: entry.id });
      return;
    }

    const dateStr = format(parseISO(entryDate), 'MMMM dd, yyyy');

    if (dateStr !== lastDate) {
      grouped.push({
        type: 'date',
        date: dateStr,
        id: `date-${entryDate}`,
      });
      lastDate = dateStr;
    }

    grouped.push({ type: 'entry', entry, id: entry.id });
  });

  return grouped;
}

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
  // Calculate totals
  const totalCredit = entries.reduce(
    (sum, entry) => sum + (Number(entry.credit) || 0),
    0
  );
  const totalDebit = entries.reduce(
    (sum, entry) => sum + (Number(entry.debit) || 0),
    0
  );

  const groupedData = React.useMemo(
    () => groupEntriesByDate(entries),
    [entries]
  );

  const stickyHeaderIndices = React.useMemo(
    () =>
      groupedData
        .map((item, index) => (item.type === 'date' ? index : null))
        .filter((index): index is number => index !== null),
    [groupedData]
  );

  return (
    <View className="flex-1">
      <View className="flex flex-row items-center justify-between">
        <View className="w-1/2 flex-col gap-y-1 py-4 pl-4">
          <Text size="xs" className="text-[8px]">
            ENTRIES
          </Text>
        </View>
        <RoleGate allowRoles={['USER']}>
          <View className="flex w-1/2 flex-row items-center">
            <View className="flex w-1/2 flex-1 items-center justify-center">
              <Text size="xs" className="text-center text-[8px]">
                DEBIT{'\n'}(lena / naam)
              </Text>
            </View>
            <View className="flex w-1/2 items-center justify-center p-2">
              <Text size="xs" className="text-center text-[8px]">
                CREDIT{'\n'}(dena / jama)
              </Text>
            </View>
          </View>
        </RoleGate>
        <RoleGate allowRoles={['ADMIN']}>
          <View className="flex w-1/2 flex-row items-center">
            <View className="flex w-1/2 flex-1 items-center justify-center">
              <Text size="xs" className="text-center text-[8px]">
                DEBIT{'\n'}(lena / naam)
              </Text>
            </View>
            <View className="flex w-1/2 items-center justify-center p-2">
              <Text size="xs" className="text-center text-[8px]">
                CREDIT{'\n'}(dena / jama)
              </Text>
            </View>
          </View>
        </RoleGate>
      </View>
      {/* Totals Row */}
      {/* <View className="flex h-14 flex-row items-center justify-between border-b border-gray-200 bg-white px-4">
        <View className="w-1/2">
          <Text size="md" className="font-semibold">
            TOTAL
          </Text>
        </View>
        <RoleGate allowRoles={['ADMIN']}>
          <View className="flex w-1/2 flex-row items-center">
            <View className="flex w-1/2 flex-1 items-end justify-center">
              <Text size="md" className="text-right font-bold text-emerald-700">
                {formatAmount(totalCredit).toLocaleString()}
              </Text>
            </View>
            <View className="flex w-1/2 items-end justify-end p-4 pr-0">
              <Text size="md" className="text-right font-bold text-red-700">
                {formatAmount(totalDebit).toLocaleString()}
              </Text>
            </View>
          </View>
        </RoleGate>
        <RoleGate allowRoles={['USER']}>
          <View className="flex w-1/2 flex-row items-center">
            <View className="flex w-1/2 flex-1 items-end justify-center">
              <Text size="md" className="text-right font-bold text-emerald-700">
                {formatAmount(totalDebit).toLocaleString()}
              </Text>
            </View>
            <View className="flex w-1/2 items-end justify-end p-4 pr-0">
              <Text size="md" className="text-right font-bold text-red-700">
                {formatAmount(totalCredit).toLocaleString()}
              </Text>
            </View>
          </View>
        </RoleGate>
      </View> */}
      <View className="flex-1">
        <FlashList
          data={groupedData}
          keyExtractor={(item) => item.id}
          stickyHeaderIndices={stickyHeaderIndices}
          renderItem={({ item }) => {
            if (item.type === 'date') {
              return (
                <View className="flex flex-row items-center justify-center bg-gray-100 px-4 py-1.5">
                  <View className="self-start rounded-full bg-white px-3 py-1">
                    <Text size="sm" className="font-medium text-gray-800">
                      {item.date}
                    </Text>
                  </View>
                </View>
              );
            }
            return <EntryItem entry={item.entry} clickable={clickable} />;
          }}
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

function EntriesTable({
  accountId,
  interestEntries = false,
}: {
  accountId: string;
  interestEntries?: boolean;
}) {
  const { data, isLoading, refetch, isRefetching } = useGetEntries({
    variables: accountId
      ? {
        id: accountId,
        interestEntries,
      }
      : skipToken,
  });
  const tabs = [
    // { key: 'all', label: 'ALL' },
    { key: 'gst', label: 'GST' },
    { key: 'non_gst', label: 'NON GST' },
    { key: 'final', label: 'FINAL' },
  ];
  const [activeTab, setActiveTab] = React.useState('final');

  const tableData = data?.data ?? { gst: [], non_gst: [], final: [] };

  const allEntries = React.useMemo(() => {
    const merged = [
      ...(tableData.gst || []),
      ...(tableData.non_gst || []),
      ...(tableData.final || []),
    ];

    const unique = Array.from(
      new Map(merged.map((item) => [item.id, item])).values()
    );

    return unique.sort((a, b) => {
      const dateAStr = (a as any).date || a.createdAt;

      const dateBStr = (b as any).date || b.createdAt;

      const dateA =
        typeof dateAStr === 'string'
          ? parseISO(dateAStr)
          : new Date(dateAStr as string | number | Date);
      const dateB =
        typeof dateBStr === 'string'
          ? parseISO(dateBStr)
          : new Date(dateBStr as string | number | Date);

      return dateB.getTime() - dateA.getTime();
    });
  }, [tableData]);

  if (isLoading) return <LoadingState message="Loading entries..." />;

  const entriesToDisplay =
    activeTab === 'all'
      ? allEntries
      : tableData[activeTab.toLowerCase() as keyof typeof tableData];

  return (
    <View className="flex-1">
      {!interestEntries && (
        <Premium>
          {/* <Tabs tabs={tabs} onChange={setActiveTab} activeTab={activeTab} /> */}
          <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
            <Tabs.List scrollable className="ml-2 rounded-xl bg-white p-1">
              {tabs.map((tab) => (
                <Tabs.Trigger
                  key={tab.key}
                  value={tab.key}
                  label={tab.label}
                  scrollable
                  className={(isActive) =>
                    isActive ? 'bg-brand-blue rounded-xl' : 'rounded-xl'
                  }
                  labelClassName={(isActive) =>
                    isActive
                      ? 'text-white rounded-xl border-0'
                      : 'rounded-xl text-black'
                  }
                />
              ))}
            </Tabs.List>
          </Tabs>
        </Premium>
      )}
      <View className="flex-1">
        <EntryTable
          entries={entriesToDisplay}
          refetch={refetch}
          isRefetching={isRefetching}
        />
      </View>
    </View>
  );
}

export default EntriesTable;
