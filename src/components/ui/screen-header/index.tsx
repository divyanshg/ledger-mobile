import { View } from 'react-native';

import { cn } from '@/lib/utils';

import { BackBtn } from './back-btn';
import { TitleDesc } from './title-desc';

interface ScreenHeaderProps {
  title: string;
  desc?: string;
  backBtnBehaviour?: 'back' | 'close'; // Determines icon type
  backBtnEnabled?: boolean;
  headerType?: 'default' | 'error'; // Changes icon and title color
  children?: React.ReactNode;
  darkMode?: boolean;
  className?: string; // Additional class names for styling
  onClose?: () => void; // Custom close handler
}

export default function ScreenHeader({
  title,
  desc,
  backBtnBehaviour = 'back',
  backBtnEnabled = true,
  headerType = 'default',
  children,
  darkMode = false,
  className,
  onClose,
}: ScreenHeaderProps) {
  return (
    <View
      className={cn(
        'flex-row items-center justify-start mb-[8px] gap-x-4',
        className
      )}
    >
      {backBtnEnabled && (
        <View className="flex flex-row items-center justify-between">
          <BackBtn
            backBtnBehaviour={backBtnBehaviour}
            backBtnEnabled={backBtnEnabled}
            headerType={headerType}
            darkMode={darkMode}
            onClose={onClose}
          />
        </View>
      )}
      <View className="flex-1 flex-row items-center justify-between">
        <TitleDesc
          title={title}
          desc={desc}
          headerType={headerType}
          darkMode={darkMode}
        />
        {children ? (
          <View className="flex flex-row items-center gap-x-[4px]">
            {children}
          </View>
        ) : (
          <View />
        )}
      </View>
    </View>
  );
}
