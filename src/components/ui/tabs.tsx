import React, { createContext, useContext, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { cn } from '@/lib';

import Premium from '../premium';
import { Text } from './text';

// 1. Context for internal state
type TabsContextType = {
  active: string;
  setActive: (key: string) => void;
};

const TabsContext = createContext<TabsContextType | undefined>(undefined);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error('Tabs components must be wrapped in <Tabs />');
  return context;
}

// 2. Main Root Component
export function Tabs({
  children,
  defaultValue,
  value,
  onValueChange,
}: {
  children: React.ReactNode;
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  const [activeState, setActiveState] = useState(defaultValue || '');

  const active = value ?? activeState;

  const setActive = (val: string) => {
    if (value === undefined) setActiveState(val);
    onValueChange?.(val);
  };

  return (
    <TabsContext.Provider value={{ active, setActive }}>
      <View className="w-full">{children}</View>
    </TabsContext.Provider>
  );
}

// 3. List Wrapper (handles scrolling vs fixed)
type TabsListProps = {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
};

Tabs.List = function TabsList({
  children,
  scrollable,
  className,
}: TabsListProps) {
  if (scrollable) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName={cn('px-4 gap-x-1', className)}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View className="px-4">
      <View className="flex-row">{children}</View>
    </View>
  );
};

// 4. Trigger Component (the individual tab)
type TabsTriggerProps = {
  value: string;
  label: string;
  isPremium?: boolean;
  scrollable?: boolean;
  className?: string | ((isActive: boolean) => string);
  labelClassName?: string | ((isActive: boolean) => string);
  activeClassName?: string;
  inactiveClassName?: string;
  activeLabelClassName?: string;
  inactiveLabelClassName?: string;
};

Tabs.Trigger = function TabsTrigger({
  value,
  label,
  isPremium,
  scrollable,
  className,
  labelClassName,
  activeClassName,
  inactiveClassName,
  activeLabelClassName,
  inactiveLabelClassName,
}: TabsTriggerProps) {
  const { active, setActive } = useTabs();
  const isActive = active === value;

  const resolvedClassName =
    typeof className === 'function' ? className(isActive) : className;
  const resolvedLabelClassName =
    typeof labelClassName === 'function'
      ? labelClassName(isActive)
      : labelClassName;

  const content = (
    <Pressable
      onPress={() => setActive(value)}
      className={cn(
        'items-center py-1.5 rounded-full',
        scrollable ? 'px-4' : 'flex-1',
        isActive
          ? activeClassName ||
          'bg-white shadow-xs border border-gray-200 drop-shadow'
          : inactiveClassName,
        resolvedClassName
      )}
    >
      <Text
        className={cn(
          'transition-all',
          isActive
            ? activeLabelClassName || 'text-brand-blue font-bold'
            : inactiveLabelClassName || 'text-white',
          resolvedLabelClassName
        )}
      >
        {label}
      </Text>
    </Pressable>
  );

  return isPremium ? <Premium>{content}</Premium> : content;
};
