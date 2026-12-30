import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { FontFamily, FontSize } from '@/constants/typography';
import { Spacing } from '@/constants/spacing';

interface AmountRowProps {
  label: string;
  amount: string;
  theme: LedgerTheme;
  highlight?: boolean;
  muted?: boolean;
}

const AmountRowComponent = ({
  label,
  amount,
  theme,
  highlight = false,
  muted = false,
}: AmountRowProps) => (
  <View style={styles.row}>
    <Text
      style={[
        styles.label,
        { color: highlight ? theme.successDark : theme.body },
        highlight && styles.labelBold,
      ]}>
      {label}
    </Text>
    <Text
      style={[
        styles.value,
        {
          color: highlight
            ? theme.successDark
            : muted
              ? theme.body
              : theme.heading,
        },
        highlight && styles.valueBold,
      ]}>
      {amount}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  labelBold: {
    fontFamily: FontFamily.semiBold,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  valueBold: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
  },
});

export const AmountRow = memo(AmountRowComponent);
