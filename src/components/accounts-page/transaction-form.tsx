import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { TransactionTypeEnum } from '@/types';

import { Button } from '../ui';

export const TransactionFormBtns = ({ accountId }: { accountId: string }) => {
  const router = useRouter();

  const handleNavigate = (txnType: TransactionTypeEnum) => {
    router.navigate({
      pathname: `/add-transaction/[aid]`,
      params: {
        id: accountId,
        txnType,
      } as any,
    });
  };
  return (
    <View className="flex flex-row items-center justify-between gap-x-4">
      <Button
        label="Payment"
        desc="(You Get)"
        className="h-14 flex-1 rounded-xl bg-emerald-600"
        variant="default"
        textClassName="font-bold text-lg"
        onPress={() => handleNavigate(TransactionTypeEnum.PAYMENT)}
      />
      <Button
        label="Purchase"
        desc="(You Give)"
        className="h-14 flex-1 rounded-xl bg-red-700"
        variant="default"
        textClassName="font-bold text-lg"
        onPress={() => handleNavigate(TransactionTypeEnum.PURCHASE)}
      />
    </View>
  );
};
