import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface TransactionHeaderProps {
  title: string;
  transactionId: string;
  topInset: number;
  theme: LedgerTheme;
  onBack: () => void;
  onShare: () => void;
  rightCopySlot?: React.ReactNode;
}

const TransactionHeaderComponent = ({
  title,
  transactionId,
  topInset,
  theme,
  onBack,
  onShare,
  rightCopySlot,
}: TransactionHeaderProps) => (
  <View
    style={[
      styles.root,
      {
        paddingTop: topInset + Spacing.sm,
        backgroundColor: theme.surface,
        borderBottomColor: theme.border,
      },
    ]}
    accessibilityRole="header">
    <View style={styles.row}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={[styles.iconBtn, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons
          name="arrow-left"
          size={22}
          color={theme.heading}
        />
      </Pressable>

      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.heading }]} numberOfLines={1}>
          {title}
        </Text>
        <Text style={[styles.subtitle, { color: theme.body }]} numberOfLines={1}>
          {transactionId || '—'}
        </Text>
      </View>

      {rightCopySlot}
      <Pressable
        onPress={onShare}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel="Share receipt"
        style={[
          styles.iconBtn,
          { backgroundColor: theme.muted, marginLeft: Spacing.sm },
        ]}>
        <MaterialCommunityIcons
          name="share-variant-outline"
          size={18}
          color={theme.primary}
        />
      </Pressable>
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    marginHorizontal: Spacing.md,
    minWidth: 0,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});

export const TransactionHeader = memo(TransactionHeaderComponent);
