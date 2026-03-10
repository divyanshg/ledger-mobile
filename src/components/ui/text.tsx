import React from 'react';
import type { TextProps, TextStyle } from 'react-native';
import { I18nManager, StyleSheet, Text as NNText } from 'react-native';
import { twMerge } from 'tailwind-merge';

import type { TxKeyPath } from '@/lib/i18n';
import { translate } from '@/lib/i18n';
import type { FontSizeKey } from '@/lib/responsive';
import { getFontSize } from '@/lib/responsive';

interface Props extends TextProps {
  className?: string;
  tx?: TxKeyPath;
  /**
   * Responsive font size key. Uses predefined responsive sizes.
   * @default 'base'
   */
  size?: FontSizeKey;
  /**
   * Custom responsive font size (overrides size prop)
   */
  fontSize?: number;
}

export const Text = ({
  className = '',
  style,
  tx,
  children,
  size = 'base',
  fontSize,
  allowFontScaling = true,
  ...props
}: Props) => {
  const textStyle = React.useMemo(
    () => twMerge('text-black dark:text-white font-inter', className),
    [className]
  );

  const nStyle = React.useMemo(() => {
    const responsiveFontSize = fontSize ?? getFontSize(size);

    // Only set fontSize in style, let className handle everything else
    // User's style prop can override both className and responsive fontSize
    return StyleSheet.flatten([
      {
        writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
      },
      {
        fontSize: responsiveFontSize,
      },
      style, // User style has highest priority
    ]) as TextStyle;
  }, [style, size, fontSize]);

  return (
    <NNText
      className={textStyle}
      style={nStyle}
      allowFontScaling={allowFontScaling}
      {...props}
    >
      {tx ? translate(tx) : children}
    </NNText>
  );
};
