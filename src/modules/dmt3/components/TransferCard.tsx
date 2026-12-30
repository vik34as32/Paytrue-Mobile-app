import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Beneficiary } from '@/modules/dmt3/types';

interface TransferCardProps {
  beneficiary?: Beneficiary | null;
}

const TransferCardComponent = ({ beneficiary }: TransferCardProps) => {
  if (!beneficiary) {
    return null;
  }
  return (
    <View style={styles.card}>
      <Text style={styles.label}>Selected Beneficiary</Text>
      <Text style={styles.name}>{beneficiary.name}</Text>
      <Text style={styles.meta}>
        {beneficiary.bankName} · {beneficiary.accountMasked}
      </Text>
      <Text style={styles.meta}>IFSC · {beneficiary.ifsc || '—'}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadow.soft,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    marginBottom: Spacing.xs,
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  meta: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const TransferCard = memo(TransferCardComponent);
