import { PencilIcon } from 'lucide-react-native';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';

import { type Account } from '@/api/accounts';
import { formatAmount, formatAmountFull } from '@/lib/utils';
import { getAccountRealName } from '@/lib/utils/account-name';

import { Image, Text } from '../ui';
import { BackBtn } from '../ui/screen-header/back-btn';
import { EditDisplayNameModal } from './edit-display-name-modal';

function getInitials(
  firstName?: string | null,
  lastName?: string | null
): string {
  const first = firstName?.charAt(0)?.toUpperCase() || '';
  const last = lastName?.charAt(0)?.toUpperCase() || '';
  return first + last || '?';
}

function AccountAvatar({
  profilePictureUrl,
  firstName,
  lastName,
}: {
  profilePictureUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
}) {
  if (profilePictureUrl) {
    return (
      <Image
        source={{ uri: profilePictureUrl }}
        style={{ width: 48, height: 48 }}
        className="size-12 rounded-full"
        contentFit="cover"
        transition={200}
      />
    );
  }

  return (
    <Text className="text-lg font-bold text-white">
      {getInitials(firstName, lastName)}
    </Text>
  );
}

interface AccountInfoCardProps {
  account: Partial<Account>;
  userName: string;
  profilePictureUrl?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  userKey: 'user' | 'admin';
}

function BalanceText({ balance }: { balance?: string }) {
  const formatted =
    Number(balance) > 0
      ? `+${formatAmountFull(balance!)}`
      : Number(balance) < 0
        ? `−${formatAmountFull(Math.abs(Number(balance)))}`
        : formatAmountFull(balance ?? '0');

  return <Text className="font-semibold text-white">{formatted}</Text>;
}

export function AccountInfoCard({
  account,
  userName,
  profilePictureUrl,
  firstName,
  lastName,
  userKey,
}: AccountInfoCardProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const realName = getAccountRealName(account, userKey);
  // Current viewer's own side of the display name
  const currentDisplayName =
    userKey === 'user' ? account.adminDisplayName : account.userDisplayName;

  return (
    <>
      <View className="flex flex-row items-center gap-x-2">
        <View>
          <BackBtn
            backBtnBehaviour={'back'}
            backBtnEnabled={true}
            headerType={'default'}
            darkMode={true}
            onClose={() => { }}
          />
        </View>
        <View>
          <View className="flex flex-col items-start justify-between">
            <View className="flex-row items-center gap-x-2">
              <View className="flex size-12 flex-row items-center justify-center overflow-hidden rounded-full bg-white/20">
                <AccountAvatar
                  profilePictureUrl={profilePictureUrl}
                  firstName={firstName}
                  lastName={lastName}
                />
              </View>
              <Pressable onPress={() => setShowEditModal(true)}>
                <View className="">
                  <View className="flex items-start">
                    <View className="flex-row items-center gap-x-1">
                      <Text className="text-lg font-bold text-white">
                        {userName}
                      </Text>
                      <PencilIcon color={'#fff'} size={14} />
                    </View>
                    <BalanceText balance={account.balance} />
                  </View>
                </View>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {account.id && (
        <EditDisplayNameModal
          visible={showEditModal}
          onClose={() => setShowEditModal(false)}
          accountId={account.id}
          currentDisplayName={currentDisplayName || null}
          realName={realName}
        />
      )}
    </>
  );
}
