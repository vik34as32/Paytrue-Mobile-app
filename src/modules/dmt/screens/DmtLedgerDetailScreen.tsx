import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShareableReceipt } from '@/components/ReceiptCard';
import { showToast } from '@/components/common/AppToast';
import { Spacing } from '@/constants/spacing';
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
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { mapDmtLedgerReceiptData } from '@/utils/mapReceiptData';

type Props = NativeStackScreenProps<DmtStackParamList, 'DmtLedgerDetail'>;

const DmtLedgerDetailScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const item = route.params.transaction;
  const [sharing, setSharing] = useState(false);
  const { receiptRef, share } = useShareReceipt();

  const payment = useMemo(() => getPaymentBreakdown(item), [item]);
  const timeline = useMemo(() => buildTimeline(item), [item]);
  const receiptData = useMemo(
    () =>
      mapDmtLedgerReceiptData(item, {
        amount: payment.amount,
        charges: payment.charges,
        gst: payment.gst,
        closingBalance: payment.closingBalance,
      }),
    [item, payment],
  );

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
        icon: 'api',
        label: 'API Provider',
        value: 'InstantPay',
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
    Alert.alert(
      'Need Help',
      'Contact PayTrue support for this transaction.',
      [
        {
          text: 'Call Support',
          onPress: () => Linking.openURL('tel:1800000000').catch(() => undefined),
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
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
    navigation.navigate('BeneficiaryList');
  }, [navigation]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={DETAIL_COLORS.background} />
      <TransactionHeader
        onBack={() => navigation.goBack()}
        subtitle="DMT Transfer"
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
});

export const DmtLedgerDetailScreen = memo(DmtLedgerDetailScreenComponent);
