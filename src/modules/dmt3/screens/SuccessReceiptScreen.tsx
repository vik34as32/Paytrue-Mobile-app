import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ShareableReceipt } from '@/components/ReceiptCard';
import { showToast } from '@/components/common/AppToast';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useShareReceipt } from '@/hooks/useShareReceipt';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { useDmt3PostTxnRefresh } from '@/modules/dmt3/hooks/useDmt3PostTxnRefresh';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import {
  isSuccessTxnStatus,
  isTerminalTxnStatus,
} from '@/modules/dmt3/utils/kycStatus';
import { lookupIfsc } from '@/services/ifsc.api';
import { formatINR } from '@/utils/currency';
import { mapDmtReceiptData } from '@/utils/mapReceiptData';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'SuccessReceipt'>;

const copyText = async (value: string, label: string) => {
  if (!value || value === '-') {
    return;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Clipboard = require('@react-native-clipboard/clipboard').default as {
      setString: (text: string) => void;
    };
    Clipboard.setString(value);
    showToast(`${label} copied`, 'success');
  } catch {
    try {
      await Share.share({ message: value, title: label });
    } catch {
      Alert.alert(label, value);
    }
  }
};

const DetailRow = ({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
  onCopy?: () => void;
}) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <View style={styles.detailValueWrap}>
      <Text style={styles.detailValue} selectable>
        {value}
      </Text>
      {onCopy ? (
        <Pressable
          onPress={onCopy}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Copy ${label}`}>
          <MaterialCommunityIcons
            name="content-copy"
            size={16}
            color={Colors.tabInactive}
          />
        </Pressable>
      ) : null}
    </View>
  </View>
);

const SuccessReceiptScreenComponent = ({ navigation }: Props) => {
  const receipt = useDmt3Store(state => state.receipt);
  const resetTransferFlow = useDmt3Store(state => state.resetTransferFlow);
  const [branch, setBranch] = useState(receipt?.branch || '');
  const [bankAddress, setBankAddress] = useState(receipt?.bankAddress || '');
  const refreshAfterTxn = useDmt3PostTxnRefresh();
  const { receiptRef } = useShareReceipt();

  const receiptData = useMemo(
    () => (receipt ? mapDmtReceiptData(receipt) : null),
    [receipt],
  );

  const status = receipt?.status?.trim() || 'UNKNOWN';
  const success =
    isSuccessTxnStatus(status) ||
    Boolean(
      receipt?.message?.toLowerCase().includes('transferred successfully'),
    );
  const terminal = isTerminalTxnStatus(status) || success;

  const accountNumber =
    receipt?.beneficiary.accountNumber ||
    receipt?.beneficiary.accountMasked ||
    '-';
  const ifsc = receipt?.beneficiary.ifsc || '-';
  const bankName = receipt?.beneficiary.bankName || 'Bank';
  const holderName = receipt?.beneficiary.name || '-';
  const amount = receipt?.amount ?? 0;
  const headline =
    receipt?.message ||
    (success
      ? 'Money transferred successfully'
      : terminal
        ? `Transaction ${status}`
        : 'Transaction in progress');

  useEffect(() => {
    if (success) {
      void refreshAfterTxn();
    }
  }, [refreshAfterTxn, success]);

  useEffect(() => {
    const code = receipt?.beneficiary.ifsc?.trim();
    if (!code || code.length < 11) {
      return;
    }
    let cancelled = false;
    void lookupIfsc(code)
      .then(result => {
        if (cancelled) {
          return;
        }
        setBranch(result.branch || '');
        setBankAddress(
          [result.address, result.city, result.state].filter(Boolean).join(', '),
        );
      })
      .catch(() => {
        // optional enrichment
      });
    return () => {
      cancelled = true;
    };
  }, [receipt?.beneficiary.ifsc]);

  const dateLabel = useMemo(() => {
    if (!receipt?.date) {
      return '-';
    }
    return new Date(receipt.date).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [receipt?.date]);

  const goHome = () => {
    resetTransferFlow();
    navigation.popToTop();
  };

  if (!receipt || !receiptData) {
    return (
      <DmtScreen title="Receipt" onBack={goHome}>
        <Text style={styles.missing}>Receipt details are not available.</Text>
        <GradientButton title="Back Home" onPress={goHome} />
      </DmtScreen>
    );
  }

  return (
    <DmtScreen
      title="Receipt"
      subtitle={success ? 'Transfer complete' : status}
      onBack={goHome}
      scrollable
      footer={
        <View style={styles.footerActions}>
          <Animated.View entering={FadeInUp.delay(220).duration(420)}>
            <ShareableReceipt
              ref={receiptRef}
              data={receiptData}
              showShareButton
              shareButtonTitle="Share Receipt"
            />
          </Animated.View>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => {
              resetTransferFlow();
              navigation.navigate('BeneficiaryList');
            }}>
            <Text style={styles.secondaryText}>Go to New Transaction</Text>
          </Pressable>
          <Pressable style={styles.linkButton} onPress={goHome}>
            <Text style={styles.linkText}>Back to dmt3 Home</Text>
          </Pressable>
        </View>
      }>
      <Animated.View
        entering={ZoomIn.duration(380)}
        style={[styles.hero, success ? styles.heroSuccess : styles.heroOther]}>
        <View
          style={[
            styles.heroIcon,
            success ? styles.heroIconSuccess : styles.heroIconOther,
          ]}>
          <MaterialCommunityIcons
            name={success ? 'check' : terminal ? 'close' : 'clock-outline'}
            size={36}
            color={success ? Colors.successDark : Colors.white}
          />
        </View>
        <Text
          style={[
            styles.heroTitle,
            success ? styles.heroTitleSuccess : styles.heroTitleOther,
          ]}>
          {success
            ? 'Payment Successful'
            : terminal
              ? 'Payment Failed'
              : 'Processing'}
        </Text>
        <Text style={styles.heroSub}>{headline}</Text>
        <Text style={styles.heroAmount}>{formatINR(amount)}</Text>
        <Text style={styles.heroMode}>
          via {(receipt.mode || 'IMPS').toUpperCase()} · {dateLabel}
        </Text>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(80).duration(400)}
        style={styles.bankCard}>
        <View style={styles.bankHeader}>
          <BankLogoBadge ifsc={ifsc} bankName={bankName} size={40} />
          <View style={styles.bankHeaderCopy}>
            <Text style={styles.bankHeaderEyebrow}>BENEFICIARY BANK</Text>
            <Text style={styles.bankHeaderName} numberOfLines={2}>
              {bankName}
            </Text>
          </View>
        </View>
        <View style={styles.holderBand}>
          <Text style={styles.holderEyebrow}>ACCOUNT HOLDER</Text>
          <Text style={styles.holderName}>{holderName.toUpperCase()}</Text>
        </View>
        <View style={styles.detailBlock}>
          <DetailRow label="Bank Name" value={bankName} />
          <DetailRow
            label="Account Number"
            value={accountNumber}
            onCopy={() => void copyText(accountNumber, 'Account number')}
          />
          <DetailRow
            label="IFSC Code"
            value={ifsc}
            onCopy={() => void copyText(ifsc, 'IFSC')}
          />
          {branch ? <DetailRow label="Branch" value={branch} /> : null}
          {bankAddress ? (
            <DetailRow label="Bank Address" value={bankAddress} />
          ) : null}
        </View>
        <View style={styles.bankFooter}>
          <MaterialCommunityIcons
            name="map-marker"
            size={14}
            color={Colors.dmtPrimary}
          />
          <Text style={styles.bankFooterText}>
            Branch details verified via IFSC lookup · {ifsc}
          </Text>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.delay(140).duration(400)}
        style={styles.metaCard}>
        <Text style={styles.metaTitle}>Transaction Details</Text>
        <DetailRow
          label="Transaction ID"
          value={receipt.transactionId || '-'}
          onCopy={() =>
            void copyText(receipt.transactionId || '', 'Transaction ID')
          }
        />
        <DetailRow label="RRN" value={receipt.rrn || '-'} />
        <DetailRow
          label="UTR / Reference"
          value={receipt.utr || receipt.reference || '-'}
        />
        <DetailRow label="Sender" value={receipt.remitter.name || '-'} />
        <DetailRow
          label="Sender Mobile"
          value={receipt.remitter.mobile || '-'}
        />
        <DetailRow
          label="Beneficiary Mobile"
          value={receipt.beneficiary.mobile || receipt.remitter.mobile || '-'}
        />
        {typeof receipt.wallet?.closingBalance === 'number' ? (
          <DetailRow
            label="Wallet Balance"
            value={formatINR(receipt.wallet.closingBalance)}
          />
        ) : null}
        <DetailRow label="Status" value={success ? 'SUCCESS' : status} />
      </Animated.View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  missing: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.lg,
  },
  hero: {
    borderRadius: Radius['2xl'],
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
    ...Shadow.soft,
  },
  heroSuccess: {
    backgroundColor: Colors.secureBg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  heroOther: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroIconSuccess: {
    backgroundColor: Colors.success,
  },
  heroIconOther: {
    backgroundColor: Colors.danger,
  },
  heroTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
  },
  heroTitleSuccess: {
    color: Colors.successDark,
  },
  heroTitleOther: {
    color: Colors.danger,
  },
  heroSub: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: Spacing.md,
  },
  heroAmount: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.bold,
    fontSize: 34,
    color: Colors.dmtPrimary,
  },
  heroMode: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  bankCard: {
    borderRadius: Radius['2xl'],
    overflow: 'hidden',
    backgroundColor: Colors.white,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  bankHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.dmtPrimary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  bankHeaderCopy: { flex: 1 },
  bankHeaderEyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
  },
  bankHeaderName: {
    marginTop: 2,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  holderBand: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  holderEyebrow: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 1,
  },
  holderName: {
    marginTop: 2,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  detailBlock: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
    gap: Spacing.md,
  },
  detailLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    flex: 0.42,
  },
  detailValueWrap: {
    flex: 0.58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  detailValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    textAlign: 'right',
    flexShrink: 1,
  },
  bankFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  bankFooterText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.body,
    lineHeight: 16,
  },
  metaCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  metaTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.xs,
  },
  footerActions: {
    gap: Spacing.md,
  },
  secondaryButton: {
    minHeight: 48,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  secondaryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  linkButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  linkText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
});

export const SuccessReceiptScreen = memo(SuccessReceiptScreenComponent);
