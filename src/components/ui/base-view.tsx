import React from 'react';
import {
  ScrollView,
  type ScrollViewProps,
  View,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/lib/utils';

import { FocusAwareStatusBar } from './focus-aware-status-bar';

type BaseViewProps = {
  children?: React.ReactNode;
  className?: string;
  scrollable?: boolean;
} & (ViewProps | ScrollViewProps);

export function BaseView({
  children,
  className,
  scrollable = false,
  ...props
}: BaseViewProps) {
  const insets = useSafeAreaInsets();

  const baseClass = cn(
    'flex-1 px-[16px] android:pt-[24px] ios:pt-[16px] min-h-screen min-w-screen bg-gray-50/80',
    className
  );

  const paddingBottom = Math.max(insets.bottom + 20, 16);

  if (scrollable) {
    return (
      <ScrollView
        className={baseClass}
        style={{ paddingBottom }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        {...(props as ScrollViewProps)}
      >
        <FocusAwareStatusBar />
        {children}
      </ScrollView>
    );
  }

  return (
    <View
      className={baseClass}
      style={{ paddingBottom }}
      {...(props as ViewProps)}
    >
      <FocusAwareStatusBar />
      {children}
    </View>
  );
}
