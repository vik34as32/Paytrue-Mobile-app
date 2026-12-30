import React, { memo } from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import { FontFamily } from '@/constants/typography';

/** Brand split-tone wordmark — Pay (navy) + true (bright blue) */
export const PAYTRUE_NAVY = '#00225F';
export const PAYTRUE_BLUE = '#0076F7';

interface PayTrueWordmarkProps {
  size?: number;
  style?: StyleProp<TextStyle>;
}

const PayTrueWordmarkComponent = ({
  size = 22,
  style,
}: PayTrueWordmarkProps) => (
  <Text
    style={[
      styles.base,
      { fontSize: size, lineHeight: size + 4 },
      style,
    ]}
    accessibilityLabel="Paytrue">
    <Text style={styles.pay}>Pay</Text>
    <Text style={styles.true}>true</Text>
  </Text>
);

const styles = StyleSheet.create({
  base: {
    fontFamily: FontFamily.bold,
  },
  pay: {
    color: PAYTRUE_NAVY,
  },
  true: {
    color: PAYTRUE_BLUE,
  },
});

export const PayTrueWordmark = memo(PayTrueWordmarkComponent);
