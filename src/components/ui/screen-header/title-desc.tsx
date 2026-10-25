import * as React from 'react';

import { Text, View } from '@/components/ui';
import { cn } from '@/lib';

type Props = {
  title: string;
  desc?: string;
  headerType?: string;
  darkMode?: boolean;
};
export const TitleDesc = ({ title, desc, headerType, darkMode }: Props) => {
  const titleColor =
    headerType === 'error'
      ? 'text-brand-error'
      : !darkMode
        ? 'text-black'
        : 'text-white';

  return (
    <View>
      {title.length > 0 && (
        <View className="flex-col items-start justify-start gap-y-[6px]">
          <Text
            size="xl"
            className={cn('font-bold text-start', titleColor)}
            numberOfLines={2}
            testID={title.toLowerCase().replaceAll(' ', '-') + '-screen-header'}
          >
            {title}
          </Text>
          {desc ? (
            <Text size="md" className={cn('text-start', titleColor)}>
              {desc}
            </Text>
          ) : null}
        </View>
      )}
    </View>
  );
};
