/* eslint-disable max-lines-per-function */
import { useRouter } from 'expo-router';
import React from 'react';
import { View } from 'react-native';

import { type Account } from '@/api/accounts';
import { type AdjustedTransaction } from '@/api/ledger';
import { AccountCommitteesCard } from '@/components/committee';
import { InterestEntriesTable } from '@/components/interest';
import { useRoles } from '@/lib/providers/roles-provider';

import RoleGate from '../role-gate';
import { Button } from '../ui';
import { LoadingState } from '../ui/loading-state';
import { Tabs } from '../ui/tabs';
import PendingChequesTable from './account-tables/cheques-table';
import EntriesTable from './account-tables/entries-table';
import PendingBalanceTable from './account-tables/pending-balance-table';
import { TransactionFormBtns } from './transaction-form';

function AccountTablesTabs({
  account,
  transactions,
  isLoadingTransactions,
}: {
  account: Account;
  transactions: AdjustedTransaction[];
  isLoadingTransactions: boolean;
}) {
  const router = useRouter();
  const { activeRole } = useRoles();
  const isAdmin = activeRole === 'ADMIN' || activeRole === 'STAFF';

  const tabs = [
    { key: 'entries', label: 'Entries', isPremium: false },
    { key: 'pending', label: 'Pending', isPremium: true },
    { key: 'cheques', label: 'Cheques', isPremium: true },
    { key: 'interest', label: 'Interest', isPremium: true },
    { key: 'committees', label: 'Committees', isPremium: false },
    // ...(isAdmin ? [] : [{ key: 'products', label: 'Products' }]),
  ];
  const [activeTab, setActiveTab] = React.useState('entries');
  return (
    <View className="h-full min-h-0 flex-1">
      {/* Tabs header - fixed height */}
      <View className="shrink-0 bg-brand-blue py-2">
        {/* <Tabs tabs={tabs} onChange={setActiveTab} scrollable /> */}
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
          <Tabs.List scrollable>
            {tabs.map((tab, idx) => (
              <Tabs.Trigger
                key={tab.key}
                value={tab.key}
                label={tab.label}
                scrollable
              />
            ))}
          </Tabs.List>
        </Tabs>
      </View>

      {/* Tab content - fills remaining space */}
      <View className="mt-3 min-h-0 flex-1">
        {activeTab === 'entries' && <EntriesTable accountId={account.id} />}
        {activeTab === 'interest' && (
          <InterestEntriesTable accountId={account.id} />
        )}
        {activeTab === 'pending' && (
          <>
            {isLoadingTransactions ? (
              <LoadingState message="Loading transactions..." />
            ) : (
              <PendingBalanceTable transactions={transactions} />
            )}
          </>
        )}
        {activeTab === 'cheques' && (
          <PendingChequesTable accountId={account.id} />
        )}
        {activeTab === 'committees' && (
          <View className="px-4">
            <AccountCommitteesCard accountId={account.id} />
          </View>
        )}
        {/* {activeTab === 'products' && <AccProductTable accountId={account.id} />} */}
        {/* Bottom buttons - fixed at bottom, doesn't grow */}
        {['entries', 'pending'].includes(activeTab) && (
          <>
            <RoleGate allowRoles={['ADMIN']}>
              <View className="android:pb-12 shrink-0 px-4">
                <TransactionFormBtns accountId={account.id} />
              </View>
            </RoleGate>
            <RoleGate allowRoles={['USER']}>
              <View className="android:pb-12 shrink-0 px-4 pb-4">
                <Button
                  label="View Products & Shop"
                  className="bg-brand-blue"
                  onPress={() => router.push(`/admin-products/${account.id}`)}
                />
              </View>
            </RoleGate>
          </>
        )}
        {activeTab === 'interest' && isAdmin && (
          <RoleGate allowRoles={['ADMIN']}>
            <View className="android:pb-12 absolute inset-x-0 bottom-0 w-full shrink-0 px-4">
              <Button
                label="Add"
                className="h-14 rounded-xl bg-blue-800"
                textClassName="font-bold text-xl"
                onPress={() =>
                  router.push(`/accounts/${account.id}/add-interest`)
                }
              />
            </View>
          </RoleGate>
        )}
      </View>
    </View>
  );
}

export default AccountTablesTabs;
