import React, { memo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { EDIT_PROFILE_STEPS } from '@/screens/Profile/EditProfile/validation/profile.schema';

interface ProfileStepperProps {
  stepIndex: number;
  theme: ProfileUiTheme;
  onStepPress?: (index: number) => void;
}

const ProfileStepperComponent = ({
  stepIndex,
  theme,
  onStepPress,
}: ProfileStepperProps) => (
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.row}>
    {EDIT_PROFILE_STEPS.map((step, index) => {
      const done = index < stepIndex;
      const active = index === stepIndex;
      const color = done || active ? theme.primary : theme.body;
      return (
        <Pressable
          key={step.key}
          disabled={!onStepPress || index > stepIndex}
          onPress={() => onStepPress?.(index)}
          style={[
            styles.item,
            {
              backgroundColor: active ? `${theme.primary}14` : theme.surface,
              borderColor: active ? theme.primary : theme.border,
            },
          ]}>
          <View
            style={[
              styles.icon,
              {
                backgroundColor: done || active ? `${theme.primary}18` : theme.muted,
              },
            ]}>
            <MaterialCommunityIcons
              name={(done ? 'check' : step.icon) as 'check'}
              size={16}
              color={color}
            />
          </View>
          <Text style={[styles.title, { color: theme.heading }]} numberOfLines={1}>
            {index + 1}. {step.title}
          </Text>
        </Pressable>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxWidth: 220,
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
});

export const ProfileStepper = memo(ProfileStepperComponent);
