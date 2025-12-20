import { Link } from 'expo-router';
import { User } from 'lucide-react-native';
import { View } from 'react-native';

import { type Account } from '@/api/accounts';
import { cn, formatAmount } from '@/lib';
import { useRoles } from '@/lib/providers/roles-provider';

import RoleGate from '../role-gate';
import { Text } from '../ui';

function Header(account: Partial<Account>) {
  const { roles } = useRoles();
  const userKey = roles[0] === 'USER' ? 'admin' : 'user';

  return (
    <View className="flex w-full flex-row items-start justify-between">
      <View className="flex flex-row gap-3">
        <View className="flex size-12 items-center justify-center rounded-lg bg-blue-600">
          <User className="size-12 text-white" />
        </View>
        <View>
          <Text className="text-xl font-semibold">
            {account[userKey]?.firstName} {account[userKey]?.middleName}{' '}
            {account[userKey]?.lastName}
          </Text>
        </View>
      </View>
      <View
        className={cn('rounded p-0.5 px-2', {
          'bg-emerald-600': account.isActive,
          'bg-red-600': !account.isActive,
        })}
      >
        <Text className="text-sm font-medium text-white">
          {account.isActive ? 'Active' : 'In-Active'}
        </Text>
      </View>
    </View>
  );
}

function Content(account: Partial<Account>) {
  return (
    <View className="flex flex-row items-center justify-between">
      <View className="flex-1">
        <Text className="font-medium text-gray-700">Balance due</Text>
        <RoleGate allowRoles={['ADMIN']}>
          <Text
            className={cn('text-lg font-semibold', {
              'text-emerald-600':
                account.balance && Number(-account.balance) > 0,
              'text-red-600': account.balance && Number(-account.balance) < 0,
            })}
          >
            {formatAmount(-account.balance!)}
          </Text>
        </RoleGate>
        <RoleGate allowRoles={['USER']}>
          <Text
            className={cn('text-lg font-semibold', {
              'text-emerald-600':
                account.balance && Number(account.balance) > 0,
              'text-red-600': account.balance && Number(account.balance) < 0,
            })}
          >
            {formatAmount(account.balance!)}
          </Text>
        </RoleGate>
      </View>
      <View className="flex-1">
        <Text className="font-medium text-gray-700">No. of Transactions</Text>
        <Text className="text-lg font-semibold text-gray-900">
          {account._count?.transactions!}
        </Text>
      </View>
    </View>
  );
}

export default function AccountCard(account: Account) {
  return (
    <Link href={`/accounts/${account.id}`} className="mb-4">
      <View
        className={
          'flex flex-col gap-6 rounded-xl border border-gray-200 bg-white p-4 py-6 drop-shadow-sm'
        }
      >
        <Header {...account} />
        <Content {...account} />
      </View>
    </Link>
  );
}
