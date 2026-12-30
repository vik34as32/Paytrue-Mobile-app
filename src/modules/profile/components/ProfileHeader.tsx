import React, { memo, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ProfileHomeHeaderProps {
  name: string;
  retailerId: string;
  photoUri?: string;
  kycStatus: string;
  walletBalance: number;
  commissionBalance: number;
  aepsBalance?: number;
  topInset: number;
}

const formatInr = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;

/** Profile tab home header (may show wallet summary). View Profile uses ProfileViewHeader. */
const ProfileHomeHeaderComponent = ({
  name,
  retailerId,
  photoUri,
  kycStatus,
  walletBalance,
  commissionBalance,
  aepsBalance = 0,
  topInset,
}: ProfileHomeHeaderProps) => {
  const initials = useMemo(
    () =>
      name
        .split(' ')
        .map(p => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'PT',
    [name],
  );

  const kycOk =
    kycStatus.toUpperCase().includes('APPROVED') ||
    kycStatus.toUpperCase().includes('VERIFIED');

  return (
    <LinearGradient
      colors={['#FF7A2F', Colors.primary, Colors.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.root, { paddingTop: topInset + Spacing.lg }]}>
      <Text style={styles.eyebrow}>PayTrue Retailer</Text>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.avatar} />
      ) : (
        <View style={styles.avatarFallback}>
          <Text style={styles.initials}>{initials}</Text>
        </View>
      )}
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.id}>ID · {retailerId || '—'}</Text>
      <View style={[styles.kycBadge, kycOk ? styles.kycOk : styles.kycPending]}>
        <Text style={styles.kycText}>KYC {kycStatus || 'PENDING'}</Text>
      </View>

      <View style={styles.walletRow}>
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Main Wallet</Text>
          <Text style={styles.walletValue}>{formatInr(walletBalance)}</Text>
        </View>
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>Commission</Text>
          <Text style={styles.walletValue}>{formatInr(commissionBalance)}</Text>
        </View>
      </View>
      <View style={styles.aepsCard}>
        <Text style={styles.walletLabel}>AEPS Wallet</Text>
        <Text style={styles.walletValue}>{formatInr(aepsBalance)}</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
    alignItems: 'center',
  },
  eyebrow: {
    alignSelf: 'flex-start',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  avatarFallback: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.white,
  },
  name: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
  },
  id: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.88)',
  },
  kycBadge: {
    marginTop: Spacing.md,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  kycOk: { backgroundColor: 'rgba(16,185,129,0.28)' },
  kycPending: { backgroundColor: 'rgba(245,158,11,0.3)' },
  kycText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.white,
  },
  walletRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    width: '100%',
    marginTop: Spacing.lg,
  },
  walletCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  walletLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  walletValue: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  aepsCard: {
    width: '100%',
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
});

export const ProfileHeader = memo(ProfileHomeHeaderComponent);
