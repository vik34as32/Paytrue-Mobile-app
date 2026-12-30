import React, { memo, useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { InfoRow } from '@/components/ledger/InfoRow';
import type { LedgerInfoRowData } from '@/components/ledger/types';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

interface SummaryCardProps {
  title?: string;
  rows: LedgerInfoRowData[];
  theme: LedgerTheme;
}

const SummaryCardComponent = ({
  title = 'Transaction Summary',
  rows,
  theme,
}: SummaryCardProps) => {
  const renderItem = useCallback(
    ({ item, index }: { item: LedgerInfoRowData; index: number }) => (
      <InfoRow
        icon={item.icon}
        label={item.label}
        value={item.value}
        theme={theme}
        copyable={item.copyable}
        emphasize={item.emphasize}
        valueColor={item.valueColor}
        last={index === rows.length - 1}
      />
    ),
    [rows.length, theme],
  );

  return (
    <Animated.View
      entering={FadeInUp.delay(60).duration(320)}
      style={[
        styles.card,
        Shadow.soft,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}>
      <Text style={[styles.title, { color: theme.heading }]}>{title}</Text>
      <FlatList
        data={rows}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        scrollEnabled={false}
        initialNumToRender={12}
        removeClippedSubviews={false}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    marginBottom: Spacing.sm,
  },
});

export const SummaryCard = memo(SummaryCardComponent);
