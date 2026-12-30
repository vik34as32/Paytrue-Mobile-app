import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShareableReceipt } from '@/components/ReceiptCard';
import { showToast } from '@/components/common/AppToast';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useShareReceipt } from '@/hooks/useShareReceipt';
import {
  ActionButtons,
  DETAIL_COLORS,
  InfoCard,
  StatusCard,
  SummaryCard,
  TimelineCard,
  TransactionHeader,
  buildTimeline,
  formatDetailDateLine,
  getPaymentBreakdown,
  maskMobile,
} from '@/modules/dmt/components/transactionDetail';
import type { DmtTransactionItem } from '@/modules/dmt/types';
import { GradientButton } from '@/modules/dmt3/components/GradientButton';
import { useDmt3EnquiryCooldown } from '@/modules/dmt3/hooks/useDmt3EnquiryCooldown';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { isDmt3AdminRole, type Dmt3TransactionItem } from '@/modules/dmt3/types';
import { mapSingleDmt3Transaction } from '@/modules/dmt3/utils/mapSingleTransaction';
import { useAppSelector } from '@/redux/hooks';
import { getErrorMessage } from '@/utils/error';
import { mapDmtLedgerReceiptData } from '@/utils/mapReceiptData';
import { getRole } from '@/utils/profile';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'Dmt3AdminLedgerDetail'>;

const isSuccessStatus = (status?: string | null): boolean =>
  (status || '').trim().toUpperCase() === 'SUCCESS';

