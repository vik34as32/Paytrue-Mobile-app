import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';

const Block = ({ height, style }: { height: number; style?: object }) => (
  <View style={[styles.block, { height }, style]} />
);

const ProfileSkeletonComponent = () => (
  <View style={styles.root}>
    <View style={styles.header}>
      <Block height={18} style={styles.title} />
      <Block height={92} style={styles.avatar} />
      <Block height={22} style={styles.name} />
      <Block height={14} style={styles.id} />
      <View style={styles.walletRow}>
        <Block height={64} style={styles.wallet} />
        <Block height={64} style={styles.wallet} />
      </View>
    </View>
    <View style={styles.menu}>
      {[0, 1, 2, 3, 4].map(item => (
        <Block key={item} height={76} style={styles.menuCard} />
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    backgroundColor: Colors.softBlueMid,
    padding: Spacing.lg,
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
    alignItems: 'center',
  },
  block: {
    backgroundColor: 'rgba(15,23,42,0.08)',
    borderRadius: Radius.md,
  },
  title: { alignSelf: 'flex-start', width: 90, marginBottom: Spacing.lg },
  avatar: { width: 92, borderRadius: 46, marginBottom: Spacing.md },
  name: { width: 160, marginBottom: Spacing.sm },
  id: { width: 120, marginBottom: Spacing.lg },
  walletRow: { flexDirection: 'row', gap: Spacing.sm, width: '100%' },
  wallet: { flex: 1, borderRadius: Radius.xl },
  menu: { padding: Spacing.lg },
  menuCard: { marginBottom: Spacing.md, borderRadius: Radius.card },
});

export const ProfileSkeleton = memo(ProfileSkeletonComponent);
