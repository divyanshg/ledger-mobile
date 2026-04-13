import { CheckCircle, ChevronDown, Circle, UserCog } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { Modal, Text, useModal } from '@/components/ui';
import { useRoles } from '@/lib/providers/roles-provider';
import { type UserProfile } from '@/types';

const ROLE_LABELS: Record<string, string> = {
  ADMIN: 'Admin',
  USER: 'User',
  SUPER_ADMIN: 'Super Admin',
  DISTRIBUTOR: 'Distributor',
  REFERRAL_PARTNER: 'Referral Partner',
};

function getRoleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role.charAt(0) + role.slice(1).toLowerCase();
}

/** Trigger button — shows the current active profile label. */
export function ProfileSwitcherTrigger() {
  const { profiles, activeProfile } = useRoles();
  const { present, ref } = useModal();

  // Only render when the user has more than one profile
  if (profiles.length <= 1) return null;

  return (
    <>
      <ProfileSwitcherModal ref={ref} />
      <Pressable
        onPress={present}
        className="h-8 flex-row items-center gap-2 bg-transparent px-4"
        accessibilityRole="button"
        accessibilityLabel="Switch profile"
      >
        <UserCog size={20} color="#fff" />
        {/* <View className="flex-1">
          <Text className="text-xs text-gray-500">Active Profile</Text>
          <Text className="text-base font-semibold text-gray-900">
            {activeProfile ? activeProfile.name : '—'}
          </Text>
          {activeProfile && (
            <Text className="text-xs text-gray-400">
              {getRoleLabel(activeProfile.role.name)}
            </Text>
          )}
        </View> */}
        <Text className="text-sm text-white">
          {activeProfile ? activeProfile.name : 'Switch'}
        </Text>
        <ChevronDown size={20} color="#fff" />
      </Pressable>
    </>
  );
}

/** Bottom-sheet modal listing all available profiles. */
const ProfileSwitcherModal = React.forwardRef<
  React.ComponentRef<typeof Modal>,
  object
>((_props, ref) => {
  const { profiles, activeProfile, setActiveProfile } = useRoles();
  const modal = useModal();

  // Forward the external ref so the trigger can open this modal
  React.useImperativeHandle(ref, () => modal.ref.current as any);

  function handleSelect(profile: UserProfile) {
    setActiveProfile(profile);
    modal.dismiss();
  }

  return (
    <Modal ref={modal.ref} title="Switch Profile" snapPoints={['40%']}>
      <View className="px-4 pb-6">
        {profiles.map((profile) => {
          const isActive = profile.id === activeProfile?.id;
          return (
            <Pressable
              key={profile.id}
              onPress={() => handleSelect(profile)}
              className={`mb-3 flex-row items-center rounded-xl border p-4 ${isActive
                ? 'border-brand-blue bg-blue-50'
                : 'border-gray-200 bg-white'
                }`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
              accessibilityLabel={profile.name}
            >
              <View className="flex-1">
                <Text
                  className={`text-base font-semibold ${isActive ? 'text-brand-blue' : 'text-gray-900'
                    }`}
                >
                  {profile.name}
                </Text>
                <Text className="text-xs text-gray-500">
                  {getRoleLabel(profile.role.name)}
                </Text>
              </View>
              {isActive ? (
                <CheckCircle size={20} color="#3B82F6" />
              ) : (
                <Circle size={20} color="#9CA3AF" />
              )}
            </Pressable>
          );
        })}
      </View>
    </Modal>
  );
});

ProfileSwitcherModal.displayName = 'ProfileSwitcherModal';
