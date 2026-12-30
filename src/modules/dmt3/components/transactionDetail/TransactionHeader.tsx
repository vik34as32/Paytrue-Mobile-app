import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FontFamily } from '@/constants/typography';
import { Spacing } from '@/constants/spacing';
import { DETAIL_COLORS } from '@/modules/dmt/components/transactionDetail/detailHelpers';

interface TransactionHeaderProps {
  onBack: () => void;
  subtitle: string;
  mode: string;
  dateTime: string;
}

const TransactionHeaderComponent = ({
  onBack,
  subtitle,
  mode,
  dateTime,
}: TransactionHeaderProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          style={styles.backBtn}
          accessibilityLabel="Go back">
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={DETAIL_COLORS.text}
          />
        </Pressable>
        <Text style={styles.title}>Transaction Details</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.metaBlock}>
        <Text style={styles.service}>
          {subtitle}
          <Text style={styles.dot}> · </Text>
          <Text style={styles.mode}>{mode || 'IMPS'}</Text>
        </Text>
        <Text style={styles.date}>{dateTime}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    backgroundColor: DETAIL_COLORS.background,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: DETAIL_COLORS.card,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FontFamily.bold,
    fontSize: 22,
    color: DETAIL_COLORS.text,
    letterSpacing: -0.3,
  },
  metaBlock: {
    paddingLeft: 4,
  },
  service: {
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: DETAIL_COLORS.secondary,
  },
  mode: {
    fontFamily: FontFamily.semiBold,
    color: DETAIL_COLORS.secondary,
  },
  dot: {
    color: DETAIL_COLORS.secondary,
  },
  date: {
    marginTop: 8,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: DETAIL_COLORS.secondary,
    lineHeight: 20,
  },
});

export const TransactionHeader = memo(TransactionHeaderComponent);
