import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatINR } from '@/modules/commissionWallet/utils/format';
import type { CommissionWalletBalance } from '@/modules/commissionWallet/types';

interface CommissionWalletCardProps {
  balance: CommissionWalletBalance;
}

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.metaRow}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

const CommissionWalletCardComponent = ({
  balance,
}: CommissionWalletCardProps) => (
  <LinearGradient
    colors={[Colors.primary, Colors.secondary]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.card}>
    <View style={styles.top}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name="cash-multiple"
          size={22}
          color={Colors.white}
        />
      </View>
      <View style={styles.topText}>
        <Text style={styles.title}>Commission Wallet</Text>
        <Text style={styles.walletType}>
          {balance.walletType || 'COMMISSION'}
        </Text>
      </View>
      <View style={styles.statusPill}>
        <Text style={styles.statusText}>{balance.status || '—'}</Text>
      </View>
    </View>

    <Text style={styles.caption}>Available Balance</Text>
    <Text style={styles.amount}>{formatINR(balance.availableBalance)}</Text>

    <View style={styles.divider} />

    <MetaRow label="Commission Balance" value={formatINR(balance.balance)} />
    <MetaRow label="Hold Amount" value={formatINR(balance.holdAmount)} />
    <MetaRow label="Currency" value={balance.currency || 'INR'} />
  </LinearGradient>
);

interface ActionTileProps {
  title: string;
  subtitle: string;
  icon: string;
  onPress: () => void;
  primary?: boolean;
}

const ActionTileComponent = ({
  title,
  subtitle,
  icon,
  onPress,
  primary,
}: ActionTileProps) => (
  <Pressable
    onPress={onPress}
    style={({ pressed }) => [
      styles.actionTile,
      primary && styles.actionPrimary,
      pressed && styles.pressed,
    ]}>
    <View
      style={[
        styles.actionIcon,
        { backgroundColor: primary ? 'rgba(255,255,255,0.2)' : Colors.helpBg },
      ]}>
      <MaterialCommunityIcons
        name={icon as 'swap-horizontal'}
        size={20}
        color={primary ? Colors.white : Colors.primary}
      />
    </View>
    <View style={styles.actionCopy}>
      <Text style={[styles.actionTitle, primary && styles.actionTitlePrimary]}>
        {title}
      </Text>
      <Text
        style={[styles.actionSubtitle, primary && styles.actionSubtitlePrimary]}>
        {subtitle}
      </Text>
    </View>
    <MaterialCommunityIcons
      name="chevron-right"
      size={22}
      color={primary ? 'rgba(255,255,255,0.85)' : Colors.tabInactive}
    />
  </Pressable>
);

interface BalanceCardProps {
  title: string;
  amount: number;
  icon: string;
  colors: string[];
  subtitle?: string;
}

const BalanceCardComponent = ({
  title,
  amount,
  icon,
  colors,
  subtitle,
}: BalanceCardProps) => (
  <LinearGradient
    colors={colors}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={styles.legacyCard}>
    <View style={styles.top}>
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons
          name={icon as 'wallet'}
          size={22}
          color={Colors.white}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
    </View>
    <Text style={styles.amount}>{formatINR(amount)}</Text>
    {subtitle ? <Text style={styles.legacySubtitle}>{subtitle}</Text> : null}
  </LinearGradient>
);

interface StatCardProps {
  title: string;
  amount: number;
  icon: string;
  accent: string;
}

const StatCardComponent = ({ title, amount, icon, accent }: StatCardProps) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: `${accent}18` }]}>
      <MaterialCommunityIcons name={icon as 'cash'} size={18} color={accent} />
    </View>
    <Text style={styles.statTitle}>{title}</Text>
    <Text style={styles.statAmount}>{formatINR(amount)}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  legacyCard: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topText: {
    flex: 1,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  walletType: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  statusPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.white,
  },
  caption: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  amount: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.white,
  },
  legacySubtitle: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.35)',
    marginVertical: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  metaLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.8)',
  },
  metaValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  actionTile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  actionPrimary: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pressed: {
    opacity: 0.92,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCopy: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  actionTitlePrimary: {
    color: Colors.white,
  },
  actionSubtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  actionSubtitlePrimary: {
    color: 'rgba(255,255,255,0.85)',
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statTitle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    marginBottom: 4,
  },
  statAmount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
});

export const CommissionWalletCard = memo(CommissionWalletCardComponent);
export const ActionTile = memo(ActionTileComponent);
export const BalanceCard = memo(BalanceCardComponent);
export const StatCard = memo(StatCardComponent);