const Dmt3AdminLedgerDetailScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const user = useAppSelector(state => state.auth.user);
  const [item, setItem] = useState<Dmt3TransactionItem>(
    route.params.transaction,
  );
  const [sharing, setSharing] = useState(false);
  const [enquiring, setEnquiring] = useState(false);
  const { receiptRef, share } = useShareReceipt();
  const { isCoolingDown, remainingSec } = useDmt3EnquiryCooldown(item.createdAt);

  useFocusEffect(
    useCallback(() => {
      if (!isDmt3AdminRole(getRole(user))) {
        showToast('Admin access required', 'error');
        navigation.goBack();
      }
    }, [navigation, user]),
  );

  useEffect(() => {
    let cancelled = false;
    const id = item.id?.trim();
    if (!id) {
      return;
    }

    void (async () => {
      try {
        const raw = await dmt3Service.getTransaction(id);
        const mapped = mapSingleDmt3Transaction(raw);
        if (!cancelled && mapped) {
          setItem(prev => ({ ...prev, ...mapped }));
        }
      } catch {
        // Keep route params if detail fetch fails.
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [item.id]);

  const dmtItem = item as unknown as DmtTransactionItem;
  const payment = useMemo(() => getPaymentBreakdown(dmtItem), [dmtItem]);
  const timeline = useMemo(() => buildTimeline(dmtItem), [dmtItem]);
  const receiptData = useMemo(
    () =>
      mapDmtLedgerReceiptData(dmtItem, {
        amount: payment.amount,
        charges: payment.charges,
        gst: payment.gst,
        closingBalance: payment.closingBalance,
      }),
    [dmtItem, payment],
  );

  const showEnquiry = !isSuccessStatus(item.status);

  const txnInfoRows = useMemo(
    () => [
      {
        icon: 'identifier',
        label: 'Reference Number',
        value: item.reference || '—',
        copyable: true,
      },
      {
        icon: 'barcode',
        label: 'Transaction ID',
        value: item.transactionId || '—',
        copyable: true,
      },
      {
        icon: 'bank-transfer',
        label: 'UTR Number',
        value: item.bankRef || item.transactionId || '—',
        copyable: true,
      },
      {
        icon: 'file-document-outline',
        label: 'Order ID',
        value: item.orderId || item.externalRef || '—',
        copyable: true,
      },
      {
        icon: 'swap-horizontal',
        label: 'Transfer Mode',
        value: item.transferMode || 'IMPS',
      },
      {
        icon: 'code-tags',
        label: 'Status Code',
        value: item.statusCode || item.status || '—',
      },
      {
        icon: 'clock-outline',
        label: 'Created Time',
        value: formatDetailDateLine(item.createdAt),
      },
    ],
    [item],
  );

  const senderRows = useMemo(
    () => [
      {
        icon: 'account',
        label: 'Sender Name',
        value: item.senderName || '—',
      },
      {
        icon: 'cellphone',
        label: 'Mobile',
        value: maskMobile(item.senderMobile),
        copyable: Boolean(item.senderMobile),
      },
    ],
    [item.senderMobile, item.senderName],
  );

  const beneficiaryRows = useMemo(
    () => [
      {
        icon: 'bank',
        label: 'Bank',
        value: item.bankName || '—',
      },
      {
        icon: 'account',
        label: 'Name',
        value: item.beneficiaryName || '—',
      },
      {
        icon: 'credit-card-outline',
        label: 'Account Number',
        value: item.beneficiaryAccount || '—',
        copyable: Boolean(item.beneficiaryAccount),
      },
      {
        icon: 'barcode-scan',
        label: 'IFSC',
        value: item.ifsc || '—',
        copyable: Boolean(item.ifsc),
      },
    ],
    [item],
  );

  const onEnquire = useCallback(async () => {
    if (enquiring || isCoolingDown || isSuccessStatus(item.status)) {
      return;
    }
    const enquiryId = item.id || item.reference;
    if (!enquiryId) {
      showToast('Transaction id missing', 'error');
      return;
    }

    setEnquiring(true);
    try {
      const result = await dmt3Service.adminEnquireTransaction(enquiryId);
      const message =
        result.status ||
        (typeof (result.raw as { message?: string })?.message === 'string'
          ? (result.raw as { message: string }).message
          : 'Enquiry completed');
      showToast(message, 'success');

      const mapped = mapSingleDmt3Transaction(result.raw);
      if (mapped) {
        setItem(prev => ({ ...prev, ...mapped, status: mapped.status || result.status || prev.status }));
      } else if (result.status) {
        setItem(prev => ({ ...prev, status: result.status }));
      }

      if (item.id) {
        try {
          const fresh = await dmt3Service.getTransaction(item.id);
          const refreshed = mapSingleDmt3Transaction(fresh);
          if (refreshed) {
            setItem(prev => ({ ...prev, ...refreshed }));
          }
        } catch {
          // Keep enquiry merge if refresh fails.
        }
      }
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to enquire transaction'), 'error');
    } finally {
      setEnquiring(false);
    }
  }, [enquiring, isCoolingDown, item.id, item.reference, item.status]);

  const shareReceipt = useCallback(async () => {
    setSharing(true);
    try {
      await share();
    } catch {
      showToast('Unable to share receipt', 'error');
    } finally {
      setSharing(false);
    }
  }, [share]);

  const downloadReceipt = useCallback(async () => {
    setSharing(true);
    try {
      await share();
      showToast('Use share sheet to save the receipt image', 'success');
    } catch {
      showToast('Unable to prepare receipt image', 'error');
    } finally {
      setSharing(false);
    }
  }, [share]);

  const onNeedHelp = useCallback(() => {
    Alert.alert('Need Help', 'Contact PayTrue support for this transaction.', [
      {
        text: 'Call Support',
        onPress: () => Linking.openURL('tel:1800000000').catch(() => undefined),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, []);

  const onComplaint = useCallback(() => {
    Alert.alert(
      'Raise Complaint',
      `Reference: ${item.reference || item.transactionId || 'N/A'}\n\nOur support team will review this transfer.`,
      [
        {
          text: 'Submit',
          onPress: () => showToast('Complaint request noted', 'success'),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  }, [item.reference, item.transactionId]);

  const onRepeat = useCallback(() => {
    navigation.navigate('Dmt3AdminLedger');
  }, [navigation]);

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={DETAIL_COLORS.background}
      />
      <TransactionHeader
        onBack={() => navigation.goBack()}
        subtitle="DMT3 Admin Transfer"
        mode={item.transferMode || 'IMPS'}
        dateTime={formatDetailDateLine(item.createdAt)}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + Spacing['5xl'] },
        ]}>
        <Animated.View entering={FadeIn.duration(320)} style={styles.stack}>
          <StatusCard
            status={item.status}
            receiverName={item.beneficiaryName}
            bankName={item.bankName}
            accountNumber={item.beneficiaryAccount}
            ifsc={item.ifsc}
            amount={payment.amount}
          />

          <InfoCard
            title="Transaction Information"
            rows={txnInfoRows}
            delay={80}
          />

          <InfoCard title="Sender Details" rows={senderRows} delay={140} />

          <InfoCard
            title="Beneficiary Details"
            rows={beneficiaryRows}
            delay={200}
          />

          <SummaryCard
            amount={payment.amount}
            charge={payment.charges}
            gst={payment.gst}
            totalDebited={payment.totalDebited}
            balanceBefore={payment.openingBalance}
            balanceAfter={payment.closingBalance}
            delay={260}
          />

          <TimelineCard steps={timeline} delay={320} />

          <ShareableReceipt
            ref={receiptRef}
            data={receiptData}
            showShareButton={false}
          />

          {showEnquiry ? (
            <View style={styles.enquiryBlock}>
              <GradientButton
                title="Check Transaction Status"
                onPress={() => void onEnquire()}
                loading={enquiring}
                disabled={isCoolingDown}
              />
              {isCoolingDown ? (
                <Text style={styles.cooldownText}>
                  Transaction enquiry will be available after 30 seconds. (
                  {remainingSec}s)
                </Text>
              ) : null}
            </View>
          ) : null}

          <ActionButtons
            downloading={sharing}
            onDownload={downloadReceipt}
            onShare={shareReceipt}
            onNeedHelp={onNeedHelp}
            onComplaint={onComplaint}
            onRepeat={onRepeat}
          />
        </Animated.View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: DETAIL_COLORS.background,
  },
  content: {
    paddingHorizontal: Spacing.xl,
  },
  stack: {
    gap: Spacing.lg,
  },
  enquiryBlock: {
    gap: Spacing.sm,
  },
  cooldownText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: DETAIL_COLORS.secondary,
    textAlign: 'center',
  },
});

export const Dmt3AdminLedgerDetailScreen = memo(
  Dmt3AdminLedgerDetailScreenComponent,
);
