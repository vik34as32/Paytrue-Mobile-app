import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

export type ProfileSupportAction =
  | 'ticket'
  | 'help'
  | 'privacy'
  | 'refund'
  | 'terms';

interface SupportCardProps {
  theme: ProfileUiTheme;
  onAction: (action: ProfileSupportAction) => void;
}

const ACTIONS: Array<{
  id: ProfileSupportAction;
  title: string;
  icon: string;
}> = [
  { id: 'ticket', title: 'Raise Ticket', icon: 'ticket-outline' },
  { id: 'help', title: 'Help Center', icon: 'help-circle-outline' },
  { id: 'privacy', title: 'Privacy Policy', icon: 'shield-lock-outline' },
  { id: 'refund', title: 'Refund Policy', icon: 'cash-refund' },
  { id: 'terms', title: 'Terms & Conditions', icon: 'file-sign' },
];

const SupportCardComponent = ({ theme, onAction }: SupportCardProps) => (
  <View
    style={[
      styles.card,
      Shadow.soft,
      { backgroundColor: theme.surface, borderColor: theme.border },
    ]}>
    <Text style={[styles.title, { color: theme.heading }]}>Support</Text>
    {ACTIONS.map((action, index) => (
      <Pressable
        key={action.id}
        onPress={() => onAction(action.id)}
        style={[
          styles.row,
          index < ACTIONS.length - 1 && {
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: theme.border,
          },
        ]}>
        <View style={[styles.icon, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name={action.icon as 'help'}
            size={18}
            color={theme.primary}
          />
        </View>
        <Text style={[styles.label, { color: theme.heading }]}>
          {action.title}
        </Text>
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={theme.body}
        />
      </Pressable>
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  label: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
});

export const SupportCard = memo(SupportCardComponent);
