import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  formatDmt3SuccessDate,
  type Dmt3SuccessView,
} from '@/modules/dmt3/utils/mapDmt3Success';
import { formatINR } from '@/utils/currency';

interface TransactionDetailsCardProps {
  details: Dmt3SuccessView;
}

const Row = ({
  label,
  value,
  emphasize,
  success,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  success?: boolean;
}) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text
      style={[
        styles.value,
        emphasize && styles.emphasize,
        success && styles.success,
      ]}
      selectable>
      {value}
    </Text>
  </View>
);

const TransactionDetailsCardComponent = ({
  details,
}: TransactionDetailsCardProps) => (
  <Animated.View
    entering={FadeInDown.delay(340).duration(420).springify()}
    style={styles.card}>
    <Text style={styles.title}>Transaction Details</Text>
    <Row label="Transfer Amount" value={formatINR(details.amount)} emphasize />
    <Row label="Bank Charges" value={formatINR(details.charges)} />
    {details.gst > 0 ? (
      <Row label="GST" value={formatINR(details.gst)} />
    ) : null}
    <Row label="Total Debited" value={formatINR(details.totalDebit)} emphasize />
    {details.commission > 0 ? (
      <Row label="Retailer Commission" value={formatINR(details.commission)} />
    ) : null}
    {details.openingBalance != null ? (
      <Row label="Opening Balance" value={formatINR(details.openingBalance)} />
    ) : null}
    {details.closingBalance != null ? (
      <Row label="Closing Balance" value={formatINR(details.closingBalance)} />
    ) : null}
    <Row label="Mode" value={details.mode} />
    {details.remitterName ? (
      <Row label="Remitter" value={details.remitterName} />
    ) : null}
    <Row label="Transaction ID" value={details.transactionId} />
    {details.utr ? <Row label="UTR / Bank Ref" value={details.utr} /> : null}
    {details.reference && details.reference !== details.transactionId ? (
      <Row label="Reference Number" value={details.reference} />
    ) : null}
    <Row label="Status" value="SUCCESS" success />
    <Row label="Date & Time" value={formatDmt3SuccessDate(details.dateIso)} />
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    flex: 1,
  },
  value: {
    flex: 1.2,
    textAlign: 'right',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  emphasize: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
  },
  success: {
    color: Colors.successDark,
    fontFamily: FontFamily.bold,
  },
});

export const TransactionDetailsCard = memo(TransactionDetailsCardComponent);
