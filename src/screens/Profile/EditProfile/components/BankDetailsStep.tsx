import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { DocumentUploadCard } from '@/screens/Profile/EditProfile/components/DocumentUploadCard';

interface BankDetailsStepProps {
  theme: ProfileUiTheme;
  view: RetailerProfileView;
  passbookUri?: string;
  cancelledChequeUri?: string;
  onPassbookChange: (image: { uri: string } | null) => void;
  onChequeChange: (image: { uri: string } | null) => void;
}

const BankDetailsStepComponent = ({
  theme,
  view,
  passbookUri,
  cancelledChequeUri,
  onPassbookChange,
  onChequeChange,
}: BankDetailsStepProps) => (
  <View>
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Text style={[styles.title, { color: theme.heading }]}>
        Primary Bank Account
      </Text>
      <Text style={[styles.subtitle, { color: theme.body }]}>
        Account fields are managed from your registered bank profile. Upload
        proofs below — request payload unchanged.
      </Text>
      <Row theme={theme} label="Account Holder" value={view.bank.accountHolderName} />
      <Row theme={theme} label="Bank Name" value={view.bank.bankName} />
      <Row
        theme={theme}
        label="Account Number"
        value={view.bank.accountMasked}
      />
      <Row theme={theme} label="IFSC" value={view.bank.ifsc} />
      <Row theme={theme} label="Branch" value={view.bank.branch} />
      <View style={[styles.statusPill, { backgroundColor: theme.successBg }]}>
        <Text style={[styles.statusText, { color: theme.success }]}>
          Verification · {view.bank.verificationStatus}
        </Text>
      </View>
    </View>

    <DocumentUploadCard
      label="Passbook"
      hint="Clear passbook / statement photo"
      uri={passbookUri}
      theme={theme}
      onChange={onPassbookChange}
      status={passbookUri ? 'uploaded' : 'idle'}
    />
    <DocumentUploadCard
      label="Cancelled Cheque"
      hint="Cancelled cheque with account details"
      uri={cancelledChequeUri}
      theme={theme}
      onChange={onChequeChange}
      status={cancelledChequeUri ? 'uploaded' : 'idle'}
    />
  </View>
);

const Row = ({
  label,
  value,
  theme,
}: {
  label: string;
  value: string;
  theme: ProfileUiTheme;
}) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, { color: theme.body }]}>{label}</Text>
    <Text style={[styles.rowValue, { color: theme.heading }]}>{value || '—'}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
  },
  subtitle: {
    marginTop: 4,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  rowLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
  },
  rowValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  statusPill: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  statusText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
});

export const BankDetailsStep = memo(BankDetailsStepComponent);
