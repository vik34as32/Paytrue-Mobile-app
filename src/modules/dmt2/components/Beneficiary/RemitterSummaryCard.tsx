import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Remitter } from '@/modules/dmt2/types';

interface RemitterSummaryCardProps {
  remitter: Remitter | null;
  beneficiaryCount: number;
}

const RemitterSummaryCardComponent = ({
  remitter,
  beneficiaryCount,
}: RemitterSummaryCardProps) => {
  if (!remitter) {
    return null;
  }

  return (
    <LinearGradient
      colors={[Colors.dmtPrimary, Colors.dmtPrimaryDark || '#1639C9']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadow.soft]}>
      <View style={styles.row}>
        <View style={styles.avatar}>
          <Text style={styles.initials}>
            {remitter.name.slice(0, 2).toUpperCase()}
          </Text>
        </View>
        <View style={styles.copy}>
          <Text style={styles.name} numberOfLines={1}>
            {remitter.name}
          </Text>
          <Text style={styles.mobile}>+91 {remitter.mobile}</Text>
        </View>
        <View style={styles.statusPill}>
          <MaterialCommunityIcons
            name="shield-check"
            size={14}
            color="#FFF"
          />
          <Text style={styles.statusText}>{remitter.status || 'ACTIVE'}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Beneficiaries</Text>
          <Text style={styles.statValue}>{beneficiaryCount}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Mobile</Text>
          <Text style={styles.statValue} numberOfLines={1}>
            {remitter.mobile}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.stat}>
          <Text style={styles.statLabel}>Status</Text>
          <Text style={styles.statValue} numberOfLines={1}>
            {remitter.status || '—'}
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  initials: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: '#FFF',
  },
  copy: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#FFF',
  },
  mobile: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: '#FFF',
    textTransform: 'uppercase',
  },
  stats: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  statLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
  },
  statValue: {
    marginTop: 4,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: '#FFF',
  },
});

export const RemitterSummaryCard = memo(RemitterSummaryCardComponent);
