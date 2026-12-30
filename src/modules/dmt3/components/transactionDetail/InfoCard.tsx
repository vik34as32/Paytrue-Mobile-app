import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { FontFamily } from '@/constants/typography';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { CopyRow } from '@/modules/dmt/components/transactionDetail/CopyRow';
import { DETAIL_COLORS } from '@/modules/dmt/components/transactionDetail/detailHelpers';

export interface InfoRowItem {
  icon: string;
  label: string;
  value: string;
  copyable?: boolean;
  emphasize?: boolean;
}

interface InfoCardProps {
  title: string;
  rows: InfoRowItem[];
  delay?: number;
}

const InfoCardComponent = ({ title, rows, delay = 0 }: InfoCardProps) => (
  <Animated.View
    entering={FadeInUp.delay(delay).duration(420)}
    style={styles.card}>
    <Text style={styles.title}>{title}</Text>
    <View style={styles.body}>
      {rows.map((row, index) => (
        <CopyRow
          key={`${row.label}-${index}`}
          icon={row.icon}
          label={row.label}
          value={row.value}
          copyable={row.copyable}
          emphasize={row.emphasize}
          last={index === rows.length - 1}
        />
      ))}
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: DETAIL_COLORS.card,
    borderRadius: Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.md,
    ...Shadow.soft,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 20,
    color: DETAIL_COLORS.text,
    marginBottom: Spacing.sm,
  },
  body: {
    marginTop: Spacing.xs,
  },
});

export const InfoCard = memo(InfoCardComponent);
