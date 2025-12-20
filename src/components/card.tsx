import React from 'react';

import { View } from '@/components/ui';
import { cn } from '@/lib';

export const Card = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <View
      className={cn(
        'flex-1 rounded-xl border border-gray-200 bg-white p-4 drop-shadow-sm',
        className
      )}
    >
      {children}
    </View>
  );
};
