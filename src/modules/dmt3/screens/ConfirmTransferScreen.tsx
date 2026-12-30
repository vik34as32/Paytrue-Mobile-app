import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { setDmt3PayoutMpin } from '@/modules/dmt3/utils/ephemeralMpin';
import { VerifyMpinBottomSheet } from '@/modules/mpin';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'ConfirmTransfer'>;

const looksMasked = (value: string): boolean => /x/i.test(value);

const ConfirmTransferScreenComponent = ({ navigation, route }: Props) => {
  const charges = useDmt3Store(state => state.charges);
  const [previewLoading, setPreviewLoading] = useState(() => !charges);
  const [mpinVisible, setMpinVisible] = useState(false);
  const autoLoadStarted = useRef(false);

  const remitter = useDmt3Store(state => state.remitter);
  const selectedBeneficiary = useDmt3Store(state => state.selectedBeneficiary);
  const transferAmount = useDmt3Store(state => state.transferAmount);
  const transferMode = useDmt3Store(state => state.transferMode);
  const transferRemarks = useDmt3Store(state => state.transferRemarks);
  const setCharges = useDmt3Store(state => state.setCharges);
  const ensureIdempotencyKey = useDmt3Store(state => state.ensureIdempotencyKey);
  const showToast = useDmt3Store(state => state.showToast);

  const accountNumber = (() => {
    const fromRoute = route.params?.accountNumber?.trim() || '';
    const full = selectedBeneficiary?.accountNumber?.trim() || '';
    const masked = selectedBeneficiary?.accountMasked?.trim() || '';
    const candidates = [fromRoute, full, masked].filter(Boolean);
    return (
      candidates.find(value => value && !looksMasked(value)) ||
      candidates[0] ||
      '-'
    );
  })();

  const remitterMobile = (() => {
    const fromRoute = route.params?.senderMobile?.trim() || '';
    const mobile = remitter?.mobile?.trim() || '';
    const candidates = [fromRoute, mobile].filter(Boolean);
    return (
      candidates.find(value => value && !looksMasked(value)) ||
      candidates[0] ||
      '-'
    );
  })();

  const visibleExtras = (charges?.extras ?? []).filter(extra => {
    const label = extra.label.trim();
    const compact = label.replace(/\s+/g, '');
    return (
      !/^service\s*id$/i.test(label) &&
      !/^service\s*code$/i.test(label) &&
      !/^serviceid$/i.test(compact) &&
      !/^servicecode$/i.test(compact)
    );
  });

  const loadPreview = useCallback(async () => {
    if (!selectedBeneficiary?.id) {
      showToast('Beneficiary missing');
      setPreviewLoading(false);
      return;
    }
    setPreviewLoading(true);
    try {
      const preview = await dmt3Service.previewCommission({
        amount: Number(transferAmount || 0),
        transferMode: transferMode || 'IMPS',
        beneficiaryId: selectedBeneficiary.id,
        remitterMobile: remitterMobile !== '-' ? remitterMobile : remitter?.mobile,
      });
      setCharges({
        amount: preview.amount,
        charges: preview.charges,
        gst: preview.gst,
        commission: preview.commission,
        finalDebit: preview.finalDebit,
        netAmount: preview.netAmount,
        extras: preview.extras,
        raw: preview.raw,
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to load charges',
      );
    } finally {
      setPreviewLoading(false);
    }
  }, [
    remitter?.mobile,
    remitterMobile,
    selectedBeneficiary?.id,
    setCharges,
    showToast,
    transferAmount,
    transferMode,
  ]);

  // Fetch charges as soon as Confirm opens — Transfer Money already navigated.
  useEffect(() => {
    if (charges) {
      setPreviewLoading(false);
      return;
    }
    if (autoLoadStarted.current) {
      return;
    }
    autoLoadStarted.current = true;
    void loadPreview();
  }, [charges, loadPreview]);

  const onConfirm = useCallback(() => {
    if (!remitter?.mobile && remitterMobile === '-') {
      showToast('Remitter missing');
      return;
    }
    if (!selectedBeneficiary?.id) {
      showToast('Beneficiary missing');
      return;
    }
    if (!charges) {
      showToast('Please wait for charges preview');
      return;
    }
    setMpinVisible(true);
  }, [
    charges,
    remitter?.mobile,
    remitterMobile,
    selectedBeneficiary?.id,
    showToast,
  ]);

  const onMpinVerified = useCallback(
    (mpin: string) => {
      if (!/^\d{4}$/.test(mpin)) {
        showToast('MPIN must be exactly 4 digits');
        return;
      }
      setDmt3PayoutMpin(mpin);
      ensureIdempotencyKey();
      setMpinVisible(false);
      navigation.replace('Processing');
    },
    [ensureIdempotencyKey, navigation, showToast],
  );

  return (
    <DmtScreen
      title="Confirm Transfer"
      subtitle="Review charges before sending"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Confirm & Transfer"
          onPress={onConfirm}
          loading={previewLoading}
          disabled={!charges || previewLoading}
        />
      }>
      <DmtCard>
        <Text style={styles.sectionTitle}>Transfer Summary</Text>
        <Text style={styles.hint}>
          Please verify the transfer summary carefully.
        </Text>
        <SummaryRow label="Remitter" value={remitterMobile} />
        <SummaryRow
          label="Beneficiary"
          value={selectedBeneficiary?.name ?? '-'}
        />
        <SummaryRow label="Account" value={accountNumber} />
        <View style={styles.bankRow}>
          <Text style={styles.bankLabel}>Bank / IFSC</Text>
          <View style={styles.bankValue}>
            <BankLogoBadge
              ifsc={selectedBeneficiary?.ifsc}
              bankName={selectedBeneficiary?.bankName}
              size={28}
            />
            <Text style={styles.bankName} numberOfLines={2}>
              {selectedBeneficiary?.ifsc ||
                selectedBeneficiary?.bankName ||
                '-'}
            </Text>
          </View>
        </View>
        <SummaryRow
          label="Transfer Mode"
          value={(transferMode ?? 'IMPS').toUpperCase()}
        />
        <SummaryRow
          label="Amount"
          value={formatINR(Number(charges?.amount ?? transferAmount ?? 0))}
          emphasize
        />
        {charges ? (
          <>
            <SummaryRow label="Charges" value={formatINR(charges.charges)} />
            {charges.commission > 0 ? (
              <SummaryRow
                label="Commission"
                value={formatINR(charges.commission)}
              />
            ) : null}
            {charges.gst > 0 ? (
              <SummaryRow label="GST / Tax" value={formatINR(charges.gst)} />
            ) : null}
            {charges.netAmount !== undefined ? (
              <SummaryRow
                label="Net Amount"
                value={formatINR(charges.netAmount)}
              />
            ) : null}
            {visibleExtras.map(extra => (
              <SummaryRow
                key={`${extra.label}-${extra.value}`}
                label={extra.label}
                value={extra.value}
              />
            ))}
            <SummaryRow
              label="Total Debit"
              value={formatINR(charges.finalDebit)}
              emphasize
            />
          </>
        ) : previewLoading ? (
          <View style={styles.previewLoading}>
            <ActivityIndicator color={Colors.dmtPrimary} />
            <Text style={styles.previewLoadingText}>Loading charges…</Text>
          </View>
        ) : (
          <View style={styles.previewError}>
            <Text style={styles.previewErrorText}>
              Charges preview unavailable.
            </Text>
            <Pressable
              onPress={() => {
                autoLoadStarted.current = true;
                void loadPreview();
              }}>
              <Text style={styles.retryText}>Retry preview</Text>
            </Pressable>
          </View>
        )}
        {transferRemarks ? (
          <SummaryRow label="Remarks" value={transferRemarks} />
        ) : null}
      </DmtCard>

      <VerifyMpinBottomSheet
        visible={mpinVisible}
        title="Verify MPIN"
        subtitle={`Confirm 4-digit MPIN to send ${(transferMode ?? 'IMPS').toUpperCase()}`}
        onClose={() => setMpinVisible(false)}
        onVerified={onMpinVerified}
      />
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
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
  previewLoading: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  previewLoadingText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  previewError: {
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  previewErrorText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  retryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.dmtPrimary,
  },
});

export const ConfirmTransferScreen = memo(ConfirmTransferScreenComponent);
