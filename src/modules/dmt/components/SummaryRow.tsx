import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SummaryRowProps {
  label: string;
  value: string;
  emphasize?: boolean;
}

const SummaryRowComponent = ({ label, value, emphasize }: SummaryRowProps) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={[styles.value, emphasize && styles.emphasize]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    flex: 1,
    paddingRight: Spacing.md,
  },
  value: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
    textAlign: 'right',
    flexShrink: 1,
  },
  emphasize: {
    fontFamily: FontFamily.bold,
    color: Colors.dmtPrimary,
    fontSize: FontSize.lg,
  },
});

export const SummaryRow = memo(SummaryRowComponent);
