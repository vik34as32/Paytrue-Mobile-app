import React, { memo, useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import { VerifyMpinBottomSheet } from '@/modules/mpin';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'ConfirmTransfer'>;

const ConfirmTransferScreenComponent = ({ navigation }: Props) => {
  const [mpinVisible, setMpinVisible] = useState(false);

  const remitter = useDmt2Store(state => state.remitter);
  const selectedBeneficiary = useDmt2Store(state => state.selectedBeneficiary);
  const transferAmount = useDmt2Store(state => state.transferAmount);
  const transferMode = useDmt2Store(state => state.transferMode);
  const transferRemarks = useDmt2Store(state => state.transferRemarks);
  const setPendingTransferMpin = useDmt2Store(
    state => state.setPendingTransferMpin,
  );
  const ensureIdempotencyKey = useDmt2Store(state => state.ensureIdempotencyKey);
  const setMpinVerified = useDmt2Store(state => state.setMpinVerified);
  const showToast = useDmt2Store(state => state.showToast);

  const accountNumber =
    selectedBeneficiary?.accountNumber ||
    selectedBeneficiary?.accountMasked ||
    '-';

  const onConfirm = useCallback(() => {
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    if (!selectedBeneficiary?.id) {
      showToast('Beneficiary missing');
      return;
    }
    setMpinVisible(true);
  }, [remitter?.mobile, selectedBeneficiary?.id, showToast]);

  const onMpinVerified = useCallback(
    (mpin: string) => {
      setPendingTransferMpin(mpin);
      setMpinVerified(true);
      ensureIdempotencyKey();
      setMpinVisible(false);
      navigation.replace('Processing');
    },
    [
      ensureIdempotencyKey,
      navigation,
      setMpinVerified,
      setPendingTransferMpin,
    ],
  );

  return (
    <DmtScreen
      title="Confirm Transfer"
      subtitle="Review details before MPIN"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton title="Continue with MPIN" onPress={onConfirm} />
      }>
      <DmtCard>
        <Text style={styles.hint}>
          Please verify the transfer summary carefully.
        </Text>
        <SummaryRow label="Sender" value={remitter?.name ?? '-'} />
        <SummaryRow
          label="Beneficiary"
          value={selectedBeneficiary?.name ?? '-'}
        />
        <SummaryRow label="Account" value={accountNumber} />
        <View style={styles.bankRow}>
          <Text style={styles.bankLabel}>Bank</Text>
          <View style={styles.bankValue}>
            <BankLogoBadge
              ifsc={selectedBeneficiary?.ifsc}
              bankName={selectedBeneficiary?.bankName}
              size={28}
            />
            <Text style={styles.bankName} numberOfLines={2}>
              {selectedBeneficiary?.bankName ?? '-'}
            </Text>
          </View>
        </View>
        <SummaryRow
          label="Mode"
          value={(transferMode ?? 'IMPS').toUpperCase()}
        />
        <SummaryRow
          label="Amount"
          value={formatINR(Number(transferAmount || 0))}
          emphasize
        />
        {transferRemarks ? (
          <SummaryRow label="Remarks" value={transferRemarks} />
        ) : null}
      </DmtCard>

      <VerifyMpinBottomSheet
        visible={mpinVisible}
        title="Verify MPIN"
        subtitle={`Confirm MPIN to continue ${(transferMode ?? 'IMPS').toUpperCase()} transfer`}
        onClose={() => setMpinVisible(false)}
        onVerified={onMpinVerified}
      />
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.md,
    lineHeight: 21,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  bankLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    flex: 1,
    paddingRight: Spacing.md,
  },
  bankValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flexShrink: 1,
    maxWidth: '62%',
  },
  bankName: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
    textAlign: 'right',
    flexShrink: 1,
  },
});

export const ConfirmTransferScreen = memo(ConfirmTransferScreenComponent);
