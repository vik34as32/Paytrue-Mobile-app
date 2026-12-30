import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface ProfileHeaderProps {
  title?: string;
  topInset: number;
  theme: ProfileUiTheme;
  onBack: () => void;
  onEdit: () => void;
  onShare?: () => void;
}

const ProfileHeaderComponent = ({
  title = 'View Profile',
  topInset,
  theme,
  onBack,
  onEdit,
  onShare,
}: ProfileHeaderProps) => (
  <View
    style={[
      styles.root,
      {
        paddingTop: topInset + Spacing.sm,
        backgroundColor: theme.surface,
        borderBottomColor: theme.border,
      },
    ]}
    accessibilityRole="header">
    <Pressable
      onPress={onBack}
      hitSlop={12}
      accessibilityLabel="Go back"
      style={[styles.btn, { backgroundColor: theme.muted }]}>
      <MaterialCommunityIcons name="arrow-left" size={22} color={theme.heading} />
    </Pressable>
    <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
    <View style={styles.right}>
      {onShare ? (
        <Pressable
          onPress={onShare}
          hitSlop={10}
          accessibilityLabel="Share profile"
          style={[styles.btn, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name="share-variant-outline"
            size={18}
            color={theme.primary}
          />
        </Pressable>
      ) : null}
      <Pressable
        onPress={onEdit}
        hitSlop={10}
        accessibilityLabel="Edit profile"
        style={[styles.btn, { backgroundColor: theme.muted }]}>
        <MaterialCommunityIcons name="pencil" size={18} color={theme.primary} />
      </Pressable>
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
});

export const ProfileHeader = memo(ProfileHeaderComponent);
