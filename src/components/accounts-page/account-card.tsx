/* eslint-disable max-lines-per-function */
import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import ImageViewing from 'react-native-image-viewing';

import { type Account } from '@/api/accounts';
import { cn, formatAmount } from '@/lib';
import { useAuth } from '@/lib/auth';
import { useRoles } from '@/lib/providers/roles-provider';
import { getAccountDisplayName } from '@/lib/utils/account-name';

import { Image, Text } from '../ui';

function getInitials(
  firstName?: string | null,
  lastName?: string | null,
  displayName?: string | null
): string {
  if (displayName) {
    const parts = displayName.trim().split(/\s+/);
    const first = parts[0]?.charAt(0)?.toUpperCase() || '';
    const last =
      parts.length > 1 ? parts[parts.length - 1]?.charAt(0)?.toUpperCase() : '';
    return first + last || '?';
  }
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return first + last || '?';
}

function AccountAvatar({
  profilePictureUrl,
  firstName,
  lastName,
  displayName,
  onViewImage,
}: {
  profilePictureUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  onViewImage?: () => void;
}) {
  if (profilePictureUrl) {
    return (
      <Pressable onPress={onViewImage}>
        <Image
          source={{ uri: profilePictureUrl }}
          style={{ width: 40, height: 40 }}
          className="size-10 rounded-full"
          contentFit="cover"
          transition={200}
        />
      </Pressable>
    );
  }

  return (
    <Text className="text-lg font-bold text-stone-500">
      {getInitials(firstName, lastName, displayName)}
    </Text>
  );
}

function Header({
  account,
  onViewImage,
}: {
  account: Partial<Account>;
  onViewImage?: () => void;
}) {
  const { activeRole } = useRoles();
  const userKey = activeRole === 'USER' ? 'admin' : 'user';
  const person = account[userKey];
  const isDeleted = !person;
  const displayName = isDeleted
    ? 'Deleted User'
    : getAccountDisplayName(account, userKey);

  const counterpartyRole = person?.roles?.[0] ?? userKey;

  return (
    <View className="flex w-full flex-row items-center">
      {/* Left section - Account details (takes remaining space) */}
      <View className="flex flex-1 flex-row items-center gap-3">
        <View className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-stone-200">
          <AccountAvatar
            profilePictureUrl={person?.profilePictureUrl}
            firstName={person?.firstName}
            lastName={person?.lastName}
            displayName={isDeleted ? null : displayName}
            onViewImage={person?.profilePictureUrl ? onViewImage : undefined}
          />
        </View>
        <View className="flex-1 pr-3">
          <View className="flex-row items-center gap-2">
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              className="text-xl font-bold"
            >
              {displayName}
            </Text>
          </View>
          {/* <View
            className={`mb-1 self-start rounded px-1.5 py-0.5 ${counterpartyRole === 'ADMIN' ? 'bg-violet-100' : 'bg-sky-100'}`}
          >
            <Text
              className={`text-[7px] font-medium uppercase ${counterpartyRole === 'ADMIN' ? 'text-violet-600' : 'text-sky-600'}`}
            >
              {counterpartyRole}
            </Text>
          </View> */}
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            className="-mt-1 text-gray-600"
          >
            {account[userKey]?.authIds[0]?.identifier}
          </Text>
        </View>
      </View>

      {/* Right section - Balance (fixed width, right-aligned) */}
      <View className="shrink-0 items-end">
        <Text className="!text-sm font-medium text-gray-900">Balance due</Text>
        <Text
          className={cn('text-lg font-bold', {
            'text-emerald-600': account.balance && Number(account.balance) > 0,
            'text-red-600': account.balance && Number(account.balance) < 0,
          })}
        >
          {account.balance && Number(account.balance) > 0
            ? `+${formatAmount(account.balance)}`
            : account.balance && Number(account.balance) < 0
              ? `−${formatAmount(Math.abs(Number(account.balance)))}`
              : formatAmount(account.balance!)}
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
        <Text
          className={cn('text-lg font-semibold', {
            'text-emerald-600': account.balance && Number(account.balance) > 0,
            'text-red-600': account.balance && Number(account.balance) < 0,
          })}
        >
          {account.balance && Number(account.balance) > 0
            ? `+${formatAmount(account.balance)}`
            : account.balance && Number(account.balance) < 0
              ? `−${formatAmount(Math.abs(Number(account.balance)))}`
              : formatAmount(account.balance!)}
        </Text>
      </View>
      {/* <View className="flex-1">
        <Text className="font-medium text-gray-700">No. of Transactions</Text>
        <Text className="text-lg font-semibold text-gray-900">
          {account._count?.transactions!}
        </Text>
      </View> */}
    </View>
  );
}

export default function AccountCard(account: Account) {
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const { activeRole } = useRoles();
  const token = useAuth.use.token();
  const userKey = activeRole === 'USER' ? 'admin' : 'user';
  const person = account[userKey];
  const profilePictureUrl = person?.profilePictureUrl;
  const images = profilePictureUrl
    ? [
      {
        uri: profilePictureUrl,
        ...(token?.access && profilePictureUrl.includes('/upload/file/')
          ? { headers: { Authorization: `Bearer ${token.access}` } }
          : {}),
      },
    ]
    : [];

  return (
    <>
      <Link href={`/accounts/${account.id}`} className="w-full">
        <View
          className={
            'flex w-full flex-col gap-6 border-b border-gray-100 bg-white px-2 py-1.5'
          }
        >
          <Header
            account={account}
            onViewImage={() => setIsViewerVisible(true)}
          />
          {/* <Content {...account} /> */}
        </View>
      </Link>

      {/* WhatsApp-style full-screen image viewer */}
      <ImageViewing
        images={images}
        imageIndex={0}
        visible={isViewerVisible}
        onRequestClose={() => setIsViewerVisible(false)}
        backgroundColor="rgba(0, 0, 0, 0.95)"
        swipeToCloseEnabled={true}
        doubleTapToZoomEnabled={true}
      />
    </>
  );
}
