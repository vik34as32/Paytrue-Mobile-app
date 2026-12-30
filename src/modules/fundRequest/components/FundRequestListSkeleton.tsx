import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';

const Bone = ({ height = 16, width = '100%' as number | `${number}%` }) => {
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.bone, { height, width }, animatedStyle]} />
  );
};

const FundRequestListSkeletonComponent = () => (
  <View style={styles.container}>
    {[0, 1, 2].map(key => (
      <View key={key} style={styles.card}>
        <View style={styles.row}>
          <Bone height={40} width={40} />
          <View style={styles.grow}>
            <Bone height={14} width="60%" />
            <View style={styles.gapSm} />
            <Bone height={12} width="40%" />
          </View>
          <Bone height={22} width={72} />
        </View>
        <View style={styles.gap} />
        <Bone height={28} width="45%" />
        <View style={styles.gap} />
        <Bone height={12} width="90%" />
        <View style={styles.gapSm} />
        <Bone height={12} width="80%" />
        <View style={styles.gapSm} />
        <Bone height={12} width="70%" />
      </View>
    ))}
  </View>
);

const BankAccountsSkeletonComponent = () => (
  <View style={styles.container}>
    {[0, 1].map(key => (
      <View key={key} style={styles.card}>
        <View style={styles.row}>
          <Bone height={48} width={48} />
          <View style={styles.grow}>
            <Bone height={16} width="55%" />
            <View style={styles.gapSm} />
            <Bone height={12} width="80%" />
          </View>
          <Bone height={22} width={22} />
        </View>
        <View style={styles.gap} />
        <View style={styles.row}>
          <Bone height={12} width="42%" />
          <Bone height={12} width="42%" />
        </View>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingTop: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  grow: {
    flex: 1,
  },
  bone: {
    backgroundColor: Colors.softBlueMid,
    borderRadius: Radius.sm,
  },
  gap: {
    height: Spacing.md,
  },
  gapSm: {
    height: Spacing.sm,
  },
});

export const FundRequestListSkeleton = memo(FundRequestListSkeletonComponent);
export const BankAccountsSkeleton = memo(BankAccountsSkeletonComponent);
