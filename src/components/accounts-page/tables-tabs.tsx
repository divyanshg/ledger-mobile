import React from 'react';
import { View } from 'react-native';

import { type Account } from '@/api/accounts';
import { type AdjustedTransaction } from '@/api/ledger';
import { useRoles } from '@/lib/providers/roles-provider';

import { LoadingState } from '../ui/loading-state';
import { Tabs } from '../ui/tabs';
import PendingChequesTable from './account-tables/cheques-table';
import EntriesTable from './account-tables/entries-table';
import PendingBalanceTable from './account-tables/pending-balance-table';

function AccountTablesTabs({
  account,
  transactions,
  isLoadingTransactions,
}: {
  account: Account;
  transactions: AdjustedTransaction[];
  isLoadingTransactions: boolean;
}) {
  const { roles } = useRoles();
  const isAdmin = roles?.includes('ADMIN');

  const tabs = [
    { key: 'entries', label: 'Entries' },
    { key: 'pending', label: 'Pending' },
    { key: 'cheques', label: 'Cheques' },
    // ...(isAdmin ? [] : [{ key: 'products', label: 'Products' }]),
  ];
  const [activeTab, setActiveTab] = React.useState('entries');

  return (
    <View className="flex-1">
      <View className="bg-white px-4 py-2">
        <Tabs tabs={tabs} onChange={setActiveTab} />
      </View>
      <View className="mt-3 flex-1 px-4">
        {activeTab === 'entries' && <EntriesTable accountId={account.id} />}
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
        {/* {activeTab === 'products' && <AccProductTable accountId={account.id} />} */}
      </View>
    </View>
  );
}

export default AccountTablesTabs;
