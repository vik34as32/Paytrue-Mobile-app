import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';

const Block = ({
  height,
  width,
  style,
}: {
  height: number;
  width?: number | `${number}%`;
  style?: object;
}) => (
  <View style={[styles.block, { height, width: width ?? '100%' }, style]} />
);

/** Shimmer-style skeleton for View Profile (no wallet placeholders). */
const ProfileViewSkeletonComponent = () => (
  <View style={styles.root}>
    <View style={styles.header}>
      <Block height={18} width={100} style={styles.mb} />
      <Block height={96} width={96} style={styles.avatar} />
      <Block height={22} width={180} style={styles.mb} />
      <Block height={14} width={120} style={styles.mb} />
      <View style={styles.badgeRow}>
        <Block height={28} width={90} style={styles.pill} />
        <Block height={28} width={110} style={styles.pill} />
      </View>
      <Block height={8} width="100%" style={styles.progress} />
    </View>
    <View style={styles.body}>
      {[0, 1, 2, 3].map(item => (
        <Block key={item} height={180} style={styles.card} />
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.homeBackground },
  header: {
    backgroundColor: Colors.primary,
    padding: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
    alignItems: 'center',
  },
  body: { padding: Spacing.lg, marginTop: -Spacing.md },
  block: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radius.md,
  },
  mb: { marginBottom: Spacing.sm },
  avatar: {
    borderRadius: 48,
    marginVertical: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginVertical: Spacing.md,
  },
  pill: { borderRadius: Radius.pill },
  progress: {
    marginTop: Spacing.sm,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  card: {
    marginBottom: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: 'rgba(15,23,42,0.06)',
  },
});

export const ProfileViewSkeleton = memo(ProfileViewSkeletonComponent);
