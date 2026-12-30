import React, { memo, useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  leftIcon?: string;
  rightAccessory?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  isPassword?: boolean;
  prefix?: ReactNode;
  keyboardType?: KeyboardTypeOptions;
  accentColor?: string;
  focusBackgroundColor?: string;
}

const AnimatedView = Animated.createAnimatedComponent(View);

const InputComponent = ({
  label,
  error,
  leftIcon,
  rightAccessory,
  containerStyle,
  isPassword = false,
  prefix,
  secureTextEntry,
  onFocus,
  onBlur,
  accentColor,
  focusBackgroundColor,
  ...rest
}: InputProps) => {
  const [visible, setVisible] = useState(false);
  const focusProgress = useSharedValue(0);
  const focusBorder = accentColor ?? Colors.primary;
  const focusBg = focusBackgroundColor ?? Colors.softBlue;

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [Colors.border, focusBorder],
    ),
    backgroundColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [Colors.inputBackground, focusBg],
    ),
  }));

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={styles.label}>{label}</Text>
      <AnimatedView style={[styles.field, borderStyle, error ? styles.errorBorder : null]}>
        {prefix ? <View style={styles.prefix}>{prefix}</View> : null}
        {leftIcon ? (
          <Icon
            name={leftIcon}
            size={Layout.iconMd}
            color={error ? Colors.danger : focusBorder}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          {...rest}
          placeholderTextColor={Colors.tabInactive}
          style={styles.input}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          secureTextEntry={isPassword ? !visible : secureTextEntry}
          onFocus={event => {
            focusProgress.value = withTiming(1, { duration: 180 });
            onFocus?.(event);
          }}
          onBlur={event => {
            focusProgress.value = withTiming(0, { duration: 180 });
            onBlur?.(event);
          }}
        />
        {isPassword ? (
          <Pressable
            hitSlop={10}
            onPress={() => setVisible(prev => !prev)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Hide password' : 'Show password'}
            style={styles.eyeButton}>
            <Icon
              name={visible ? 'eye-outline' : 'eye-off-outline'}
              size={Layout.iconMd}
              color={Colors.body}
            />
          </Pressable>
        ) : null}
        {rightAccessory}
      </AnimatedView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.sectionLabel,
    marginBottom: Spacing.sm,
  },
  field: {
    minHeight: Layout.inputHeight,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  errorBorder: {
    borderColor: Colors.danger,
  },
  prefix: {
    marginRight: Spacing.sm,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    ...Typography.input,
    paddingVertical: Spacing.md,
    includeFontPadding: false,
  },
  eyeButton: {
    paddingLeft: Spacing.sm,
  },
  error: {
    ...Typography.error,
    marginTop: Spacing.xs,
  },
});

export const Input = memo(InputComponent);
