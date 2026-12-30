import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';

const COLORS = ['#F75F0C', '#10B981', '#FBBF24', '#3B82F6', '#EC4899', '#8B5CF6'];

const Particle = ({ index }: { index: number }) => {
  const progress = useSharedValue(0);
  const angle = (index / 18) * Math.PI * 2;
  const distance = 70 + (index % 5) * 18;

  useEffect(() => {
    progress.value = withDelay(
      (index % 6) * 40,
      withSequence(
        withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }),
        withTiming(0, { duration: 200 }),
      ),
    );
  }, [index, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value * (1 - progress.value * 0.3),
    transform: [
      {
        translateX: Math.cos(angle) * distance * progress.value,
      },
      {
        translateY: Math.sin(angle) * distance * progress.value - 20 * progress.value,
      },
      { scale: 0.4 + progress.value },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.dot,
        { backgroundColor: COLORS[index % COLORS.length] },
        style,
      ]}
    />
  );
};

const ConfettiBurstComponent = () => {
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.08, { duration: 500 }),
        withTiming(1, { duration: 500 }),
      ),
      3,
      false,
    );
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
    opacity: 0.35,
  }));

  return (
    <View style={styles.wrap} pointerEvents="none">
      <Animated.View style={[styles.ring, ringStyle]} />
      {Array.from({ length: 18 }).map((_, index) => (
        <Particle key={index} index={index} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: Colors.white,
  },
  dot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

export const ConfettiBurst = memo(ConfettiBurstComponent);
