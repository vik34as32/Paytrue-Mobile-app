import React, { memo, useRef } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type NativeSyntheticEvent,
  type TextInputKeyPressEventData,
} from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
}

const OtpInputComponent = ({ value, onChange, length = 6 }: OtpInputProps) => {
  const inputs = useRef<Array<TextInput | null>>([]);
  const digits = value.padEnd(length, ' ').slice(0, length).split('');

  const updateAt = (index: number, char: string) => {
    const next = digits.map((digit, i) => (i === index ? char : digit.trim()));
    const joined = next.join('').replace(/\s/g, '').slice(0, length);
    onChange(joined);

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
          onChangeText={text => updateAt(index, text.replace(/\D/g, '').slice(-1))}
          onKeyPress={event => onKeyPress(index, event)}
          keyboardType="number-pad"
          maxLength={1}
          style={[styles.box, digits[index].trim() ? styles.filled : null]}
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
  filled: {
    borderColor: Colors.dmtPrimary,
    backgroundColor: Colors.softBlue,
  },
});

export const OtpInput = memo(OtpInputComponent);
