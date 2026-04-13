import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { AccountInfoCard } from '@/components/accounts-page/info-card';
import AccountTablesTabs from '@/components/accounts-page/tables-tabs';
import { View } from '@/components/ui';
import { LoadingScreen } from '@/components/ui/loading-state';
import { NotFoundState } from '@/components/ui/not-found-state';
import { useAccountDetails } from '@/lib/hooks/use-account-details';
import { useRoles } from '@/lib/providers/roles-provider';

function AccountDetailsPage() {
  const { activeRole } = useRoles();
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
  // Show admin's picture if current user is USER, and user's picture if current user is ADMIN
  const userKey = activeRole === 'USER' ? 'admin' : 'user';
  const person = account[userKey];

  return (
    <View className="h-full flex-1">
      <StatusBar style="dark" />
      {/* Header - fixed height, doesn't grow */}
      <View className="ios:pt-4 android:pt-[24px] shrink-0 bg-brand-blue px-[16px] pb-3">
        {/* <ScreenHeader title="" backBtnEnabled={true} darkMode /> */}
        <AccountInfoCard
          userName={userName}
          account={account}
          profilePictureUrl={person?.profilePictureUrl}
          firstName={person?.firstName}
          lastName={person?.lastName}
          userKey={userKey}
        />
      </View>

      {/* Content area - takes all remaining space */}
      <View className="ios:pb-8 android:pb-4 min-h-0 flex-1 bg-brand-gray">
        {/* Tables section - grows to fill available space */}
        <View className="min-h-0 flex-1">
          <AccountTablesTabs
            account={account}
            transactions={transactions}
            isLoadingTransactions={isLoadingTransactions}
          />
        </View>
      </View>
    </View>
  );
}

export default AccountDetailsPage;
