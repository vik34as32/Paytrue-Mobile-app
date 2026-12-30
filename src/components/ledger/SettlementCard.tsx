import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { AmountRow } from '@/components/ledger/AmountRow';
import type { LedgerSettlementRow } from '@/components/ledger/types';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SettlementCardProps {
  rows: LedgerSettlementRow[];
  theme: LedgerTheme;
}

const SettlementCardComponent = ({ rows, theme }: SettlementCardProps) => (
  <Animated.View
    entering={FadeInUp.delay(100).duration(320)}
    style={[
      styles.card,
      Shadow.soft,
      {
        backgroundColor: theme.surfaceElevated,
        borderColor: theme.border,
      },
    ]}>
    <Text style={[styles.title, { color: theme.heading }]}>
      Settlement Details
    </Text>
    {rows.map(row => (
      <AmountRow
        key={row.id}
        label={row.label}
        amount={row.value}
        theme={theme}
        highlight={row.highlight}
        muted={row.muted}
      />
    ))}
    <View style={[styles.hint, { backgroundColor: theme.successBg }]}>
      <Text style={[styles.hintText, { color: theme.successDark }]}>
        Net Settlement is highlighted for quick verification
      </Text>
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    marginBottom: Spacing.md,
  },
  hint: {
    marginTop: Spacing.md,
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  hintText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});

export const SettlementCard = memo(SettlementCardComponent);
