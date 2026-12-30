import React, { memo, useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileHeaderInfo } from '@/modules/profile/types/profileView.types';

interface ProfileHeroCardProps {
  data: ProfileHeaderInfo;
  theme: ProfileUiTheme;
}

const Chip = ({
  label,
  ok,
  theme,
}: {
  label: string;
  ok?: boolean;
  theme: ProfileUiTheme;
}) => (
  <View
    style={[
      styles.chip,
      {
        backgroundColor: ok
          ? 'rgba(16,185,129,0.22)'
          : 'rgba(255,255,255,0.16)',
      },
    ]}>
    <Text style={styles.chipText}>{label}</Text>
  </View>
);

const ProfileHeroCardComponent = ({ data, theme }: ProfileHeroCardProps) => {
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
  const bioOk =
    data.biometricStatus.includes('APPROVED') ||
    data.biometricStatus.includes('VERIFIED');

  return (
    <LinearGradient
      colors={theme.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadow.card]}>
      <View style={styles.top}>
        {data.profileImage ? (
          <Image source={{ uri: data.profileImage }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.initials}>{initials}</Text>
          </View>
        )}
        <View style={styles.verified}>
          <MaterialCommunityIcons
            name="check-decagram"
            size={18}
            color="#A7F3D0"
          />
          <Text style={styles.verifiedText}>Verified Retailer</Text>
        </View>
      </View>

      <Text style={styles.name} numberOfLines={1}>
        {data.fullName}
      </Text>
      <Text style={styles.id}>ID · {data.retailerCode || '—'}</Text>
      <Text style={styles.contact} numberOfLines={1}>
        {data.email || '—'}
      </Text>
      <Text style={styles.contact}>
        {data.mobile ? `+91 ${data.mobile}` : '—'}
      </Text>

      <View style={styles.chips}>
        <Chip
          label={`Account ${data.status || '—'}`}
          ok={statusOk}
          theme={theme}
        />
        <Chip label={`KYC ${data.kycStatus || '—'}`} ok={kycOk} theme={theme} />
        <Chip
          label={`Mini KYC ${data.miniKycStatus || '—'}`}
          ok={data.miniKycStatus.includes('APPROVED')}
          theme={theme}
        />
        <Chip
          label={`Biometric ${data.biometricStatus || '—'}`}
          ok={bioOk}
          theme={theme}
        />
        {data.mobileVerified ? (
          <Chip label="Mobile Verified" ok theme={theme} />
        ) : null}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.85)',
  },
  avatarFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.white,
  },
  verified: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  verifiedText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#FFFFFF',
  },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: '#FFFFFF',
  },
  id: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.88)',
  },
  contact: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.82)',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  chip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
  },
  chipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: '#FFFFFF',
  },
});

export const ProfileHeroCard = memo(ProfileHeroCardComponent);
