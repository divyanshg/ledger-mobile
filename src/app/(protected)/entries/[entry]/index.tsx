import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView } from 'react-native';
import { toast } from 'sonner-native';

import {
  type LedgerEntry,
  useApproveTxn,
  useGetEntry,
  useMoveTxn,
} from '@/api/ledger';
import EntryItem from '@/components/common/entry-item';
import ChangeHistory from '@/components/entry-details/change-history';
import EntryNotes from '@/components/entry-details/notes';
import RoleGate from '@/components/role-gate';
import { BaseView, Button, Text, View } from '@/components/ui';
import ScreenHeader from '@/components/ui/screen-header';
import { Tabs } from '@/components/ui/tabs';

// eslint-disable-next-line max-lines-per-function
function EntryDetails() {
  const router = useRouter();
  const params = useLocalSearchParams<{ entry: string }>();
  const initialEntry = JSON.parse(params.entry) as unknown as LedgerEntry;

  const {
    data: entryData,
    refetch,
    isRefetching,
    isLoading,
  } = useGetEntry({
    variables: {
      accountId: initialEntry.accountId,
      txnId: initialEntry.id,
    },
  });

  const entry = entryData || initialEntry;
  const { mutateAsync, isPending } = useMoveTxn();
  const { mutateAsync: approveTxn, isPending: isApproving } = useApproveTxn();

  const tabs = [
    {
      key: 'history',
      label: 'History',
    },
    {
      key: 'notes',
      label: 'Notes',
    },
  ];
  const [activeTab, setActiveTab] = useState('history');

  const onRefresh = React.useCallback(() => {
    refetch();
  }, [refetch]);

  function handleMove() {
    toast.promise(
      mutateAsync(
        {
          accountId: entry.accountId,
          txnId: entry.id,
        },
        {
          onSuccess: () => {
            router.back();
          },
        }
      ),
      {
        success: () => 'Entry has been moved',
        error: (error: any) =>
          error.response.data.message ?? 'Failed to move entry',
        loading: 'Moving entry to final...',
      }
    );
  }

  function handleApprove() {
    toast.promise(
      approveTxn(
        {
          accountId: entry.accountId,
          txnId: entry.id,
        },
        {
          onSuccess: () => {
            router.back();
          },
        }
      ),
      {
        success: () => 'Entry has been approved',
        error: (error: any) =>
          error.response.data.message ?? 'Failed to approve entry',
        loading: 'Approving entry...',
      }
    );
  }

  if (isLoading) {
    return (
      <BaseView>
        <ScreenHeader title="Entry details" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      </BaseView>
    );
  }

  return (
    <BaseView>
      <ScreenHeader title="Entry details" />
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={onRefresh} />
        }
      >
        <View>
          <View className="flex flex-row items-center justify-between">
            <View className="w-1/2 flex-col gap-y-1 py-4 pl-4">
              <Text className="text-md">ENTRIES</Text>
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
          <EntryItem entry={entry} clickable={false} />
          <RoleGate allowRoles={['ADMIN']}>
            {entry.editAllowed && (
              <View className="flex flex-row items-center justify-between rounded-lg border border-gray-200 bg-white drop-shadow-md">
                <View className="flex flex-1 items-center justify-center py-3">
                  <Link
                    href={{
                      pathname: `/entries/[entry]/edit`,
                      params: {
                        entry: JSON.stringify(entry),
                      },
                    }}
                    className="flex flex-row items-center justify-between"
                  >
                    <Text className="font-semibold text-brand-blue">
                      Edit Entry
                    </Text>
                  </Link>
                </View>
                <View className="h-full border border-r-0 border-gray-200"></View>
                {entry.stage !== 'C' && (
                  <View className="flex flex-1 items-center justify-center py-3">
                    <Button
                      label="Move Entry"
                      className="!h-10 w-full bg-white !p-0"
                      textClassName="font-semibold text-brand-blue"
                      disabled={isPending}
                      onPress={handleMove}
                    />
                  </View>
                )}
              </View>
            )}
          </RoleGate>
        </View>
        <View className="mt-4 flex-1">
          <Tabs tabs={tabs} onChange={setActiveTab} />
          {activeTab === 'history' && <ChangeHistory history={entry.history} />}
          {activeTab === 'notes' && (
            <EntryNotes
              notes={entry.notes}
              accountId={entry.accountId}
              txnId={entry.id}
            />
          )}
        </View>
      </ScrollView>
      <RoleGate allowRoles={['USER']}>
        {!entry.isApproved && (
          <Button
            label="Approve"
            className="h-14 rounded-lg bg-emerald-600"
            onPress={handleApprove}
            disabled={isApproving}
          />
        )}
      </RoleGate>
    </BaseView>
  );
}

export default EntryDetails;
