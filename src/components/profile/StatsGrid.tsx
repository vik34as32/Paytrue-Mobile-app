import React, { memo } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileStatsInfo } from '@/modules/profile/types/profileView.types';
import { formatINR } from '@/utils/currency';

interface StatsGridProps {
  data: ProfileStatsInfo;
  theme: ProfileUiTheme;
}

const StatsGridComponent = ({ data, theme }: StatsGridProps) => {
  const { width } = useWindowDimensions();
  const cardWidth = (width - Spacing.lg * 2 - Spacing.sm) / 2;

  const items = [
    {
      id: 'wallet',
      label: 'Wallet Balance',
      value: formatINR(data.walletBalance),
      icon: 'wallet-outline',
      color: theme.primary,
    },
    {
      id: 'login',
      label: 'Last Login',
      value: data.lastLogin || '—',
      icon: 'login',
      color: theme.accent,
    },
    {
      id: 'outlet',
      label: 'Outlet ID',
      value: data.outletId || '—',
      icon: 'storefront-outline',
      color: '#0EA5E9',
    },
    {
      id: 'aadhaar',
      label: 'Aadhaar Number',
      value: data.aadhaarMasked || '—',
      icon: 'card-account-details-outline',
      color: '#7C3AED',
    },
  ];

  return (
    <View style={styles.grid}>
      {items.map(item => (
        <View
          key={item.id}
          style={[
            styles.card,
            Shadow.soft,
            {
              width: cardWidth,
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}>
          <View style={[styles.icon, { backgroundColor: `${item.color}18` }]}>
            <MaterialCommunityIcons
              name={item.icon as 'wallet'}
              size={18}
              color={item.color}
            />
          </View>
          <Text style={[styles.label, { color: theme.body }]}>{item.label}</Text>
          <Text
            style={[styles.value, { color: theme.heading }]}
            numberOfLines={2}>
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.md,
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginBottom: 4,
  },
  value: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
});

export const StatsGrid = memo(StatsGridComponent);
