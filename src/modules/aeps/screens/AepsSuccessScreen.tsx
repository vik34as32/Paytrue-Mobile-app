import React, { memo, useEffect, useMemo } from 'react';
import { Alert, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { MiniStatementResultModal } from '@/modules/aeps/components/MiniStatementResultModal';
import { useAepsPostTxnRefresh } from '@/modules/aeps/hooks/useAepsPostTxnRefresh';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import {
  isFailedAepsStatus,
  isSuccessAepsStatus,
} from '@/modules/aeps/utils/aepsHelpers';
import { mapMiniStatementModalView } from '@/modules/aeps/utils/mapMiniStatementModalView';
import { requiresWalletSettlement } from '@/modules/aeps/utils/aepsSettlement';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SummaryRow } from '@/modules/dmt/components/SummaryRow';
import { maskAadhaar } from '@/modules/profile/utils/mask';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsSuccess'>;

const serviceTitle = (service?: string | null) => {
  switch (service) {
    case 'cash_withdrawal':
      return 'Cash Withdrawal';
    case 'cash_deposit':
      return 'Cash Deposit';
    case 'balance_enquiry':
      return 'Balance Enquiry';
    case 'mini_statement':
      return 'Mini Statement';
    case 'aadhaar_pay':
      return 'Aadhaar Pay';
    default:
      return 'AEPS Transaction';
  }
};

type ReceiptTone = 'success' | 'failed' | 'pending';

const resolveTone = (
  status: string,
  finalOutcome?: string,
): ReceiptTone => {
  if (finalOutcome === 'SUCCESS') {
    return 'success';
  }
  if (finalOutcome === 'FAILED') {
    return 'failed';
  }
  if (finalOutcome === 'PENDING') {
    return 'pending';
  }
  if (isSuccessAepsStatus(status)) {
    return 'success';
  }
  if (isFailedAepsStatus(status)) {
    return 'failed';
  }
  return 'pending';
};

const toneConfig: Record<
  ReceiptTone,
  {
    colors: [string, string];
    icon: string;
    iconColor: string;
    label: string;
    headline: string;
  }
> = {
  success: {
    colors: [Colors.success, Colors.successDark],
    icon: 'check',
    iconColor: Colors.success,
    label: 'Success',
    headline: 'Transaction Successful',
  },
  failed: {
    colors: [Colors.danger, '#B91C1C'],
    icon: 'close',
    iconColor: Colors.danger,
    label: 'Failed',
    headline: 'Transaction Failed',
  },
  pending: {
    colors: ['#F59E0B', '#D97706'],
    icon: 'clock-outline',
    iconColor: '#D97706',
    label: 'Pending',
    headline: 'Transaction Pending',
  },
};

const fmtMoney = (value?: number) =>
  Number.isFinite(value) ? formatINR(value as number) : '—';

