import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

interface EmptyStateProps {
  title?: string;
  subtitle?: string;
  onRefresh?: () => void;
}

const EmptyStateComponent = ({
  title = 'No Transactions Found',
  subtitle = 'No AEPS transactions available.',
  onRefresh,
}: EmptyStateProps) => (
  <View style={styles.wrap}>
    <View style={styles.iconWrap}>
      <MaterialCommunityIcons
        name="receipt-text-outline"
        size={42}
        color={Colors.primary}
      />
    </View>
    <Text style={styles.title}>{title}</Text>
    <Text style={styles.subtitle}>{subtitle}</Text>
    {onRefresh ? (
      <GradientButton title="Refresh" onPress={onRefresh} style={styles.btn} />
    ) : null}
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: Spacing['4xl'],
    paddingHorizontal: Spacing.xl,
  },
  iconWrap: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FFF4ED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: '#FFD0B0',
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  btn: {
    marginTop: Spacing.xl,
    minWidth: 160,
    borderRadius: Radius.lg,
  },
});

export const LedgerEmptyState = memo(EmptyStateComponent);
