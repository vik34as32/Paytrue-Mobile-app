import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

export type LedgerSupportAction =
  | 'ticket'
  | 'call'
  | 'email'
  | 'download'
  | 'share';

interface SupportCardProps {
  theme: LedgerTheme;
  onAction: (action: LedgerSupportAction) => void;
}

const ACTIONS: Array<{
  id: LedgerSupportAction;
  title: string;
  icon: string;
}> = [
  { id: 'ticket', title: 'Raise Ticket', icon: 'ticket-outline' },
  { id: 'call', title: 'Call Support', icon: 'phone-outline' },
  { id: 'email', title: 'Email Support', icon: 'email-outline' },
  { id: 'download', title: 'Download Receipt', icon: 'download-outline' },
  { id: 'share', title: 'Share Receipt', icon: 'share-variant-outline' },
];

const SupportCardComponent = ({ theme, onAction }: SupportCardProps) => (
  <View
    style={[
      styles.card,
      Shadow.soft,
      {
        backgroundColor: theme.surfaceElevated,
        borderColor: theme.border,
      },
    ]}>
    <Text style={[styles.title, { color: theme.heading }]}>Need Help?</Text>
    <Text style={[styles.subtitle, { color: theme.body }]}>
      Support and receipt actions for this transaction
    </Text>
    <View style={styles.grid}>
      {ACTIONS.map(action => (
        <Pressable
          key={action.id}
          onPress={() => onAction(action.id)}
          android_ripple={{ color: 'rgba(247,95,12,0.08)' }}
          accessibilityRole="button"
          accessibilityLabel={action.title}
          style={[styles.item, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name={action.icon as 'phone'}
            size={18}
            color={theme.primary}
          />
          <Text style={[styles.itemText, { color: theme.heading }]}>
            {action.title}
          </Text>
        </Pressable>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: Spacing.lg,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  item: {
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  itemText: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
});

export const SupportCard = memo(SupportCardComponent);
