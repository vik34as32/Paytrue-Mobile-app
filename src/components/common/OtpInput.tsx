import React, { memo, useRef } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type TextInputKeyPressEventData,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  error?: boolean;
  accentColor?: string;
  focusBackgroundColor?: string;
}

const OtpInputComponent = ({
  value,
  onChange,
  length = APP_CONFIG.OTP_LENGTH,
  error,
  accentColor = Colors.primary,
  focusBackgroundColor = Colors.softBlue,
}: OtpInputProps) => {
  const inputs = useRef<Array<TextInput | null>>([]);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const applyValue = (next: string) => {
    onChange(next.replace(/\D/g, '').slice(0, length));
  };

  const updateAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (cleaned.length > 1) {
      // Paste support into any box
      applyValue(cleaned);
      const focusIndex = Math.min(cleaned.length, length) - 1;
      inputs.current[Math.max(focusIndex, 0)]?.focus();
      return;
    }

    const char = cleaned.slice(-1);
    const next = digits.map((digit, i) => (i === index ? char || ' ' : digit));
    const joined = next.join('').replace(/\s/g, '');
    applyValue(joined);

    if (char && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const onKeyPress = (
    index: number,
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (event.nativeEvent.key === 'Backspace' && !digits[index].trim() && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, index) => (
        <TextInput
          key={`otp-${index}`}
          ref={ref => {
            inputs.current[index] = ref;
          }}
          value={digits[index].trim()}
          onChangeText={text => updateAt(index, text)}
          onKeyPress={event => onKeyPress(index, event)}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          importantForAutofill="yes"
          maxLength={index === 0 ? length : 1}
          autoFocus={index === 0}
          accessibilityLabel={`OTP digit ${index + 1} of ${length}`}
          placeholder="•"
          placeholderTextColor={Colors.authMuted}
          style={[
            styles.box,
            digits[index].trim()
              ? {
                  borderColor: accentColor,
                  backgroundColor: focusBackgroundColor,
                }
              : null,
            index === value.length && !error
              ? { borderColor: accentColor }
              : null,
            error ? styles.error : null,
          ]}
          selectTextOnFocus
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  box: {
    flex: 1,
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    textAlign: 'center',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  error: {
    borderColor: Colors.danger,
  },
});

export const OtpInput = memo(OtpInputComponent);
