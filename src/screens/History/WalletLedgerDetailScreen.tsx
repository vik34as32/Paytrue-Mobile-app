import React, { memo, useMemo } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '@/components/common/Button';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import {
  LedgerDetailRow,
  LedgerHeroCard,
  LedgerPartyCard,
  LedgerSectionCard,
} from '@/modules/walletLedger/components/LedgerDetailParts';
import {
  formatLedgerDateTime,
  formatLedgerINR,
  isLedgerCredit,
} from '@/modules/walletLedger/utils/format';
import type { HistoryStackParamList } from '@/navigation/history.types';
import { useAppSelector } from '@/redux/hooks';

type Props = NativeStackScreenProps<HistoryStackParamList, 'LedgerDetail'>;

const WalletLedgerDetailScreenComponent = ({ navigation, route }: Props) => {
  const { ledgerId } = route.params;
  const { items, selected } = useAppSelector(state => state.walletLedger);

  const item = useMemo(() => {
    if (selected?.id === ledgerId) {
      return selected;
    }
    return items.find(entry => entry.id === ledgerId) || null;
  }, [items, ledgerId, selected]);

  const shareReceipt = async () => {
    if (!item) {
      return;
    }
    const credit = isLedgerCredit(
      item.transactionType,
      item.amountCr,
      item.amountDr,
    );
    const amount =
      item.transactionAmount || item.amountCr || item.amountDr || 0;
    const lines = [
      'PayTrue — Wallet Ledger',
      `Type: ${item.transactionType || '—'}`,
      `Status: ${item.status || '—'}`,
      `Amount: ${credit ? '+' : '-'}${formatLedgerINR(amount)}`,
      `Service: ${item.serviceType || item.service || '—'}`,
      `Ledger No: ${item.ledgerNo || '—'}`,
      `Reference: ${item.referenceId || '—'}`,
      `Txn ID: ${item.transactionId || '—'}`,
      `Opening: ${formatLedgerINR(item.openingBalance)}`,
      `Closing: ${formatLedgerINR(item.closingBalance)}`,
      `Date: ${formatLedgerDateTime(item.date, item.time, item.createdAt)}`,
    ];
    try {
      await Share.share({ message: lines.join('\n') });
    } catch {
      showToast('Unable to share', 'error');
    }
  };

  if (!item) {
    return (
      <DmtScreen title="Ledger Detail" onBack={() => navigation.goBack()}>
        <EmptyState
          icon="file-search-outline"
          title="Entry not found"
          subtitle="Go back and open the ledger entry again"
        />
      </DmtScreen>
    );
  }

  const displayAmount =
    item.transactionAmount || item.amountCr || item.amountDr || 0;
  const dateLabel = formatLedgerDateTime(
    item.date,
    item.time,
    item.createdAt,
  );
  const subtitle = item.ledgerNo || item.referenceId || 'Transaction details';

  return (
    <DmtScreen
      title="Ledger Detail"
      subtitle={subtitle}
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footer}>
          <Button
            title="Share Receipt"
            onPress={shareReceipt}
            showArrow={false}
          />
        </View>
      }>
      <LedgerHeroCard
        amount={displayAmount}
        transactionType={item.transactionType}
        status={item.status}
        serviceLabel={item.serviceType || item.service}
        dateLabel={dateLabel}
        walletType={item.walletType}
        amountCr={item.amountCr}
        amountDr={item.amountDr}
      />

      <LedgerSectionCard title="Payment Summary" icon="cash-multiple" delay={40}>
        <LedgerDetailRow
          label="Transaction Amount"
          value={formatLedgerINR(displayAmount)}
          emphasize
        />
        <LedgerDetailRow
          label="Amount CR"
          value={formatLedgerINR(item.amountCr)}
          valueColor={item.amountCr > 0 ? Colors.successDark : undefined}
        />
        <LedgerDetailRow
          label="Amount DR"
          value={formatLedgerINR(item.amountDr)}
          valueColor={item.amountDr > 0 ? Colors.danger : undefined}
        />
        <LedgerDetailRow label="Charge" value={formatLedgerINR(item.charge)} />
        <LedgerDetailRow label="GST" value={formatLedgerINR(item.gst)} />
        <LedgerDetailRow
          label="Commission"
          value={formatLedgerINR(item.commission)}
        />
        <LedgerDetailRow label="TDS" value={formatLedgerINR(item.tds)} />
        <LedgerDetailRow
          label="Opening Balance"
          value={formatLedgerINR(item.openingBalance)}
        />
        <LedgerDetailRow
          label="Closing Balance"
          value={formatLedgerINR(item.closingBalance)}
          emphasize
          last
        />
      </LedgerSectionCard>

      <LedgerSectionCard title="Transaction" icon="swap-horizontal" delay={80}>
        <LedgerDetailRow
          label="Ledger Number"
          value={item.ledgerNo || '—'}
          copyable
        />
        <LedgerDetailRow
          label="Transaction ID"
          value={item.transactionId || '—'}
          copyable
        />
        <LedgerDetailRow
          label="Reference ID"
          value={item.referenceId || '—'}
          copyable
        />
        <LedgerDetailRow label="Service" value={item.service || '—'} />
        <LedgerDetailRow
          label="Service Type"
          value={item.serviceType || '—'}
        />
        <LedgerDetailRow
          label="Txn Type"
          value={item.transactionType || '—'}
        />
        <LedgerDetailRow label="Wallet Type" value={item.walletType || '—'} />
        <LedgerDetailRow label="Status" value={item.status || '—'} />
        <LedgerDetailRow
          label="Description"
          value={item.description || '—'}
        />
        <LedgerDetailRow
          label="Remarks"
          value={item.remarks || '—'}
          last
        />
      </LedgerSectionCard>

      <LedgerSectionCard title="References" icon="link-variant" delay={120}>
        <LedgerDetailRow
          label="API Reference"
          value={item.apiReference || '—'}
          copyable
        />
        <LedgerDetailRow
          label="Operator Reference"
          value={item.operatorReference || '—'}
          copyable
        />
        <LedgerDetailRow label="Date" value={item.date || '—'} />
        <LedgerDetailRow label="Time" value={item.time || '—'} />
        <LedgerDetailRow
          label="Created At"
          value={item.createdAt || dateLabel}
          last
        />
      </LedgerSectionCard>

      {item.retailer || item.retailerId ? (
        <LedgerPartyCard
          title="Retailer"
          icon="storefront-outline"
          name={item.retailer?.name || '—'}
          code={item.retailer?.userCode}
          mobile={item.retailer?.mobile}
          id={item.retailerId || item.retailer?.id}
          delay={160}
        />
      ) : null}

      {item.agent || item.agentId ? (
        <LedgerPartyCard
          title="Agent"
          icon="account-tie-outline"
          name={item.agent?.name || '—'}
          code={item.agent?.userCode}
          id={item.agentId || item.agent?.id}
          delay={200}
        />
      ) : null}

      <View style={styles.directionHint}>
        {/* subtle spacer for footer */}
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  footer: {
    gap: Spacing.sm,
  },
  directionHint: {
    height: Spacing.md,
  },
});

export const WalletLedgerDetailScreen = memo(WalletLedgerDetailScreenComponent);
