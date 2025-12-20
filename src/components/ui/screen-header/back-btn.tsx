import { useNavigation, useRouter } from 'expo-router';
import { ArrowLeft, X } from 'lucide-react-native';
import * as React from 'react';

import { Pressable, View } from '@/components/ui';

type Props = {
  darkMode?: boolean;
  backBtnBehaviour?: 'back' | 'close'; // Determines icon type
  backBtnEnabled?: boolean;
  onClose?: () => void; // Custom close handler
  headerType?: 'default' | 'error'; // Changes icon and title color
};
export const BackBtn = ({
  backBtnBehaviour,
  backBtnEnabled,
  darkMode,
  onClose,
  headerType,
}: Props) => {
  const navigation = useNavigation();
  const router = useRouter();

  const showBackBtn = navigation.canGoBack()
    ? backBtnEnabled
    : backBtnBehaviour === 'back'
      ? false
      : true;

  const handleBack = () => {
    if (backBtnBehaviour === 'close') {
      // Close functionality - navigate to root or specific screen
      if (onClose) {
        onClose();
      } else {
        router.dismiss();
        // Default close behavior - navigate to root of the stack
        // navigation.getParent()?.goBack();
      }
    } else {
      // Default back functionality
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  };

  const IconComponent = backBtnBehaviour === 'back' ? ArrowLeft : X;
  const iconColor =
    headerType === 'error'
      ? 'text-red-600'
      : !darkMode
        ? 'text-gray-900'
        : 'text-white';

  if (!showBackBtn) return null;

  return (
    <View className="flex-row items-center justify-center">
      <Pressable onPress={handleBack}>
        <IconComponent size={24} className={iconColor} />
      </Pressable>
    </View>
  );
};
