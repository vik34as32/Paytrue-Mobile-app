import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';

const SuccessAnimationComponent = () => {
  const scale = useSharedValue(0.35);
  const opacity = useSharedValue(0);
  const ring = useSharedValue(0.85);

  useEffect(() => {
    opacity.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) });
    scale.value = withSpring(1, { damping: 11, stiffness: 160, mass: 0.7 });
    ring.value = withDelay(
      160,
      withSpring(1, { damping: 12, stiffness: 120 }),
    );
  }, [opacity, ring, scale]);

  const iconStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: opacity.value * 0.35,
    transform: [{ scale: ring.value }],
  }));

  return (
    <View style={styles.wrap} accessibilityRole="image" accessibilityLabel="Success">
      <Animated.View style={[styles.ring, ringStyle]} />
      <Animated.View style={[styles.badge, iconStyle]}>
        <MaterialCommunityIcons name="check" size={42} color={Colors.white} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  ring: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#D1FAE5',
  },
  badge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: Colors.successDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
  },
});

export const SuccessAnimation = memo(SuccessAnimationComponent);
