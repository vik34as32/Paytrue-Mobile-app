import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { StatusBadge } from '@/components/ledger/StatusBadge';
import type { LedgerTheme } from '@/components/ledger/useLedgerTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';

interface StatusCardProps {
  status: string;
  amountLabel: string;
  customerMobile: string;
  serviceType: string;
  dateTime: string;
  theme: LedgerTheme;
}

const StatusCardComponent = ({
  status,
  amountLabel,
  customerMobile,
  serviceType,
  dateTime,
  theme,
}: StatusCardProps) => {
  const success = isUpiAtmSuccess(status);
  const failed = isUpiAtmFailed(status);
  const icon = success
    ? 'check-circle'
    : failed
      ? 'close-circle'
      : 'clock-alert-outline';
  const iconColor = success
    ? theme.successDark
    : failed
      ? theme.danger
      : theme.warning;
  const iconBg = success
    ? theme.successBg
    : failed
      ? theme.dangerBg
      : theme.warningBg;

  return (
    <Animated.View
      entering={FadeInDown.duration(360)}
      style={[
        styles.card,
        Shadow.soft,
        {
          backgroundColor: theme.surfaceElevated,
          borderColor: theme.border,
        },
      ]}>
      <View style={styles.top}>
        <StatusBadge status={status} theme={theme} pulse />
        <Animated.View
          entering={ZoomIn.delay(120).springify()}
          style={[styles.heroIcon, { backgroundColor: iconBg }]}>
          <MaterialCommunityIcons
            name={icon as 'check-circle'}
            size={36}
            color={iconColor}
          />
        </Animated.View>
      </View>

      <Text style={[styles.amount, { color: theme.navy }]}>{amountLabel}</Text>
      <Text style={[styles.mobile, { color: theme.heading }]}>
        {customerMobile ? `+91 ${customerMobile}` : '—'}
      </Text>

      <View style={styles.metaRow}>
        <View style={[styles.chip, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name="qrcode"
            size={14}
            color={theme.primary}
          />
          <Text style={[styles.chipText, { color: theme.heading }]}>
            {serviceType}
          </Text>
        </View>
        <Text style={[styles.date, { color: theme.body }]}>{dateTime}</Text>
      </View>

      <View style={[styles.split, { borderTopColor: theme.border }]}>
        <View style={styles.splitItem}>
          <Text style={[styles.splitLabel, { color: theme.body }]}>Amount</Text>
          <Text style={[styles.splitValue, { color: theme.heading }]}>
            {amountLabel}
          </Text>
        </View>
        <View style={[styles.vDivider, { backgroundColor: theme.border }]} />
        <View style={styles.splitItem}>
          <Text style={[styles.splitLabel, { color: theme.body }]}>Status</Text>
          <Text
            style={[
              styles.splitValue,
              {
                color: success
                  ? theme.successDark
                  : failed
                    ? theme.danger
                    : theme.warning,
              },
            ]}>
            {success ? 'Success' : failed ? 'Failed' : 'Pending'}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: 34,
    letterSpacing: -0.5,
  },
  mobile: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  metaRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  chipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  date: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  split: {
    marginTop: Spacing.xl,
    paddingTop: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
  },
  splitItem: { flex: 1 },
  vDivider: { width: 1, marginHorizontal: Spacing.md },
  splitLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    marginBottom: 4,
  },
  splitValue: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
  },
});

export const StatusCard = memo(StatusCardComponent);
