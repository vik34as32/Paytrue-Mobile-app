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

const Circle = ({
  delay,
  size,
  top,
  left,
  color,
}: {
  delay: number;
  size: number;
  top: number;
  left: number;
  color: string;
}) => {
  const y = useSharedValue(0);
  const opacity = useSharedValue(0.25);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withTiming(-18, { duration: 3200, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
    opacity.value = withDelay(
      delay,
      withRepeat(withTiming(0.45, { duration: 2800 }), -1, true),
    );
  }, [delay, opacity, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.circle,
        style,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          top,
          left,
          backgroundColor: color,
        },
      ]}
    />
  );
};

const FloatingCirclesComponent = () => (
  <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Circle delay={0} size={140} top={40} left={-30} color={Colors.primary} />
    <Circle delay={400} size={90} top={120} left={260} color="#FDBA74" />
    <Circle delay={800} size={120} top={420} left={-20} color="#FB923C" />
    <Circle delay={200} size={70} top={520} left={280} color={Colors.success} />
  </View>
);

const styles = StyleSheet.create({
  circle: {
    position: 'absolute',
  },
});

export const FloatingCircles = memo(FloatingCirclesComponent);
