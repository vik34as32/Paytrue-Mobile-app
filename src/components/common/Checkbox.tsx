import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface CheckboxProps {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

const CheckboxComponent = ({ label, checked, onChange }: CheckboxProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.9, {}, () => {
          scale.value = withSpring(1);
        });
        onChange(!checked);
      }}
      style={styles.container}
      hitSlop={8}>
      <Animated.View
        style={[
          styles.box,
          checked ? styles.boxChecked : styles.boxUnchecked,
          animatedStyle,
        ]}>
        {checked ? (
          <Icon name="checkmark" size={14} color={Colors.white} />
        ) : (
          <View />
        )}
      </Animated.View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: Radius.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  boxChecked: {
    backgroundColor: Colors.primary,
    borderWidth: 0,
  },
  boxUnchecked: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.checkboxBorder,
  },
  label: {
    ...Typography.body,
    color: Colors.heading,
  },
});

export const Checkbox = memo(CheckboxComponent);
