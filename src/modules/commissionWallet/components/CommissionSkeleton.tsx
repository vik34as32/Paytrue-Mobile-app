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

const CommissionWalletSkeletonComponent = () => (
  <View style={styles.container}>
    <Bone height={120} />
    <View style={styles.gap} />
    <Bone height={120} />
    <View style={styles.gap} />
    <View style={styles.row}>
      <Bone height={90} width="48%" />
      <Bone height={90} width="48%" />
    </View>
    <View style={styles.gap} />
    <Bone height={56} />
    <View style={styles.gap} />
    <Bone height={56} />
    <View style={styles.gap} />
    <Bone height={56} />
  </View>
);

const CommissionListSkeletonComponent = () => (
  <View style={styles.container}>
    {[0, 1, 2].map(key => (
      <View key={key} style={styles.card}>
        <Bone height={14} width="55%" />
        <View style={styles.gapSm} />
        <Bone height={22} width="40%" />
        <View style={styles.gap} />
        <Bone height={12} width="90%" />
        <View style={styles.gapSm} />
        <Bone height={12} width="75%" />
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingTop: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bone: {
    backgroundColor: Colors.softBlueMid,
    borderRadius: Radius.md,
  },
  gap: {
    height: Spacing.md,
  },
  gapSm: {
    height: Spacing.sm,
  },
});

export const CommissionWalletSkeleton = memo(CommissionWalletSkeletonComponent);
export const CommissionListSkeleton = memo(CommissionListSkeletonComponent);
