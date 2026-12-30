import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface EmptyStateProps {
  theme: ProfileUiTheme;
  title: string;
  subtitle?: string;
  onRetry?: () => void;
}

const EmptyStateComponent = ({
  theme,
  title,
  subtitle,
  onRetry,
}: EmptyStateProps) => (
  <View style={styles.root}>
    <MaterialCommunityIcons
      name="account-alert-outline"
      size={48}
      color={theme.danger}
    />
    <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
    {subtitle ? (
      <Text style={[styles.subtitle, { color: theme.body }]}>{subtitle}</Text>
    ) : null}
    {onRetry ? (
      <Button title="Retry" onPress={onRetry} showArrow={false} style={styles.btn} />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  title: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    textAlign: 'center',
  },
  btn: { marginTop: Spacing.lg, minWidth: 140, borderRadius: 14 },
});

export const EmptyState = memo(EmptyStateComponent);
