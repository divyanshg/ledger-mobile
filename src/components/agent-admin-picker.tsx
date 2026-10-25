import {
  Building2,
  CheckCircle,
  ChevronDown,
  Circle,
} from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { type MyAdmin } from '@/api/agents';
import { Modal, Text, useModal } from '@/components/ui';
import { useRoles } from '@/lib/providers/roles-provider';

/**
 * Trigger + modal for picking which admin an AGENT profile is currently
 * acting for, when linked to more than one. Separate from
 * ProfileSwitcherTrigger (that picks a ROLE) - this picks a parent-scope
 * within the AGENT role, which the DB allows but a single Profile row
 * can't represent (see AgentLink's schema comment).
 */
export function AgentAdminPickerTrigger() {
  const { agentAdmins, activeAgentAdmin } = useRoles();
  const { present, ref } = useModal();

  // Only render when this agent works for more than one admin
  if (agentAdmins.length <= 1) return null;

  return (
    <>
      <AgentAdminPickerModal ref={ref} />
      <Pressable
        onPress={present}
        className="h-8 flex-row items-center gap-2 bg-transparent px-4"
        accessibilityRole="button"
        accessibilityLabel="Switch admin"
      >
        <Building2 size={20} color="#fff" />
        <Text className="text-sm text-white">
          {activeAgentAdmin ? activeAgentAdmin.name : 'Switch'}
        </Text>
        <ChevronDown size={20} color="#fff" />
      </Pressable>
    </>
  );
}

const AgentAdminPickerModal = React.forwardRef<
  React.ComponentRef<typeof Modal>,
  object
>((_props, ref) => {
  const { agentAdmins, activeAgentAdmin, setActiveAgentAdmin } = useRoles();
  const modal = useModal();

  React.useImperativeHandle(ref, () => modal.ref.current as any);

  function handleSelect(admin: MyAdmin) {
    setActiveAgentAdmin(admin);
  }

  return (
    <Modal ref={modal.ref} title="Switch Admin" snapPoints={['40%']}>
      <View className="px-4 pb-6">
        {agentAdmins.map((admin) => {
          const isActive = admin.adminUserId === activeAgentAdmin?.adminUserId;
          return (
            <Pressable
              key={admin.adminUserId}
              onPress={() => handleSelect(admin)}
              className={`mb-3 flex-row items-center rounded-xl border p-4 ${
                isActive
                  ? 'border-brand-blue bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
              accessibilityRole="radio"
              accessibilityState={{ checked: isActive }}
              accessibilityLabel={admin.name}
            >
              <View className="flex-1">
                <Text
                  className={`text-base font-semibold ${
                    isActive ? 'text-brand-blue' : 'text-gray-900'
                  }`}
                >
                  {admin.name}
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

AgentAdminPickerModal.displayName = 'AgentAdminPickerModal';
