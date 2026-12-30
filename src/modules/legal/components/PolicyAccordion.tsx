import React, { memo, useCallback, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize, LineHeight } from '@/constants/typography';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';
import type { PolicySectionData } from '@/modules/legal/types/policy.types';

interface PolicyAccordionProps {
  section: PolicySectionData;
  expanded: boolean;
  accent: string;
  theme: LegalTheme;
  onToggle: (id: string) => void;
  index: number;
}

const PolicyAccordionComponent = ({
  section,
  expanded,
  accent,
  theme,
  onToggle,
  index,
}: PolicyAccordionProps) => {
  const rotation = useSharedValue(expanded ? 1 : 0);

  useEffect(() => {
    rotation.value = withTiming(expanded ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [expanded, rotation]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value * 180}deg` }],
  }));

  const handlePress = useCallback(() => {
    onToggle(section.id);
  }, [onToggle, section.id]);

  return (
    <Animated.View
      entering={FadeIn.delay(Math.min(index * 40, 240)).duration(280)}
      style={[
        styles.card,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={`${section.title} section`}
        accessibilityHint={expanded ? 'Collapse section' : 'Expand section'}
        style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: `${accent}18` }]}>
          <MaterialCommunityIcons
            name={section.icon as 'information'}
            size={18}
            color={accent}
          />
        </View>
        <Text style={[styles.title, { color: theme.heading }]}>
          {section.title}
        </Text>
        <Animated.View style={chevronStyle}>
          <MaterialCommunityIcons
            name="chevron-down"
            size={22}
            color={theme.body}
          />
        </Animated.View>
      </Pressable>

      {expanded ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={styles.body}>
          {section.content.map((paragraph, i) => (
            <Text
              key={`${section.id}-${i}`}
              style={[styles.paragraph, { color: theme.body }]}>
              {paragraph}
            </Text>
          ))}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.card,
    borderWidth: 1,
    marginBottom: Spacing.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  title: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    paddingRight: Spacing.sm,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  paragraph: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    lineHeight: LineHeight.relaxed,
  },
});

export const PolicyAccordion = memo(PolicyAccordionComponent);
