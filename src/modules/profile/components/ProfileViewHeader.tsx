import React, { memo, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileHeaderInfo } from '@/modules/profile/types/profileView.types';

interface ProfileViewHeaderProps {
  data: ProfileHeaderInfo;
  topInset: number;
  onEdit: () => void;
  onBack?: () => void;
}

/**
 * View Profile header — no wallet / card number.
 */
const ProfileViewHeaderComponent = ({
  data,
  topInset,
  onEdit,
  onBack,
}: ProfileViewHeaderProps) => {
  const initials = useMemo(
    () =>
      data.fullName
        .split(' ')
        .map(p => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase() || 'PT',
    [data.fullName],
  );

  const statusOk =
    data.status.includes('ACTIVE') || data.status.includes('APPROVED');
  const kycOk =
    data.kycStatus.includes('APPROVED') ||
    data.kycStatus.includes('VERIFIED') ||
    data.kycStatus.includes('COMPLETE');

  return (
    <LinearGradient
      colors={['#FF7A2F', Colors.primary, Colors.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.root, { paddingTop: topInset + Spacing.md }]}>
      <View style={styles.topBar}>
        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12} style={styles.backBtn}>
            <MaterialCommunityIcons
              name="arrow-left"
              size={22}
              color={Colors.white}
            />
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}
        <Text style={styles.screenTitle}>My Profile</Text>
        <Pressable onPress={onEdit} style={styles.editBtn}>
          <MaterialCommunityIcons name="pencil" size={16} color={Colors.primary} />
          <Text style={styles.editText}>Edit</Text>
        </Pressable>
      </View>

      <View style={styles.identity}>
        {data.profileImage ? (
          <Image source={{ uri: data.profileImage }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
        <Text style={styles.name} numberOfLines={1}>
          {data.fullName}
        </Text>
        <Text style={styles.code}>Code · {data.retailerCode || '—'}</Text>
        <Text style={styles.type}>{data.userType}</Text>

        <View style={styles.badges}>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: statusOk
                  ? 'rgba(16,185,129,0.25)'
                  : 'rgba(239,68,68,0.25)',
              },
            ]}>
            <Text style={styles.badgeText}>{data.status || 'UNKNOWN'}</Text>
          </View>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: kycOk
                  ? 'rgba(16,185,129,0.25)'
                  : 'rgba(245,158,11,0.28)',
              },
            ]}>
            <Text style={styles.badgeText}>
              KYC {data.kycStatus || 'PENDING'}
            </Text>
          </View>
        </View>

        <View style={styles.progressWrap}>
          <View style={styles.progressMeta}>
            <Text style={styles.progressLabel}>Profile completion</Text>
            <Text style={styles.progressPct}>{data.profileCompletion}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(100, Math.max(0, data.profileCompletion))}%`,
                },
              ]}
            />
          </View>
        </View>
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
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  backBtn: { width: 40 },
  screenTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
  },
  editText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  identity: { alignItems: 'center' },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
  },
  avatarFallback: {
    width: 96,
    height: 96,
    borderRadius: 48,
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
  code: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.88)',
  },
  type: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.75)',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    justifyContent: 'center',
  },
  badge: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.white,
  },
  progressWrap: {
    width: '100%',
    marginTop: Spacing.lg,
  },
  progressMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  progressLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.85)',
  },
  progressPct: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.white,
    borderRadius: 4,
  },
});

export const ProfileViewHeader = memo(ProfileViewHeaderComponent);
