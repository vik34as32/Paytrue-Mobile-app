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

interface BoneProps {
  height?: number;
  width?: number | `${number}%`;
}

const Bone = ({ height = 16, width = '100%' }: BoneProps) => {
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

const SkeletonLoaderComponent = () => (
  <View style={styles.container}>
    <Bone height={120} />
    <View style={styles.gap} />
    <Bone height={72} />
    <View style={styles.gap} />
    <Bone height={72} />
    <View style={styles.gap} />
    <Bone height={160} />
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingTop: Spacing.sm,
  },
  bone: {
    backgroundColor: Colors.softBlueMid,
    borderRadius: Radius.md,
  },
  gap: {
    height: Spacing.md,
  },
});

export const SkeletonLoader = memo(SkeletonLoaderComponent);
