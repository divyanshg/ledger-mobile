import { CheckCircle, Circle } from 'lucide-react-native';
import React from 'react';
import { Pressable, View } from 'react-native';

import { type Agent } from '@/api/agents';
import { Text } from '@/components/ui';

function Row({
  label,
  isActive,
  onPress,
}: {
  label: string;
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className={`mb-2 flex-row items-center justify-between rounded-xl border p-3 ${
        isActive ? 'border-brand-blue bg-blue-50' : 'border-gray-200 bg-white'
      }`}
      accessibilityRole="radio"
      accessibilityState={{ checked: isActive }}
    >
      <Text
        className={`text-sm font-medium ${isActive ? 'text-brand-blue' : 'text-gray-900'}`}
      >
        {label}
      </Text>
      {isActive ? (
        <CheckCircle size={18} color="#3B82F6" />
      ) : (
        <Circle size={18} color="#9CA3AF" />
      )}
    </Pressable>
  );
}

// Self-hides when there are no agents to pick from - mirrors
// ProfileSwitcherTrigger/AgentAdminPickerTrigger's "only render when there's
// a real choice" convention.
export default function AgentPicker({
  agents,
  value,
  onChange,
}: {
  agents: Agent[];
  value: string | undefined;
  onChange: (agentUserId: string | undefined) => void;
}) {
  if (agents.length === 0) return null;

  return (
    <View className="mb-6">
      <Text className="mb-2 ml-1 text-sm font-bold uppercase tracking-wider text-gray-600">
        Assign to Agent (Optional)
      </Text>
      <Row
        label="No agent"
        isActive={!value}
        onPress={() => onChange(undefined)}
      />
      {agents.map((agent) => (
        <Row
          key={agent.userId}
          label={[agent.firstName, agent.lastName].filter(Boolean).join(' ')}
          isActive={value === agent.userId}
          onPress={() => onChange(agent.userId)}
        />
      ))}
    </View>
  );
}
