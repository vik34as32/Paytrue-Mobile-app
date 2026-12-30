import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { InfoRow, type ProfileInfoRowData } from '@/components/profile/InfoRow';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface InfoCardProps {
  title: string;
  subtitle?: string;
  rows: ProfileInfoRowData[];
  theme: ProfileUiTheme;
  rightBadge?: string;
}

const InfoCardComponent = ({
  title,
  subtitle,
  rows,
  theme,
  rightBadge,
}: InfoCardProps) => (
  <View
    style={[
      styles.card,
      Shadow.soft,
      { backgroundColor: theme.surface, borderColor: theme.border },
    ]}>
    <View style={styles.head}>
      <View style={styles.headCopy}>
        <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: theme.body }]}>{subtitle}</Text>
        ) : null}
      </View>
      {rightBadge ? (
        <View style={[styles.badge, { backgroundColor: theme.muted }]}>
          <Text style={[styles.badgeText, { color: theme.primary }]}>
            {rightBadge}
          </Text>
        </View>
      ) : null}
    </View>
    {rows.map((row, index) => (
      <InfoRow
        key={row.id}
        item={row}
        theme={theme}
        last={index === rows.length - 1}
      />
    ))}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  headCopy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
});

export const InfoCard = memo(InfoCardComponent);
