import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';

interface PolicyHeaderProps {
  title: string;
  subtitle?: string;
  accent?: string;
  topInset: number;
  theme: LegalTheme;
  onBack: () => void;
  sticky?: boolean;
}

const PolicyHeaderComponent = ({
  title,
  subtitle,
  accent,
  topInset,
  theme,
  onBack,
  sticky = true,
}: PolicyHeaderProps) => (
  <View
    style={[
      styles.root,
      {
        paddingTop: topInset + Spacing.sm,
        backgroundColor: theme.surface,
        borderBottomColor: theme.border,
      },
      sticky && styles.sticky,
    ]}
    accessibilityRole="header">
    <View style={styles.row}>
      <Pressable
        onPress={onBack}
        hitSlop={12}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        style={[styles.backBtn, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons
          name="arrow-left"
          size={22}
          color={theme.heading}
        />
      </Pressable>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.heading }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[styles.subtitle, { color: theme.body }]}
            numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {accent ? (
        <View style={[styles.dot, { backgroundColor: accent }]} />
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 10,
  },
  sticky: {
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  copy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: Spacing.sm,
  },
  spacer: { width: 10 },
});

export const PolicyHeader = memo(PolicyHeaderComponent);
