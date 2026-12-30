import React, { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PolicyCardProps {
  title: string;
  subtitle: string;
  icon: string;
  accent: string;
  theme: LegalTheme;
  onPress: () => void;
  accessibilityHint?: string;
}

const PolicyCardComponent = ({
  title,
  subtitle,
  icon,
  accent,
  theme,
  onPress,
  accessibilityHint,
}: PolicyCardProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = useCallback(() => {
    scale.value = withSpring(0.97, { damping: 16, stiffness: 320 });
  }, [scale]);

  const onPressOut = useCallback(() => {
    scale.value = withSpring(1, { damping: 14, stiffness: 260 });
  }, [scale]);

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint || `Open ${title}`}
      style={[
        styles.card,
        Shadow.soft,
        animatedStyle,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}>
      <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
        <MaterialCommunityIcons name={icon as 'shield'} size={24} color={accent} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: theme.body }]} numberOfLines={2}>
          {subtitle}
        </Text>
      </View>
      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color={theme.body}
      />
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1, marginRight: Spacing.sm },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
});

export const PolicyCard = memo(PolicyCardComponent);
