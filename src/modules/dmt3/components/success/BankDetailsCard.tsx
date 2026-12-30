import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Dmt3SuccessView } from '@/modules/dmt3/utils/mapDmt3Success';

interface BankDetailsCardProps {
  details: Dmt3SuccessView;
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value} selectable>
      {value || '—'}
    </Text>
  </View>
);

const BankDetailsCardComponent = ({ details }: BankDetailsCardProps) => (
  <Animated.View
    entering={FadeInDown.delay(220).duration(420).springify()}
    style={styles.card}>
    <View style={styles.bankHeader}>
      <BankLogoBadge ifsc={details.ifsc} bankName={details.bankName} size={48} />
      <View style={styles.bankCopy}>
        <Text style={styles.eyebrow}>CREDITED TO BANK</Text>
        <Text style={styles.bankName} numberOfLines={2}>
          {(details.bankName || 'Bank').toUpperCase()}
        </Text>
      </View>
    </View>
    <View style={styles.holderBand}>
      <Text style={styles.holderEyebrow}>ACCOUNT HOLDER</Text>
      <Text style={styles.holderName}>
        {(details.beneficiaryName || 'Beneficiary').toUpperCase()}
      </Text>
    </View>
    <View style={styles.body}>
      <Row
        label="Account Number"
        value={details.accountMasked || details.accountNumber}
      />
      <Row label="Bank Name" value={details.bankName} />
      <Row label="IFSC Code" value={details.ifsc} />
      <Row label="Mobile Number" value={details.mobile} />
    </View>
  </Animated.View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.aepsNavy,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  bankCopy: { flex: 1, minWidth: 0 },
  eyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.72)',
    letterSpacing: 1.2,
  },
  bankName: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  holderBand: {
    backgroundColor: Colors.dmtPrimary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  holderEyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.82)',
    letterSpacing: 1.1,
  },
  holderName: {
    marginTop: 2,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  body: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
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
    flex: 1.3,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
});

export const BankDetailsCard = memo(BankDetailsCardComponent);