const AepsSuccessScreenComponent = ({ navigation }: Props) => {
  const lastTxnResult = useAepsStore(state => state.lastTxnResult);
  const resetTxnDraft = useAepsStore(state => state.resetTxnDraft);
  const banks = useAepsStore(state => state.banks);
  const selectedBankId = useAepsStore(state => state.selectedBankId);
  const selectedBankIin = useAepsStore(state => state.selectedBankIin);
  const aadhaarNumber = useAepsStore(state => state.aadhaarNumber);
  const customerMobile = useAepsStore(state => state.customerMobile);
  const refreshAfterTxn = useAepsPostTxnRefresh();

  const status = lastTxnResult?.status?.trim() || 'UNKNOWN';
  const tone = resolveTone(status, lastTxnResult?.finalOutcome);
  const config = toneConfig[tone];
  const success = tone === 'success';
  const isCashFlow = requiresWalletSettlement(lastTxnResult?.service);

  const bankName = useMemo(() => {
    if (lastTxnResult?.bankName) {
      return lastTxnResult.bankName;
    }
    const match = banks.find(
      bank =>
        bank.id === selectedBankId ||
        bank.iin === selectedBankIin ||
        String(bank.iin) === String(selectedBankIin),
    );
    return match?.name || '—';
  }, [banks, lastTxnResult?.bankName, selectedBankId, selectedBankIin]);

  const when = useMemo(() => new Date(), []);
  const dateStr = when.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = when.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  useEffect(() => {
    if (success) {
      void refreshAfterTxn();
    }
  }, [refreshAfterTxn, success]);

  const amount = lastTxnResult?.amount ?? 0;
  const balance = lastTxnResult?.balance;
  const closing =
    Number.isFinite(lastTxnResult?.closingBalance)
      ? lastTxnResult?.closingBalance
      : balance;
  const opening = lastTxnResult?.openingBalance;
  const walletMoved =
    lastTxnResult?.service === 'cash_deposit'
      ? Number.isFinite(lastTxnResult?.walletDebit)
        ? lastTxnResult?.walletDebit
        : amount
      : Number.isFinite(lastTxnResult?.walletCredit)
        ? lastTxnResult?.walletCredit
        : amount;

  const referenceId = lastTxnResult?.externalRef || '—';
  const transactionId = lastTxnResult?.transactionId || '—';
  const rrn = lastTxnResult?.rrn || '—';
  const customerName = lastTxnResult?.customerName || '—';

  const receiptText = [
    'PayTrue — AEPS Receipt',
    `Service: ${serviceTitle(lastTxnResult?.service)}`,
    `Status: ${success ? 'SUCCESS' : status}`,
    amount > 0 ? `Amount: ${formatINR(amount)}` : '',
    isCashFlow && Number.isFinite(walletMoved)
      ? lastTxnResult?.service === 'cash_deposit'
        ? `Wallet Debited: ${fmtMoney(walletMoved)}`
        : `Wallet Credited: ${fmtMoney(walletMoved)}`
      : '',
    lastTxnResult?.service === 'balance_enquiry' && Number.isFinite(balance)
      ? `Bank account balance: ${fmtMoney(balance)}`
      : '',
    lastTxnResult?.service === 'balance_enquiry' && lastTxnResult?.accountNumber
      ? `Account: ${lastTxnResult.accountNumber}`
      : '',
    lastTxnResult?.service !== 'balance_enquiry' && Number.isFinite(opening)
      ? `Opening Balance: ${fmtMoney(opening)}`
      : '',
    lastTxnResult?.service !== 'balance_enquiry' && Number.isFinite(closing)
      ? `Closing Balance: ${fmtMoney(closing)}`
      : '',
    `Reference ID: ${referenceId}`,
    `Transaction ID: ${transactionId}`,
    rrn && rrn !== '—' ? `RRN: ${rrn}` : '',
    `Customer Name: ${customerName}`,
    `Customer Mobile: ${customerMobile || '—'}`,
    `Aadhaar: ${aadhaarNumber ? maskAadhaar(aadhaarNumber) : '—'}`,
    `Bank: ${bankName}`,
    `Date: ${dateStr}`,
    `Time: ${timeStr}`,
    lastTxnResult?.message ? `Message: ${lastTxnResult.message}` : '',
    ...(lastTxnResult?.miniStatement?.length
      ? [
          '',
          '--- Mini Statement ---',
          ...lastTxnResult.miniStatement.map(
            row =>
              `${row.date}  ${row.narration}  ${row.type || ''} ${row.amount}`,
          ),
        ]
      : []),
  ]
    .filter(Boolean)
    .join('\n');

  const goDashboard = () => {
    resetTxnDraft();
    navigation.navigate('AepsDashboard');
  };

  const onShare = async () => {
    try {
      await Share.share({ message: receiptText });
    } catch {
      // dismissed
    }
  };

  const onDownload = () => {
    Share.share({ message: receiptText }).catch(() => undefined);
    Alert.alert('Receipt ready', 'Use the share sheet to save or share the receipt.');
  };

  const onPrint = () => {
    Share.share({ message: receiptText }).catch(() => undefined);
    Alert.alert('Receipt ready', 'Use the share sheet to save or print.');
  };

  if (lastTxnResult?.service === 'mini_statement') {
    const view = mapMiniStatementModalView(lastTxnResult, {
      bankName,
      aadhaar: aadhaarNumber,
      mobile: customerMobile,
    });
    return (
      <View style={{ flex: 1, backgroundColor: '#071433' }}>
        <MiniStatementResultModal
          visible
          view={view}
          onClose={goDashboard}
          onNewEnquiry={() => {
            resetTxnDraft();
            navigation.navigate('SelectBank');
          }}
        />
      </View>
    );
  }

  return (
    <DmtScreen title="Receipt" scrollable>
      <LinearGradient colors={config.colors} style={styles.header}>
        <View style={styles.tick}>
          <MaterialCommunityIcons
            name={config.icon as 'check'}
            size={34}
            color={config.iconColor}
          />
        </View>
        <Text style={styles.headerTitle}>{config.headline}</Text>
        <Text style={styles.serviceLabel}>
          {serviceTitle(lastTxnResult?.service)}
        </Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusBadgeText}>{config.label}</Text>
        </View>
        {lastTxnResult?.service === 'balance_enquiry' &&
        Number.isFinite(balance) ? (
          <Text style={styles.amount}>{formatINR(balance as number)}</Text>
        ) : amount > 0 ? (
          <Text style={styles.amount}>{formatINR(amount)}</Text>
        ) : null}
        {success && isCashFlow ? (
          <Text style={styles.balance}>Wallet Updated Successfully</Text>
        ) : lastTxnResult?.service === 'balance_enquiry' &&
          Number.isFinite(balance) ? (
          <Text style={styles.balance}>Bank account balance</Text>
        ) : Number.isFinite(closing) ? (
          <Text style={styles.balance}>
            Balance: {fmtMoney(closing)}
          </Text>
        ) : null}
        {!success && (lastTxnResult?.settlementReason || lastTxnResult?.message) ? (
          <Text style={styles.reason}>
            {lastTxnResult?.settlementReason || lastTxnResult?.message}
          </Text>
        ) : null}
      </LinearGradient>

      <DmtCard>
        {lastTxnResult?.service === 'balance_enquiry' ? (
          <>
            <SummaryRow
              label="Bank account balance"
              value={
                Number.isFinite(balance) ? formatINR(balance as number) : '—'
              }
              emphasize
            />
            <SummaryRow label="Bank name" value={bankName} />
            <SummaryRow
              label="Account number"
              value={lastTxnResult?.accountNumber || '—'}
            />
            <SummaryRow label="Transaction ID" value={transactionId} />
            {rrn && rrn !== '—' ? (
              <SummaryRow label="Bank RRN" value={rrn} />
            ) : null}
            <SummaryRow label="Reference ID" value={referenceId} />
            <SummaryRow
              label="Transaction time"
              value={`${dateStr} · ${timeStr}`}
            />
            <SummaryRow label="Status" value={status} emphasize />
          </>
        ) : isCashFlow ? (
          <>
            <SummaryRow
              label="Amount"
              value={amount > 0 ? formatINR(amount) : '—'}
              emphasize
            />
            <SummaryRow label="Reference ID" value={referenceId} />
            <SummaryRow label="Transaction ID" value={transactionId} />
            <SummaryRow label="RRN" value={rrn} />
            <SummaryRow label="Bank Name" value={bankName} />
            <SummaryRow label="Customer Name" value={customerName} />
            <SummaryRow
              label="Customer Mobile"
              value={customerMobile || '—'}
            />
            <SummaryRow
              label="Aadhaar"
              value={aadhaarNumber ? maskAadhaar(aadhaarNumber) : '—'}
            />
            <SummaryRow
              label={
                lastTxnResult?.service === 'cash_deposit'
                  ? 'Wallet Debited'
                  : 'Wallet Credited'
              }
              value={fmtMoney(walletMoved)}
              emphasize
            />
            <SummaryRow label="Opening Balance" value={fmtMoney(opening)} />
            <SummaryRow label="Closing Balance" value={fmtMoney(closing)} />
            {Number.isFinite(lastTxnResult?.commission) ? (
              <SummaryRow
                label="Commission"
                value={fmtMoney(lastTxnResult?.commission)}
              />
            ) : null}
            <SummaryRow
              label="Date & Time"
              value={`${dateStr} · ${timeStr}`}
            />
            <SummaryRow
              label="Status"
              value={success ? 'SUCCESS' : status}
              emphasize
            />
            {lastTxnResult?.providerStatus ? (
              <SummaryRow
                label="Provider Status"
                value={lastTxnResult.providerStatus}
              />
            ) : null}
            {lastTxnResult?.walletStatus ? (
              <SummaryRow
                label="Wallet Status"
                value={lastTxnResult.walletStatus}
              />
            ) : null}
            {lastTxnResult?.ledgerStatus ? (
              <SummaryRow
                label="Ledger Status"
                value={lastTxnResult.ledgerStatus}
              />
            ) : null}
            {lastTxnResult?.message ? (
              <SummaryRow label="Message" value={lastTxnResult.message} />
            ) : null}
          </>
        ) : (
          <>
            <SummaryRow
              label="Service"
              value={serviceTitle(lastTxnResult?.service)}
            />
            <SummaryRow label="Transaction ID" value={transactionId} />
            <SummaryRow label="RRN" value={rrn} />
            <SummaryRow label="Reference ID" value={referenceId} />
            <SummaryRow
              label="Customer Mobile"
              value={customerMobile || '—'}
            />
            <SummaryRow
              label="Aadhaar"
              value={aadhaarNumber ? maskAadhaar(aadhaarNumber) : '—'}
            />
            <SummaryRow label="Bank Name" value={bankName} />
            <SummaryRow label="Date" value={dateStr} />
            <SummaryRow label="Time" value={timeStr} />
            <SummaryRow label="Status" value={status} emphasize />
            {lastTxnResult?.message ? (
              <SummaryRow label="Message" value={lastTxnResult.message} />
            ) : null}
          </>
        )}
      </DmtCard>

      {lastTxnResult?.miniStatement?.length ? (
        <DmtCard style={styles.statementCard}>
          <Text style={styles.statementTitle}>Mini Statement</Text>
          {lastTxnResult.miniStatement.map((row, index) => (
            <View key={`${row.date}-${index}`} style={styles.statementRow}>
              <View style={styles.statementLeft}>
                <Text style={styles.statementDate}>{row.date}</Text>
                <Text style={styles.statementNarration}>{row.narration}</Text>
              </View>
              <Text style={styles.statementAmount}>
                {row.type ? `${row.type} ` : ''}
                {row.amount}
              </Text>
            </View>
          ))}
        </DmtCard>
      ) : null}

      <View style={styles.shareRow}>
        {success ? (
          <>
            <Pressable style={styles.outlineBtn} onPress={onPrint}>
              <MaterialCommunityIcons
                name="printer-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.outlineText}>Print</Text>
            </Pressable>
            <Pressable style={styles.outlineBtn} onPress={onDownload}>
              <MaterialCommunityIcons
                name="download-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.outlineText}>Download</Text>
            </Pressable>
            <Pressable style={styles.outlineBtn} onPress={onShare}>
              <MaterialCommunityIcons
                name="share-variant-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.outlineText}>Share</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable style={styles.outlineBtn} onPress={onShare}>
              <MaterialCommunityIcons
                name="share-variant-outline"
                size={18}
                color={Colors.primary}
              />
              <Text style={styles.outlineText}>Share Details</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.actions}>
        <GradientButton title="Done" onPress={goDashboard} />
        {!success ? (
          <Pressable
            style={styles.secondary}
            onPress={() => {
              navigation.navigate('SelectBank');
            }}>
            <Text style={styles.secondaryText}>Retry</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.secondary}
            onPress={() => {
              resetTxnDraft();
              navigation.navigate('SelectBank');
            }}>
            <Text style={styles.secondaryText}>New Transaction</Text>
          </Pressable>
        )}
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    borderRadius: Radius.card,
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
    marginBottom: Spacing.lg,
  },
  tick: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
    textAlign: 'center',
  },
  serviceLabel: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.9)',
  },
  statusBadge: {
    marginTop: Spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  amount: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['3xl'],
    color: Colors.white,
  },
  balance: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: 'rgba(255,255,255,0.92)',
  },
  reason: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  statementCard: {
    marginTop: Spacing.md,
  },
  statementTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  statementRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  statementLeft: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  statementDate: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  statementNarration: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  statementAmount: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  shareRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  outlineBtn: {
    flex: 1,
    height: 44,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.white,
  },
  outlineText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  actions: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
    paddingBottom: Spacing['2xl'],
  },
  secondary: {
    height: 48,
    borderRadius: Radius.lg,
    borderWidth: 1,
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
});

export const AepsSuccessScreen = memo(AepsSuccessScreenComponent);
