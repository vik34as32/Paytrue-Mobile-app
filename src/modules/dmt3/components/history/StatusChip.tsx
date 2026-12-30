import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FontFamily } from '@/constants/typography';
import { Radius, Spacing } from '@/constants/spacing';
import { resolveTxnVisualStatus } from '@/modules/dmt/components/transactionDetail/detailHelpers';

interface StatusChipProps {
  status: string;
}

const CHIP_THEME = {
  SUCCESS: { background: '#DCFCE7', color: '#16A34A', label: 'SUCCESS' },
  FAILED: { background: '#FEE2E2', color: '#DC2626', label: 'FAILED' },
  PENDING: { background: '#FFEDD5', color: '#EA580C', label: 'PENDING' },
  REFUNDED: { background: '#EDE9FE', color: '#7C3AED', label: 'REFUNDED' },
  REVERSED: { background: '#FEF3C7', color: '#D97706', label: 'REVERSED' },
} as const;

const StatusChipComponent = ({ status }: StatusChipProps) => {
  const visual = resolveTxnVisualStatus(status);
  const theme = CHIP_THEME[visual] || CHIP_THEME.PENDING;

  return (
    <View style={[styles.chip, { backgroundColor: theme.background }]}>
      <Text style={[styles.text, { color: theme.color }]}>{theme.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
  },
  text: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    letterSpacing: 0.5,
  },
});

export const StatusChip = memo(StatusChipComponent);
