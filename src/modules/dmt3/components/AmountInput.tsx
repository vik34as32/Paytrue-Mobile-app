import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { FormField } from '@/modules/dmt/components/FormField';
import { formatINR } from '@/utils/currency';

interface AmountInputProps {
  value: string;
  onChangeText: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  walletBalance?: number;
  label?: string;
}

const AmountInputComponent = ({
  value,
  onChangeText,
  onBlur,
  error,
  walletBalance,
  label = 'Amount',
}: AmountInputProps) => (
  <View>
    <FormField
      label={label}
      placeholder="Enter amount"
      keyboardType="decimal-pad"
      value={value}
      onChangeText={onChangeText}
      onBlur={onBlur}
      error={error}
    />
    {typeof walletBalance === 'number' ? (
      <View style={styles.balanceBox}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceValue}>{formatINR(walletBalance)}</Text>
      </View>
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  balanceBox: {
    backgroundColor: Colors.softBlue,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
  },
  balanceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  balanceValue: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
});

export const AmountInput = memo(AmountInputComponent);
