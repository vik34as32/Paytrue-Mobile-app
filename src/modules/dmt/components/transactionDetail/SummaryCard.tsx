import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { FontFamily } from '@/constants/typography';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { DETAIL_COLORS } from '@/modules/dmt/components/transactionDetail/detailHelpers';
import { formatINR } from '@/utils/currency';

interface SummaryCardProps {
  amount: number;
  charge: number;
  gst: number;
  totalDebited: number;
  balanceBefore: number;
  balanceAfter: number;
  delay?: number;
}

interface SummaryLineProps {
  label: string;
  value: string;
  bold?: boolean;
  accent?: boolean;
  muted?: boolean;
}

const SummaryLine = ({
  label,
  value,
  bold,
  accent,
  muted,
}: SummaryLineProps) => (
  <View style={styles.line}>
    <Text style={[styles.lineLabel, muted && styles.muted]}>{label}</Text>
    <Text
      style={[
        styles.lineValue,
        bold && styles.lineValueBold,
        accent && styles.lineValueAccent,
        muted && styles.muted,
      ]}>
      {value}
    </Text>
  </View>
);

const SummaryCardComponent = ({
  amount,
  charge,
  gst,
  totalDebited,
  balanceBefore,
  balanceAfter,
  delay = 0,
}: SummaryCardProps) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(420)}
    style={styles.card}>
    <Text style={styles.title}>Payment Summary</Text>

    <SummaryLine label="Transfer Amount" value={formatINR(amount)} />
    <SummaryLine label="Charge" value={formatINR(charge)} muted />
    <SummaryLine label="GST" value={formatINR(gst)} muted />

    <View style={styles.divider} />

    <SummaryLine
      label="Total Debited"
      value={formatINR(totalDebited)}
      bold
      accent
    />

    <View style={styles.divider} />

    <SummaryLine
      label="Wallet Balance Before"
      value={formatINR(balanceBefore)}
      muted
    />
    <SummaryLine
      label="Wallet Balance After"
      value={formatINR(balanceAfter)}
      bold
    />
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: DETAIL_COLORS.card,
    borderRadius: Radius['3xl'],
    padding: Spacing.xl,
    ...Shadow.soft,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: DETAIL_COLORS.text,
    marginBottom: Spacing.lg,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: Spacing.md,
  },
  lineLabel: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: DETAIL_COLORS.secondary,
  },
  lineValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 16,
    color: DETAIL_COLORS.text,
  },
  lineValueBold: {
    fontFamily: FontFamily.bold,
    fontSize: 17,
  },
  lineValueAccent: {
    color: DETAIL_COLORS.primary,
  },
  muted: {
    color: DETAIL_COLORS.secondary,
    fontFamily: FontFamily.medium,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: DETAIL_COLORS.border,
    marginVertical: Spacing.sm,
  },
});

export const SummaryCard = memo(SummaryCardComponent);
