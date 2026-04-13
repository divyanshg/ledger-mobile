/* eslint-disable max-lines-per-function */
import React, { useEffect, useRef, useState } from 'react';
import { I18nManager, StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/components/ui/text';
import { cn } from '@/lib/utils';

interface OtpInputProps {
  length?: number;
  onChangeOtp: (otp: string) => void;
  containerClassName?: string;
  boxClassName?: string;
  activeBoxClassName?: string;
  testID?: string;
  // React Hook Form props
  value?: string;
  error?: string;
}

export const OtpInput = ({
  length = 6,
  onChangeOtp,
  containerClassName,
  boxClassName,
  activeBoxClassName,
  testID,
  value = '',
  error,
}: OtpInputProps) => {
  const [otp, setOtp] = useState<string[]>(Array(length).fill(''));
  const [activeIndex, setActiveIndex] = useState(0);
  const inputsRef = useRef<(TextInput | null)[]>([]);

  // Sync with external value (from React Hook Form)
  useEffect(() => {
    if (value !== undefined) {
      const otpArray = value.split('').slice(0, length);
      const paddedOtp = [
        ...otpArray,
        ...Array(length - otpArray.length).fill(''),
      ];
      setOtp(paddedOtp);
    }
  }, [value, length]);

  const handleChange = (text: string, index: number) => {
    if (!/^\d*$/.test(text)) return;

    // Autofill / paste — spread all digits across boxes
    if (text.length > 1) {
      const digits = text.slice(0, length).split('');
      const newOtp = [...digits, ...Array(length - digits.length).fill('')];
      setOtp(newOtp);
      onChangeOtp(newOtp.join(''));
      const nextIndex = Math.min(digits.length, length - 1);
      inputsRef.current[nextIndex]?.focus();
      setActiveIndex(nextIndex);
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = text[0] ?? '';
    setOtp(newOtp);

    const otpString = newOtp.join('');
    onChangeOtp(otpString);

    // Move to next input
    if (text && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
      setActiveIndex(index + 1);
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
      setActiveIndex(index - 1);
    }
  };

  const handleFocus = (index: number) => {
    setActiveIndex(index);
  };

  return (
    <View>
      <View
        className={cn('flex-row justify-between gap-[8px]', containerClassName)}
        testID={testID}
      >
        {Array.from({ length }).map((_, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputsRef.current[index] = ref) as any}
            value={otp[index]}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => handleFocus(index)}
            keyboardType="number-pad"
            maxLength={index === 0 ? length : 1}
            textContentType="oneTimeCode"
            autoComplete={index === 0 ? 'sms-otp' : 'off'}
            className={cn(
              'w-[52px] h-[48px] rounded-[12px] text-center text-lg font-regular border-[2px] bg-brand-bg',
              boxClassName,
              error
                ? 'border-brand-error'
                : activeIndex === index
                  ? (activeBoxClassName ?? 'border-brand-primary')
                  : 'border-brand-secondary'
            )}
            style={StyleSheet.flatten([
              {
                writingDirection: I18nManager.isRTL ? 'rtl' : 'ltr',
                textAlign: 'center',
                padding: 0,
                paddingBottom: 8,
                includeFontPadding: false,
              },
            ])}
          />
        ))}
      </View>

      {error && (
        <Text
          testID={testID ? `${testID}-error` : undefined}
          className="text-brand-error mt-[8px] text-[14px]"
        >
          {error}
        </Text>
      )}
    </View>
  );
};
