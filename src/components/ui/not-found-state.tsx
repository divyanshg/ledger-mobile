import { ActivityIndicator, View } from 'react-native';

import { BaseView } from './base-view';
import ScreenHeader from './screen-header';
import { Text } from './text';

interface NotFoundStateProps {
  message?: string;
}

export function NotFoundState({ message = 'Loading...' }: NotFoundStateProps) {
  return (
    <BaseView>
      <ScreenHeader title="" />
      <View className="flex-1 items-center justify-center py-12 text-center">
        {/* <ActivityIndicator /> */}
        <Text className="text-muted-foreground">{message}</Text>
      </View>
    </BaseView>
  );
}
