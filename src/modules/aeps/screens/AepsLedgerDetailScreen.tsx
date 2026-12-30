import React, { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  CopyReference,
  LedgerSkeleton,
  LedgerTimeline,
  ServiceBadge,
  StatusBadge,
} from '@/modules/aeps/components/ledger';
import { useAepsLedgerDetail } from '@/modules/aeps/hooks/useAepsLedgerDetail';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsLedgerDetail'>;

const Section = ({
  title,
  children,
  delay = 0,
}: {
  title: string;
  children: ReactNode;
  delay?: number;
}) => (
  <Animated.View
    entering={FadeInDown.delay(delay).duration(320)}
    style={styles.card}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </Animated.View>
);

const Row = ({
  label,
  value,
  mono,
  copy,
}: {
  label: string;
  value?: string | number | null;
  mono?: boolean;
  copy?: boolean;
}) => {
  const display =
    value === null || value === undefined || value === ''
      ? '—'
      : String(value);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {copy ? (
        <View style={styles.rowValue}>
          <CopyReference value={display === '—' ? '' : display} />
        </View>
      ) : (
        <Text
          style={[styles.value, mono && styles.mono]}
          numberOfLines={3}>
          {display}
        </Text>
      )}
    </View>
  );
};

const AepsLedgerDetailScreenComponent = ({ navigation, route }: Props) => {
  const { referenceId } = route.params;
  const { data, isLoading, isError, error, refetch, isFetching } =
    useAepsLedgerDetail(referenceId);

  return (
    <DmtScreen
      title="Transaction Details"
      subtitle={referenceId}
      onBack={() => navigation.goBack()}
      rightAction={
        <Pressable onPress={() => void refetch()} hitSlop={10}>
          <MaterialCommunityIcons
            name="refresh"
            size={22}
            color={isFetching ? Colors.tabInactive : Colors.heading}
          />
        </Pressable>
      }>
      {isLoading && !data ? <LedgerSkeleton /> : null}

      {isError && !data ? (
        <View style={styles.errorCard}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={36}
            color={Colors.danger}
          />
          <Text style={styles.errorTitle}>Unable to load details</Text>
          <Text style={styles.errorSub}>
            {error instanceof Error ? error.message : 'Please try again'}
          </Text>
          <GradientButton title="Retry" onPress={() => void refetch()} />
        </View>
      ) : null}

      {data ? (
        <>
          <Animated.View
            entering={FadeInDown.duration(300)}
            style={styles.hero}>
            <View style={styles.heroBadges}>
              <ServiceBadge type={data.type} serviceKey={data.serviceKey} />
              <StatusBadge status={data.status} />
            </View>
            <Text style={styles.heroAmount}>
              {data.amount > 0 ? formatINR(data.amount) : '—'}
            </Text>
            <Text style={styles.heroSub}>
              {data.bankName || 'AEPS Transaction'}
            </Text>
          </Animated.View>

          <Section title="Transaction Details" delay={40}>
            <Row label="Reference ID" value={data.referenceId} copy />
            <Row label="Transaction ID" value={data.transactionId} mono />
            <Row label="RRN" value={data.rrn} mono />
            <Row label="UTR" value={data.utr} mono />
            <Row label="Status" value={data.status} />
            <Row label="Provider" value={data.provider} />
            <Row label="Response Code" value={data.responseCode} />
            <Row label="Response Message" value={data.responseMessage} />
          </Section>

          <Section title="Customer Details" delay={80}>
            <Row label="Customer Name" value={data.customerName} />
            <Row label="Mobile" value={data.customerMobile} />
            <Row label="Masked Aadhaar" value={data.aadhaarMasked} />
          </Section>

          <Section title="Bank Details" delay={120}>
            <View style={styles.bankHeader}>
              <BankLogoBadge
                bankName={data.bankName}
                ifsc={data.ifsc}
                size={40}
              />
              <Text style={styles.bankTitle}>{data.bankName || '—'}</Text>
            </View>
            <Row label="IIN" value={data.bankIin} mono />
            <Row label="IFSC" value={data.ifsc} mono />
          </Section>

          <Section title="Amount Details" delay={160}>
            <Row
              label="Transaction Amount"
              value={data.amount > 0 ? formatINR(data.amount) : '—'}
            />
            <Row
              label="Charges"
              value={data.charges > 0 ? formatINR(data.charges) : '—'}
            />
            <Row label="GST" value={data.gst > 0 ? formatINR(data.gst) : '—'} />
            <Row
              label="Commission"
              value={data.commission > 0 ? formatINR(data.commission) : '—'}
            />
            <Row
              label="Wallet Debit"
              value={data.walletDebit > 0 ? formatINR(data.walletDebit) : '—'}
            />
            <Row
              label="Opening Balance"
              value={
                data.openingBalance > 0 ? formatINR(data.openingBalance) : '—'
              }
            />
            <Row
              label="Closing Balance"
              value={
                data.closingBalance > 0 ? formatINR(data.closingBalance) : '—'
              }
            />
          </Section>

          <Section title="Timeline" delay={200}>
            <LedgerTimeline steps={data.timeline} />
          </Section>
        </>
      ) : null}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  hero: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...Shadow.soft,
  },
  heroBadges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
    color: Colors.heading,
  },
  heroSub: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    ...Shadow.soft,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  bankTitle: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  label: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  value: {
    flex: 1.3,
    textAlign: 'right',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  mono: {
    fontFamily: 'monospace',
  },
  rowValue: { flex: 1.3 },
  errorCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  errorSub: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});

export const AepsLedgerDetailScreen = memo(AepsLedgerDetailScreenComponent);
/** Alias matching requested naming. */
export const AepsLedgerDetailsScreen = AepsLedgerDetailScreen;
