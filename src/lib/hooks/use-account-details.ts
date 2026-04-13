import { skipToken } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { toast } from 'sonner-native';

import { useGetAccountById } from '@/api/accounts';
import { useCreateTxn, useGetTxns } from '@/api/ledger';
import { showErrorMessage } from '@/components/ui';
import { useRoles } from '@/lib/providers/roles-provider';
import { getAccountDisplayName } from '@/lib/utils/account-name';

export function useAccountDetails() {
  const { activeRole } = useRoles();
  const { id: accountId } = useLocalSearchParams<{ id: string }>();
  const { mutateAsync: createTxn, isPending } = useCreateTxn();

  const userKey = activeRole === 'USER' ? 'admin' : 'user';
  const reqVariables = accountId ? { id: accountId } : skipToken;

  const { data, isLoading } = useGetAccountById({
    variables: reqVariables,
  });

  const { data: transactionsData, isLoading: isLoadingTransactions } =
    useGetTxns({
      variables: reqVariables,
    });

  const account = data?.data;
  const transactions = transactionsData?.data || [];
  // const payments = transactionsData?.data?.payments;

  const handleAddTransaction = async (transaction: any) => {
    if (!account?.userId) showErrorMessage('Missing user id');

    toast.promise(
      createTxn({
        amount: transaction.amount,
        type: transaction.type,
        billType: transaction.billType,
        description: transaction.description,
        reference: '',
        accountId: account?.id!,
        paymentMode: transaction.paymentMode,
      }),
      {
        success: (_) => 'Transaction added',
        error: (err: any) =>
          err.response.data.message ?? 'Failed to add transaction',
        loading: 'Adding transaction...',
      }
    );
  };

  const getUserName = (account: any) => {
    return getAccountDisplayName(account, userKey);
  };

  return {
    account,
    transactions,
    // payments,
    isLoading,
    isLoadingTransactions,
    handleAddTransaction,
    getUserName,
    isPending,
  };
}
