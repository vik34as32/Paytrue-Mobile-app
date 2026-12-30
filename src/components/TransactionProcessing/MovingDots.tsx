import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '@/constants/colors';

const DOT_COUNT = 12;
const RADIUS = 78;

interface MovingDotsProps {
  size?: number;
}

const Dot = ({
  index,
  size,
}: {
  index: number;
  size: number;
}) => {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      index * 80,
      withRepeat(
        withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [index, progress]);

  const angle = (index / DOT_COUNT) * Math.PI * 2 - Math.PI / 2;
  const radius = size / 2;

  const style = useAnimatedStyle(() => {
    const pulse = 0.35 + progress.value * 0.65;
    return {
      opacity: pulse,
      transform: [{ scale: 0.7 + progress.value * 0.55 }],
    };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          left: radius + Math.cos(angle) * RADIUS - 3.5,
          top: radius + Math.sin(angle) * RADIUS - 3.5,
        },
        style,
      ]}
    />
  );
};

const MovingDotsComponent = ({ size = 200 }: MovingDotsProps) => (
  <View style={[styles.ring, { width: size, height: size }]} pointerEvents="none">
    {Array.from({ length: DOT_COUNT }, (_, index) => (
      <Dot key={index} index={index} size={size} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
  },
  dot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: Colors.white,
  },
});

export const MovingDots = memo(MovingDotsComponent);
