import { useRouter } from 'expo-router';
import React from 'react';

import { AccountInfoCard } from '@/components/accounts-page/info-card';
import AccountTablesTabs from '@/components/accounts-page/tables-tabs';
import { TransactionFormBtns } from '@/components/accounts-page/transaction-form';
import RoleGate from '@/components/role-gate';
import { Button, View } from '@/components/ui';
import { LoadingScreen } from '@/components/ui/loading-state';
import { NotFoundState } from '@/components/ui/not-found-state';
import ScreenHeader from '@/components/ui/screen-header';
import { useAccountDetails } from '@/lib/hooks/use-account-details';

function AccountDetailsPage() {
  const router = useRouter();
  const {
    account,
    transactions,
    // payments,
    isLoading,
    isLoadingTransactions,
    getUserName,
  } = useAccountDetails();

  if (isLoading) {
    return <LoadingScreen message="Loading account..." />;
  }

  if (!account) {
    return <NotFoundState message="Account not found!" />;
  }

  const userName = getUserName(account);

  return (
    <View className="flex-1">
      <View className="ios:pt-[76px] android:pt-[24px] h-auto bg-brand-blue px-[16px] pb-4">
        <ScreenHeader title="" backBtnEnabled={true} darkMode />
        <AccountInfoCard userName={userName} account={account} />
      </View>
      <View className="ios:pb-8 android:pb-4 flex-1 bg-brand-gray">
        <AccountTablesTabs
          account={account}
          transactions={transactions}
          isLoadingTransactions={isLoadingTransactions}
        />
        <RoleGate allowRoles={['ADMIN']}>
          <View className="px-4">
            <TransactionFormBtns accountId={account.id} />
          </View>
        </RoleGate>
        <RoleGate allowRoles={['USER']}>
          <View className="px-4 pb-4">
            <Button
              label="View Products & Shop"
              className="bg-brand-blue"
              onPress={() => router.push(`/admin-products/${account.id}`)}
            />
          </View>
        </RoleGate>
      </View>
    </View>
  );
}

export default AccountDetailsPage;
