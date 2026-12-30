import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CopyField,
  LedgerDetailSkeleton,
  ResponseCard,
  SettlementCard,
  StatusCard,
  SummaryCard,
  SupportCard,
  TimelineCard,
  TransactionHeader,
  useLedgerTheme,
  type LedgerSupportAction,
} from '@/components/ledger';
import {
  buildUpiAtmReceiptText,
  buildUpiAtmSettlementRows,
  buildUpiAtmSummaryRows,
  buildUpiAtmTimeline,
  pickResponseCode,
} from '@/components/ledger/mapUpiAtmLedgerView';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { LEGAL_CONTACT } from '@/modules/legal/constants/contact';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { upiAtmService } from '@/modules/aeps/services/upiAtm.service';
import type { UpiAtmHistoryItem } from '@/modules/aeps/types/upiAtm.types';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';
import { Spacing } from '@/constants/spacing';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmLedgerDetail'>;

const mergeStatusIntoItem = (
  base: UpiAtmHistoryItem,
  status: Awaited<ReturnType<typeof upiAtmService.getStatus>>,
): UpiAtmHistoryItem => ({
  ...base,
  status: status.status || base.status,
  amount: status.amount || base.amount,
  customerMobile: status.customerMobile || base.customerMobile,
  txnId: status.txnId || base.txnId,
  referenceId: status.referenceId || base.referenceId,
  providerReference: status.providerReference || base.providerReference,
  rrn: status.rrn || base.rrn,
  createdAt: status.createdAt || base.createdAt,
  completedAt: status.completedAt || base.completedAt,
  responseMessage: status.responseMessage || base.responseMessage,
  remarks: status.remarks || base.remarks,
  walletSettlementStatus:
    status.walletSettlementStatus || base.walletSettlementStatus,
  qrStatus: status.qrStatus || base.qrStatus,
  charges: status.charges ?? base.charges,
  gst: status.gst ?? base.gst,
  commission: status.commission ?? base.commission,
  transferAmount: status.transferAmount || base.transferAmount,
  creditedAmount: status.creditedAmount || base.creditedAmount,
  raw: { ...base.raw, ...status.raw },
});

const UpiAtmLedgerDetailScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const theme = useLedgerTheme();
  const [booting, setBooting] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [item, setItem] = useState(route.params.item);

  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 420);
    return () => clearTimeout(t);
  }, []);

  const txnId = item.txnId || item.referenceId || item.id;
  const success = isUpiAtmSuccess(item.status);
  const failed = isUpiAtmFailed(item.status);
  const pending = !success && !failed;

  const summaryRows = useMemo(() => buildUpiAtmSummaryRows(item), [item]);
  const settlementRows = useMemo(
    () => buildUpiAtmSettlementRows(item),
    [item],
  );
  const timeline = useMemo(() => buildUpiAtmTimeline(item), [item]);
  const receiptText = useMemo(() => buildUpiAtmReceiptText(item), [item]);
  const dateTime = [item.date, item.time].filter(Boolean).join(' · ') || '—';

  const onShare = useCallback(async () => {
    try {
      await Share.share({ message: receiptText });
    } catch {
      // dismissed
    }
  }, [receiptText]);

  const onDownload = useCallback(() => {
    Share.share({ message: receiptText }).catch(() => undefined);
    Alert.alert('Receipt ready', 'Use the share sheet to save or print.');
  }, [receiptText]);

  const onRefreshStatus = useCallback(async () => {
    if (refreshing) {
      return;
    }
    setRefreshing(true);
    try {
      const status = await upiAtmService.getStatus({
        referenceId: item.referenceId || item.txnId || undefined,
        txnId: item.txnId || undefined,
        externalRef: item.referenceId || undefined,
        providerReference: item.providerReference || undefined,
        amount: item.amount,
        customerMobile: item.customerMobile,
      });
      setItem(prev => mergeStatusIntoItem(prev, status));
      showToast('Status updated', 'success');
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to refresh status',
        'error',
      );
    } finally {
      setRefreshing(false);
    }
  }, [item, refreshing]);

  const onSupport = useCallback(
    async (action: LedgerSupportAction) => {
      if (action === 'share') {
        await onShare();
        return;
      }
      if (action === 'download') {
        onDownload();
        return;
      }
      if (action === 'call') {
        try {
          await Linking.openURL(`tel:${LEGAL_CONTACT.phone}`);
        } catch {
          showToast('Unable to place call', 'info');
        }
        return;
      }
      if (action === 'email') {
        try {
          await Linking.openURL(
            `mailto:${LEGAL_CONTACT.email}?subject=${encodeURIComponent(
              `UPI ATM ${txnId}`,
            )}`,
          );
        } catch {
          showToast('Unable to open email', 'info');
        }
        return;
      }
      // Raise ticket — guide retailer into Profile → Raise Ticket
      showToast('Open Profile → Raise Ticket for this transaction', 'info');
      try {
        const parent = navigation.getParent();
        parent?.navigate('Home' as never);
      } catch {
        // ignore navigation edge cases
      }
    },
    [navigation, onDownload, onShare, txnId],
  );

  const stickyTitle = pending
    ? 'Refresh Status'
    : success
      ? 'Download Receipt'
      : 'Retry Status';

  const onStickyPress = useCallback(() => {
    if (success) {
      onDownload();
      return;
    }
    void onRefreshStatus();
  }, [onDownload, onRefreshStatus, success]);

  if (booting) {
    return (
      <View style={[styles.root, { backgroundColor: theme.background }]}>
        <StatusBar
          barStyle={theme.statusBar}
          backgroundColor={theme.background}
        />
        <LedgerDetailSkeleton theme={theme} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.surface} />
      <TransactionHeader
        title="Transaction Details"
        transactionId={txnId}
        topInset={insets.top}
        theme={theme}
        onBack={() => navigation.goBack()}
        onShare={onShare}
        rightCopySlot={
          <CopyField value={txnId} label="Transaction ID" theme={theme} />
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingTop: Spacing.lg,
          paddingBottom: insets.bottom + 120,
        }}>
        <StatusCard
          status={item.status}
          amountLabel={formatINR(item.amount)}
          customerMobile={item.customerMobile}
          serviceType="UPI ATM"
          dateTime={dateTime}
          theme={theme}
        />
        <SummaryCard rows={summaryRows} theme={theme} />
        <SettlementCard rows={settlementRows} theme={theme} />
        <TimelineCard steps={timeline} theme={theme} />
        <ResponseCard
          responseCode={pickResponseCode(item)}
          responseMessage={item.responseMessage || '—'}
          remarks={item.remarks || '—'}
          theme={theme}
        />
        <SupportCard theme={theme} onAction={onSupport} />
      </ScrollView>

      <View
        style={[
          styles.sticky,
          {
            paddingBottom: insets.bottom + Spacing.md,
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
        ]}>
        <Button
          title={stickyTitle}
          onPress={onStickyPress}
          loading={refreshing}
          showArrow={false}
          style={styles.stickyBtn}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  sticky: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  stickyBtn: {
    borderRadius: 16,
  },
});

export const UpiAtmLedgerDetailScreen = memo(UpiAtmLedgerDetailScreenComponent);
