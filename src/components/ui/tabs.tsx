import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { cn } from '@/lib';

type Tab = {
  key: string;
  label: string;
};

type TabsProps = {
  tabs: Tab[];
  onChange?: (key: string) => void;
};

export function Tabs({ tabs, onChange }: TabsProps) {
  const [active, setActive] = useState(tabs[0].key);

  const handlePress = (key: string) => {
    setActive(key);
    onChange?.(key);
  };

  return (
    <View className="w-full">
      <View className="flex-row">
        {tabs.map((tab, i) => (
          <Pressable
            key={tab.key}
            onPress={() => handlePress(tab.key, i)}
            className={cn('flex-1 items-center py-3 rounded-xl', {
              'bg-white shadow-xs border border-gray-200 drop-shadow':
                active === tab.key,
            })}
          >
            <Text
              className={cn(
                'font-medium transition-all',
                active === tab.key ? 'text-black' : 'text-gray-400'
              )}
            >
              {tab.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
