import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { BankVerificationResult } from '@/modules/dmt3/types';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';

interface BankVerificationCardProps {
  result?: BankVerificationResult | null;
  loading?: boolean;
  error?: string | null;
}

const BankVerificationCardComponent = ({
  result,
  loading,
  error,
}: BankVerificationCardProps) => {
  if (loading) {
    return (
      <View style={[styles.card, styles.pending]}>
        <MaterialCommunityIcons
          name="bank-check"
          size={28}
          color={Colors.primary}
        />
        <Text style={styles.pendingTitle}>Verifying bank account…</Text>
        <Text style={styles.pendingCopy}>
          Confirming account holder name with the bank.
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.card, styles.errorCard]}>
        <MaterialCommunityIcons
          name="alert-circle"
          size={28}
          color={Colors.danger}
        />
        <Text style={styles.errorTitle}>Bank verification failed</Text>
        <Text style={styles.errorCopy}>{error}</Text>
      </View>
    );
  }

  if (!result) {
    return null;
  }

  const match =
    typeof result.matchPercentage === 'number'
      ? `${result.matchPercentage}%`
      : '—';

  return (
    <View style={[styles.card, styles.successCard]}>
      <View style={styles.successHead}>
        <View style={styles.tick}>
          <MaterialCommunityIcons name="check" size={22} color={Colors.white} />
        </View>
        <View style={styles.headCopy}>
          <Text style={styles.successTitle}>Account Verified</Text>
          <Text style={styles.successCopy}>
            {result.verificationStatus || 'VERIFIED'}
          </Text>
        </View>
      </View>
      <SummaryRow
        label="Verified Name"
        value={result.verifiedName || result.accountHolder || '—'}
      />
      <SummaryRow label="Match Percentage" value={match} />
      <SummaryRow label="Bank" value={result.bankName || '—'} />
      <SummaryRow label="Account" value={result.accountNumber || '—'} />
      <SummaryRow label="IFSC" value={result.ifsc || '—'} />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    ...Shadow.soft,
  },
  pending: {
    backgroundColor: Colors.softBlue,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  pendingTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  pendingCopy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.danger,
  },
  errorCopy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
  },
  successCard: {
    backgroundColor: Colors.white,
    borderColor: '#BBF7D0',
  },
  successHead: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  tick: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  headCopy: { flex: 1 },
  successTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  successCopy: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.success,
  },
});

export const BankVerificationCard = memo(BankVerificationCardComponent);
