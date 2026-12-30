import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface VerifiedBadgeProps {
  visible?: boolean;
  label?: string;
}

const VerifiedBadgeComponent = ({
  visible = true,
  label = 'Verified Retailer',
}: VerifiedBadgeProps) => {
  if (!visible) {
    return null;
  }

  return (
    <Animated.View entering={FadeIn.duration(280)} style={styles.wrap}>
      <Animated.View entering={ZoomIn.duration(360)} style={styles.badge}>
        <MaterialCommunityIcons
          name="check-decagram"
          size={16}
          color={Colors.white}
        />
        <Text style={styles.text}>{label}</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.success,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
  },
  text: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
});

export const VerifiedBadge = memo(VerifiedBadgeComponent);
