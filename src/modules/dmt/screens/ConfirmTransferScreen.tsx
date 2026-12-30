import React, { memo, useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OTPBottomSheet } from '@/modules/dmt/components/OTPBottomSheet';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import {
  useGenerateTransferOtp,
  useVerifyTransactionOtp,
} from '@/modules/dmt/hooks/useVerifyTransactionOtp';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { VerifyMpinBottomSheet } from '@/modules/mpin';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<DmtStackParamList, 'ConfirmTransfer'>;

const ConfirmTransferScreenComponent = ({ navigation }: Props) => {
  const [otpVisible, setOtpVisible] = useState(false);
  const [mpinVisible, setMpinVisible] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [activeRef, setActiveRef] = useState('');

  const remitter = useDmtStore(state => state.remitter);
  const selectedBeneficiary = useDmtStore(state => state.selectedBeneficiary);
  const transferAmount = useDmtStore(state => state.transferAmount);
  const transferMode = useDmtStore(state => state.transferMode);
  const referenceKey = useDmtStore(state => state.referenceKey);
  const setOtpContext = useDmtStore(state => state.setOtpContext);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const setPendingTransferOtp = useDmtStore(state => state.setPendingTransferOtp);
  const setPendingTransferMpin = useDmtStore(
    state => state.setPendingTransferMpin,
  );
  const setMpinVerified = useDmtStore(state => state.setMpinVerified);
  const showToast = useDmtStore(state => state.showToast);

  const generateOtp = useGenerateTransferOtp();
  const verifyOtp = useVerifyTransactionOtp();

  const accountNumber =
    selectedBeneficiary?.accountNumber ||
    selectedBeneficiary?.accountMasked ||
    '-';

  const onConfirm = useCallback(async () => {
    console.log('[DMT] Send OTP & Continue clicked');
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }

    setOtpError(null);
    try {
      console.log('[DMT] Calling Generate OTP API');
      const result = await generateOtp.mutateAsync({
        senderMobile: remitter.mobile,
        amount: Number(transferAmount),
        referenceKey: referenceKey || undefined,
        transferMode,
      });
      const ref = result.referenceKey || referenceKey;
      if (!ref) {
        showToast('OTP reference missing from server');
        return;
      }
      console.log('[DMT] Generate OTP Success', { hasRef: Boolean(ref) });
      setActiveRef(ref);
      setOtpContext('transfer', ref);
      setReferenceKey(ref);
      setOtpVisible(true);
      showToast('Transaction OTP sent');
    } catch (error) {
      console.log('[DMT] Generate OTP failed', error);
      showToast(
        error instanceof Error ? error.message : 'Unable to send OTP',
      );
    }
  }, [
    generateOtp,
    referenceKey,
    remitter?.mobile,
    setOtpContext,
    setReferenceKey,
    showToast,
    transferAmount,
    transferMode,
  ]);

  const onResend = useCallback(async () => {
    if (!remitter?.mobile) {
      return;
    }
    console.log('[DMT] Resend OTP');
    const result = await generateOtp.mutateAsync({
      senderMobile: remitter.mobile,
      amount: Number(transferAmount),
      referenceKey: activeRef || referenceKey || undefined,
      transferMode,
    });
    const ref = result.referenceKey || activeRef || referenceKey;
    if (ref) {
      setActiveRef(ref);
      setOtpContext('transfer', ref);
      setReferenceKey(ref);
    }
    showToast('OTP resent');
  }, [
    activeRef,
    generateOtp,
    referenceKey,
    remitter?.mobile,
    setOtpContext,
    setReferenceKey,
    showToast,
    transferAmount,
    transferMode,
  ]);

  const onVerifyOtp = useCallback(
    async (otp: string) => {
      console.log('[DMT] Verify OTP button clicked');
      if (otp.length !== 6) {
        setOtpError('Enter the complete 6-digit OTP');
        return;
      }
      if (!remitter?.mobile) {
        setOtpError('Remitter missing');
        return;
      }
      const ref = activeRef || referenceKey;
      if (!ref) {
        setOtpError('OTP reference missing. Please resend OTP.');
        return;
      }

      setOtpError(null);
      try {
        console.log('[DMT] Calling Verify OTP API');
        await verifyOtp.mutateAsync({
          senderMobile: remitter.mobile,
          otp,
          referenceKey: ref,
          amount: Number(transferAmount),
          transferMode,
        });
        console.log('[DMT] Verify OTP Success');
        setPendingTransferOtp(otp);
        setOtpVisible(false);
        showToast('OTP verified');
        // MPIN gate — IMPS / NEFT only; transfer runs after Verify MPIN
        setMpinVisible(true);
      } catch (error) {
        console.log('[DMT] Verify OTP failed', error);
        setOtpError(
          error instanceof Error ? error.message : 'Invalid OTP',
        );
      }
    },
    [
      activeRef,
      referenceKey,
      remitter?.mobile,
      setPendingTransferOtp,
      showToast,
      transferAmount,
      transferMode,
      verifyOtp,
    ],
  );

  const onMpinVerified = useCallback(
    (mpin: string) => {
      console.log('[DMT] MPIN verified — navigating to Processing');
      setPendingTransferMpin(mpin);
      setMpinVerified(true);
      setMpinVisible(false);
      navigation.replace('Processing');
    },
    [navigation, setMpinVerified, setPendingTransferMpin],
  );

  return (
    <DmtScreen
      title="Confirm Transfer"
      subtitle="Review details before OTP"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Send OTP & Continue"
          loading={generateOtp.isPending}
          onPress={() => void onConfirm()}
        />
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
      </DmtCard>

      <OTPBottomSheet
        visible={otpVisible}
        title="Transaction OTP"
        subtitle={`OTP sent to remitter ${remitter?.mobile ? `+91 ${remitter.mobile}` : ''}`}
        loading={verifyOtp.isPending}
        resendLoading={generateOtp.isPending}
        error={otpError}
        onClose={() => setOtpVisible(false)}
        onVerify={onVerifyOtp}
        onResend={onResend}
        autoFocusResetKey={activeRef}
      />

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
