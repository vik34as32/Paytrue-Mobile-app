import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';

const Block = ({
  height,
  width = '100%',
  style,
}: {
  height: number;
  width?: number | `${number}%`;
  style?: object;
}) => {
  const opacity = useSharedValue(0.45);
  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [opacity]);
  const anim = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[styles.block, { height, width }, style, anim]}
    />
  );
};

const OnboardingSkeletonComponent = () => (
  <View style={styles.root}>
    <Block height={120} style={styles.hero} />
    <Block height={22} width="70%" />
    <Block height={16} width="90%" style={styles.gap} />
    <Block height={16} width="80%" style={styles.gap} />
    <Block height={160} style={styles.card} />
    <Block height={48} style={styles.cta} />
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing['3xl'],
  },
  block: {
    backgroundColor: '#D1D5DB',
    borderRadius: Radius.md,
  },
  hero: {
    marginBottom: Spacing.xl,
    borderRadius: Radius.card,
  },
  gap: {
    marginTop: Spacing.sm,
  },
  card: {
    marginTop: Spacing.xl,
    borderRadius: Radius.card,
  },
  cta: {
    marginTop: Spacing.xl,
    borderRadius: Radius.lg,
  },
});

export const OnboardingSkeleton = memo(OnboardingSkeletonComponent);
