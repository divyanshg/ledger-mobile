import { ActivityIndicator, View } from 'react-native';

import { BaseView } from './base-view';
import ScreenHeader from './screen-header';
import { Text } from './text';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <View className="flex-1 items-center justify-center py-12 text-center">
      <ActivityIndicator />
      <Text className="text-muted-foreground">{message}</Text>
    </View>
  );
}

export function LoadingScreen({ message = 'Loading...' }: LoadingStateProps) {
  return (
    <BaseView>
      <ScreenHeader title="" />
      <LoadingState message={message} />
    </BaseView>
  );
}
