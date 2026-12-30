import React, { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { OtpInput } from '@/components/common/OtpInput';
import { Spacing } from '@/constants/spacing';

interface AnimatedOtpInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  shakeKey?: number;
  accentColor?: string;
  focusBackgroundColor?: string;
}

const AnimatedOtpInputComponent = ({
  value,
  onChange,
  error,
  shakeKey = 0,
  accentColor,
  focusBackgroundColor,
}: AnimatedOtpInputProps) => {
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withTiming(value.length > 0 ? 1.02 : 1, { duration: 160 });
  }, [scale, value.length]);

  useEffect(() => {
    if (!shakeKey) {
      return;
    }
    translateX.value = withSequence(
      withTiming(-10, { duration: 45 }),
      withTiming(10, { duration: 45 }),
      withTiming(-8, { duration: 45 }),
      withTiming(8, { duration: 45 }),
      withTiming(0, { duration: 45 }),
    );
  }, [shakeKey, translateX]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.wrap, style]}>
      <View>
        <OtpInput
        value={value}
        onChange={onChange}
        error={error}
        accentColor={accentColor}
        focusBackgroundColor={focusBackgroundColor}
      />
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.md,
  },
});

export const AnimatedOtpInput = memo(AnimatedOtpInputComponent);
