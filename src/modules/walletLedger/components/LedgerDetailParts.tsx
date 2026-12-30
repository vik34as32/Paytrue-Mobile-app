import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { copyToClipboard } from '@/modules/dmt/utils/clipboard';
import {
  formatLedgerINR,
  isLedgerCredit,
  ledgerStatusColor,
  ledgerTypeColor,
} from '@/modules/walletLedger/utils/format';

/** Stacked label → value — never wraps labels vertically on long IDs */
export const LedgerDetailRow = memo(
  ({
    label,
    value,
    emphasize,
    valueColor,
    copyable,
    last,
  }: {
    label: string;
    value: string;
    emphasize?: boolean;
    valueColor?: string;
    copyable?: boolean;
    last?: boolean;
  }) => {
    const display = value?.trim() ? value.trim() : '—';
    const canCopy = Boolean(copyable && display !== '—');

    const onCopy = useCallback(async () => {
      if (!canCopy) {
        return;
      }
      try {
        const result = await copyToClipboard(display);
        showToast(
          result === 'copied' ? `${label} copied` : 'Share sheet opened',
          'success',
        );
      } catch {
        showToast('Unable to copy', 'error');
      }
    }, [canCopy, display, label]);

    return (
      <Pressable
        onPress={canCopy ? onCopy : undefined}
        onLongPress={canCopy ? onCopy : undefined}
        style={[styles.row, !last && styles.rowBorder]}>
        <View style={styles.rowText}>
          <Text style={styles.rowLabel}>{label}</Text>
          <Text
            style={[
              styles.rowValue,
              emphasize && styles.rowValueEmphasize,
              valueColor ? { color: valueColor } : null,
            ]}
            selectable>
            {display}
          </Text>
        </View>
        {canCopy ? (
          <View style={styles.copyBtn}>
            <MaterialCommunityIcons
              name="content-copy"
              size={16}
              color={Colors.tabInactive}
            />
          </View>
        ) : null}
      </Pressable>
    );
  },
);

export const LedgerSectionCard = memo(
  ({
    title,
    icon,
    children,
    delay = 0,
  }: {
    title: string;
    icon: string;
    children: React.ReactNode;
    delay?: number;
  }) => (
    <Animated.View
      entering={FadeInUp.delay(delay).duration(380)}
      style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <MaterialCommunityIcons
            name={icon as 'cash'}
            size={18}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </Animated.View>
  ),
);

export const LedgerHeroCard = memo(
  ({
    amount,
    transactionType,
    status,
    serviceLabel,
    dateLabel,
    walletType,
    amountCr,
    amountDr,
  }: {
    amount: number;
    transactionType: string;
    status: string;
    serviceLabel: string;
    dateLabel: string;
    walletType: string;
    amountCr: number;
    amountDr: number;
  }) => {
    const credit = isLedgerCredit(transactionType, amountCr, amountDr);
    const typeColor = ledgerTypeColor(transactionType);
    const statusColor = ledgerStatusColor(status);

    return (
      <Animated.View entering={FadeIn.duration(350)} style={styles.hero}>
        <View style={styles.heroTop}>
          <View
            style={[styles.typePill, { backgroundColor: `${typeColor}18` }]}>
            <MaterialCommunityIcons
              name={credit ? 'arrow-down-bold-circle' : 'arrow-up-bold-circle'}
              size={16}
              color={typeColor}
            />
            <Text style={[styles.typePillText, { color: typeColor }]}>
              {(transactionType || (credit ? 'CREDIT' : 'DEBIT')).toUpperCase()}
            </Text>
          </View>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: `${statusColor}18` },
            ]}>
            <View
              style={[styles.statusDot, { backgroundColor: statusColor }]}
            />
            <Text style={[styles.statusPillText, { color: statusColor }]}>
              {(status || 'SUCCESS').toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.heroCaption}>
          {credit ? 'Amount Credited' : 'Amount Debited'}
        </Text>
        <Text style={[styles.heroAmount, { color: typeColor }]}>
          {credit ? '+' : '-'}
          {formatLedgerINR(amount)}
        </Text>

        <Text style={styles.heroService} numberOfLines={2}>
          {serviceLabel || 'Wallet Transaction'}
        </Text>
        <Text style={styles.heroDate}>{dateLabel}</Text>

        {walletType ? (
          <View style={styles.walletChip}>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={14}
              color={Colors.primary}
            />
            <Text style={styles.walletChipText}>{walletType} Wallet</Text>
          </View>
        ) : null}
      </Animated.View>
    );
  },
);

export const LedgerPartyCard = memo(
  ({
    title,
    icon,
    name,
    code,
    mobile,
    id,
    delay = 0,
  }: {
    title: string;
    icon: string;
    name: string;
    code?: string;
    mobile?: string;
    id?: string;
    delay?: number;
  }) => {
    const initials = (name || title)
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() || '')
      .join('');

    return (
      <Animated.View
        entering={FadeInUp.delay(delay).duration(380)}
        style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIcon}>
            <MaterialCommunityIcons
              name={icon as 'account'}
              size={18}
              color={Colors.primary}
            />
          </View>
          <Text style={styles.sectionTitle}>{title}</Text>
        </View>

        <View style={styles.partyHead}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials || '—'}</Text>
          </View>
          <View style={styles.partyMeta}>
            <Text style={styles.partyName} numberOfLines={2}>
              {name || '—'}
            </Text>
            {code ? (
              <Text style={styles.partyCode}>{code}</Text>
            ) : null}
          </View>
        </View>

        {mobile ? (
          <LedgerDetailRow label="Mobile" value={mobile} copyable />
        ) : null}
        {id ? (
          <LedgerDetailRow label={`${title} ID`} value={id} copyable last />
        ) : null}
      </Animated.View>
    );
  },
);

const styles = StyleSheet.create({
  hero: {
    backgroundColor: Colors.white,
    borderRadius: Radius['3xl'],
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  heroTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  typePillText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    letterSpacing: 0.4,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statusPillText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    letterSpacing: 0.3,
  },
  heroCaption: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  heroAmount: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  heroService: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  heroDate: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  walletChip: {
    marginTop: Spacing.lg,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.helpBg,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  walletChipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: Colors.helpBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
    marginBottom: 4,
  },
  rowValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    lineHeight: 22,
  },
  rowValueEmphasize: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.primary,
  },
  copyBtn: {
    marginTop: 18,
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partyHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    marginBottom: Spacing.xs,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.helpBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  partyMeta: {
    flex: 1,
    minWidth: 0,
  },
  partyName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  partyCode: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});
