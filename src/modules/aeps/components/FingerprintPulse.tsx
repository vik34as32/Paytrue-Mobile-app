import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';

interface FingerprintPulseProps {
  color?: string;
  size?: number;
}

const FingerprintPulseComponent = ({
  color = Colors.aepsMorpho,
  size = 120,
}: FingerprintPulseProps) => {
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false,
    );
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.35 }],
    opacity: 0.55 - pulse.value * 0.5,
  }));

  return (
    <View style={[styles.wrap, { width: size + 48, height: size + 48 }]}>
      <Animated.View
        style={[
          styles.ring,
          {
            width: size + 24,
            height: size + 24,
            borderRadius: (size + 24) / 2,
            borderColor: color,
          },
          ringStyle,
        ]}
      />
      <View
        style={[
          styles.core,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: `${color}18`,
            borderColor: color,
          },
        ]}>
        <MaterialCommunityIcons name="fingerprint" size={size * 0.48} color={color} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
  },
  core: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    backgroundColor: Colors.white,
  },
});

export const FingerprintPulse = memo(FingerprintPulseComponent);
