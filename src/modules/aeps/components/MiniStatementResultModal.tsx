import React, { memo } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { PayTrueWordmark } from '@/components/ReceiptCard/PayTrueWordmark';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { CopyReference } from '@/modules/aeps/components/ledger/CopyReference';
import { isFailedAepsStatus, isSuccessAepsStatus } from '@/modules/aeps/utils/aepsHelpers';
import type { MiniStatementModalView } from '@/modules/aeps/utils/mapMiniStatementModalView';
import { formatMiniStatementWhen } from '@/modules/aeps/utils/mapMiniStatementModalView';
import { formatINR } from '@/utils/currency';

interface MiniStatementResultModalProps {
  visible: boolean;
  view: MiniStatementModalView;
  onClose: () => void;
  onNewEnquiry: () => void;
}

const AEPS_NAVY = '#071433';
const AEPS_BLUE = '#1D4ED8';

const Row = ({
  label,
  value,
  copy,
}: {
  label: string;
  value?: string;
  copy?: boolean;
}) => {
  if (!value) {
    return null;
  }
  return (
    <View style={styles.gridItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      {copy ? (
        <CopyReference value={value} />
      ) : (
        <Text style={styles.metaValue}>{value}</Text>
      )}
    </View>
  );
};

const MiniStatementResultModalComponent = ({
  visible,
  view,
  onClose,
  onNewEnquiry,
}: MiniStatementResultModalProps) => {
  const success = isSuccessAepsStatus(view.status);
  const failed = isFailedAepsStatus(view.status);
  const when = formatMiniStatementWhen(view.createdAt, view.timestamp);
  const hasBankBal = Number.isFinite(view.bankAccountBalance);
  const hasCharge =
    Number.isFinite(view.payableValue) && (view.payableValue as number) > 0;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.card}>
          <LinearGradient
            colors={
              failed
                ? ['#3F0D12', '#7F1D1D', '#B91C1C']
                : [AEPS_NAVY, '#0E2A6B', AEPS_BLUE]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}>
            <Text style={styles.chip}>MINI STATEMENT</Text>
            <Animated.View entering={ZoomIn.delay(80)} style={styles.tick}>
              <MaterialCommunityIcons
                name={failed ? 'close' : success ? 'check' : 'clock-outline'}
                size={26}
                color={failed ? '#DC2626' : success ? '#059669' : '#D97706'}
              />
            </Animated.View>
            <Text style={styles.heroKicker}>
              {view.message || (success ? 'Transaction Successful' : view.status)}
            </Text>
            {hasBankBal ? (
              <Text style={styles.heroAmount}>
                {formatINR(view.bankAccountBalance)}
              </Text>
            ) : (
              <Text style={styles.heroStatus}>{view.status}</Text>
            )}
          </LinearGradient>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}>
            <View style={styles.bankRow}>
              <BankLogoBadge bankName={view.bankName} size={52} />
              <View style={styles.bankCopy}>
                <Text style={styles.metaLabel}>Bank name</Text>
                <Text style={styles.bankName}>{view.bankName || '—'}</Text>
                {view.customerName ? (
                  <Text style={styles.holder}>{view.customerName}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.grid}>
              <Row label="Account number" value={view.accountNumber} />
              <Row label="Aadhaar" value={view.aadhaarMasked} />
              <Row
                label="Customer mobile"
                value={view.customerMobile ? `+91 ${view.customerMobile}` : ''}
              />
              <Row label="Status" value={view.status} />
              <Row label="Bank RRN" value={view.rrn} copy />
              <Row label="Transaction ID" value={view.transactionId} copy />
              {view.ipayId && view.ipayId !== view.transactionId ? (
                <Row label="Ipay ID" value={view.ipayId} copy />
              ) : null}
              <Row label="Reference ID" value={view.referenceId} copy />
              <Row label="Date & time" value={when} />
              {hasCharge ? (
                <Row
                  label="Payable / charges"
                  value={formatINR(view.payableValue)}
                />
              ) : null}
            </View>

            {view.rows.length ? (
              <View style={styles.passbook}>
                <Text style={styles.passbookTitle}>Passbook entries</Text>
                {view.rows.map((row, index) => (
                  <View key={`${row.date}-${index}`} style={styles.passRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.passNarration} numberOfLines={2}>
                        {row.narration}
                      </Text>
                      <Text style={styles.passDate}>{row.date}</Text>
                    </View>
                    <Text
                      style={[
                        styles.passAmt,
                        /CR|CREDIT/i.test(row.type)
                          ? styles.passCr
                          : styles.passDr,
                      ]}>
                      {/CR|CREDIT/i.test(row.type) ? '+' : '−'}
                      {row.amount}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyRows}>
                Bank did not return passbook lines for this enquiry. Transaction
                details above are confirmed.
              </Text>
            )}

            <Pressable style={styles.doneBtn} onPress={onClose}>
              <LinearGradient
                colors={[AEPS_BLUE, '#1639C9']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.doneGrad}>
                <Text style={styles.doneText}>Done</Text>
              </LinearGradient>
            </Pressable>
            <Pressable onPress={onNewEnquiry} style={styles.secondary}>
              <Text style={styles.secondaryText}>New mini statement</Text>
            </Pressable>
            <View style={styles.brand}>
              <PayTrueWordmark size={14} />
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 20, 51, 0.82)',
    justifyContent: 'center',
    padding: Spacing.md,
  },
  card: {
    maxHeight: '92%',
    backgroundColor: Colors.white,
    borderRadius: 28,
    overflow: 'hidden',
    ...Shadow.card,
  },
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  chip: {
    alignSelf: 'flex-start',
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.72)',
    marginBottom: Spacing.md,
  },
  tick: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heroKicker: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.86)',
    textAlign: 'center',
  },
  heroAmount: {
    marginTop: 6,
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.white,
  },
  heroStatus: {
    marginTop: 8,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
    letterSpacing: 0.6,
  },
  scroll: { maxHeight: 520 },
  body: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  bankCopy: { flex: 1 },
  bankName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginTop: 2,
  },
  holder: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  grid: {
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: Spacing.md,
  },
  gridItem: {
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  metaLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.body,
  },
  metaValue: {
    marginTop: 3,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  passbook: {
    marginBottom: Spacing.md,
  },
  passbookTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
  },
  passNarration: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  passDate: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: Colors.body,
  },
  passAmt: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  passCr: { color: '#15803D' },
  passDr: { color: '#B91C1C' },
  emptyRows: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
    marginBottom: Spacing.lg,
  },
  doneBtn: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
  },
  doneGrad: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  secondary: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: AEPS_BLUE,
  },
  brand: {
    alignItems: 'center',
    marginTop: 4,
  },
});

export const MiniStatementResultModal = memo(MiniStatementResultModalComponent);
