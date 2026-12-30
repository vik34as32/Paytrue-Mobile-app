import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Radius, Spacing } from '@/constants/spacing';

const SkeletonBlock = ({ style }: { style: object }) => (
  <View style={[styles.block, style]} />
);

const SkeletonCard = () => (
  <View style={styles.card}>
    <View style={styles.row}>
      <View style={styles.left}>
        <SkeletonBlock style={styles.name} />
        <SkeletonBlock style={styles.meta} />
      </View>
      <View style={styles.right}>
        <SkeletonBlock style={styles.amount} />
        <SkeletonBlock style={styles.chip} />
      </View>
    </View>
    <SkeletonBlock style={styles.divider} />
    <SkeletonBlock style={styles.refLabel} />
    <SkeletonBlock style={styles.refValue} />
  </View>
);

const HistorySkeletonLoaderComponent = () => (
  <View style={styles.wrap}>
    <SkeletonCard />
    <SkeletonCard />
    <SkeletonCard />
    <SkeletonCard />
    <SkeletonCard />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    paddingTop: Spacing.sm,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  left: {
    flex: 1,
    marginRight: Spacing.md,
  },
  right: {
    alignItems: 'flex-end',
  },
  block: {
    backgroundColor: '#E2E8F0',
    borderRadius: Radius.sm,
  },
  name: {
    width: '70%',
    height: 16,
  },
  meta: {
    width: '55%',
    height: 12,
    marginTop: 10,
  },
  amount: {
    width: 72,
    height: 18,
  },
  chip: {
    width: 68,
    height: 22,
    marginTop: 10,
    borderRadius: Radius.pill,
  },
  divider: {
    width: '100%',
    height: 1,
    marginVertical: Spacing.md,
  },
  refLabel: {
    width: 70,
    height: 10,
    marginBottom: 8,
  },
  refValue: {
    width: '85%',
    height: 12,
  },
});

export const HistorySkeletonLoader = memo(HistorySkeletonLoaderComponent);
export const SkeletonLoader = HistorySkeletonLoader;
