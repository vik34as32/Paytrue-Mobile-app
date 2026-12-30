import React, { memo, useEffect, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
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
import { FontFamily, FontSize } from '@/constants/typography';
import { sanitizeMpinDigits } from '@/modules/mpin/validations/mpin.validation';

interface MpinInputProps
  extends Omit<TextInputProps, 'value' | 'onChangeText' | 'secureTextEntry'> {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  error?: string;
  maxLength?: number;
  autoFocus?: boolean;
}

const AnimatedView = Animated.createAnimatedComponent(View);

/**
 * Secure MPIN field — digits only, hide/show, no clipboard paste intent.
 * Never logs the value.
 */
const MpinInputComponent = ({
  label,
  value,
  onChangeText,
  error,
  maxLength = 6,
  autoFocus,
  onFocus,
  onBlur,
  ...rest
}: MpinInputProps) => {
  const [visible, setVisible] = useState(false);
  const focusProgress = useSharedValue(0);

  useEffect(() => {
    if (!value) {
      setVisible(false);
    }
  }, [value]);

  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [error ? Colors.danger : Colors.border, Colors.primary],
    ),
    backgroundColor: interpolateColor(
      focusProgress.value,
      [0, 1],
      [Colors.inputBackground, Colors.softBlue],
    ),
  }));

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <AnimatedView style={[styles.field, borderStyle]}>
        <Icon
          name="keypad-outline"
          size={Layout.iconMd}
          color={error ? Colors.danger : Colors.primary}
          style={styles.leftIcon}
        />
        <TextInput
          {...rest}
          value={value}
          onChangeText={text => onChangeText(sanitizeMpinDigits(text, maxLength))}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="off"
          importantForAutofill="no"
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
          contextMenuHidden
          selectTextOnFocus={false}
          caretHidden={!visible}
          secureTextEntry={!visible}
          maxLength={maxLength}
          autoFocus={autoFocus}
          placeholder="••••"
          placeholderTextColor={Colors.tabInactive}
          style={styles.input}
          accessibilityLabel={label}
          onFocus={event => {
            focusProgress.value = withTiming(1, { duration: 180 });
            onFocus?.(event);
          }}
          onBlur={event => {
            focusProgress.value = withTiming(0, { duration: 180 });
            onBlur?.(event);
          }}
        />
        <Pressable
          hitSlop={10}
          onPress={() => setVisible(prev => !prev)}
          style={styles.eye}
          accessibilityLabel={visible ? 'Hide MPIN' : 'Show MPIN'}>
          <Icon
            name={visible ? 'eye-outline' : 'eye-off-outline'}
            size={Layout.iconMd}
            color={Colors.body}
          />
          <Text style={styles.eyeLabel}>{visible ? 'Hide' : 'Show'}</Text>
        </Pressable>
      </AnimatedView>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    marginBottom: Spacing.xs,
    color: Colors.heading,
  },
  field: {
    minHeight: 56,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    letterSpacing: 8,
    color: Colors.heading,
    paddingVertical: Spacing.md,
  },
  eye: {
    padding: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eyeLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  error: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
});

export const MpinInput = memo(MpinInputComponent);
