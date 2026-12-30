import React, { memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { Typography } from '@/constants/typography';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  loadingTitle?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  showArrow?: boolean;
  arrowVariant?: 'plain' | 'circle';
  gradientColors?: [string, string];
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ButtonComponent = ({
  title,
  onPress,
  loading = false,
  loadingTitle,
  disabled = false,
  style,
  showArrow = true,
  arrowVariant = 'plain',
  gradientColors,
}: ButtonProps) => {
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;
  const colors = gradientColors ?? [Colors.primary, Colors.secondary];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const isCircle = showArrow && arrowVariant === 'circle';

  return (
    <AnimatedPressable
      disabled={isDisabled}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 16, stiffness: 280 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 280 });
      }}
      style={[animatedStyle, style]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          isCircle && styles.gradientPill,
          { shadowColor: colors[0] },
          isDisabled && styles.disabled,
        ]}>
        {loading ? (
          <View style={styles.content}>
            <ActivityIndicator color={Colors.white} />
            {loadingTitle ? (
              <Text style={[styles.title, styles.loadingTitle]}>
                {loadingTitle}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={[styles.content, isCircle && styles.contentCircle]}>
            <Text style={[styles.title, isCircle && styles.titleCircle]}>
              {title}
            </Text>
            {showArrow ? (
              isCircle ? (
                <View style={styles.circleArrow}>
                  <Icon name="chevron-forward" size={16} color={Colors.authBlue} />
                </View>
              ) : (
                <Icon
                  name="arrow-forward"
                  size={Layout.iconMd}
                  color={Colors.white}
                  style={styles.arrow}
                />
              )
            ) : null}
          </View>
        )}
      </LinearGradient>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  gradient: {
    height: Layout.buttonHeight,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.button,
  },
  gradientPill: {
    borderRadius: Radius.pill,
  },
  disabled: {
    opacity: 0.7,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentCircle: {
    width: '100%',
    paddingHorizontal: Spacing.md,
  },
  title: {
    ...Typography.button,
  },
  titleCircle: {
    flex: 1,
    textAlign: 'center',
  },
  loadingTitle: {
    marginLeft: Spacing.sm,
  },
  arrow: {
    marginLeft: Spacing.sm,
  },
  circleArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const Button = memo(ButtonComponent);
