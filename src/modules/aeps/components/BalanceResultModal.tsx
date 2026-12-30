import React, { memo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { PayTrueWordmark } from '@/components/ReceiptCard/PayTrueWordmark';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { maskAadhaar } from '@/modules/profile/utils/mask';
import { formatINR } from '@/utils/currency';

interface BalanceResultModalProps {
  visible: boolean;
  balance?: number;
  bankName?: string;
  accountNumber?: string;
  aadhaar?: string;
  rrn?: string;
  transactionId?: string;
  customerName?: string;
  status?: string;
  onClose: () => void;
  onNewEnquiry: () => void;
}

const AEPS_NAVY = '#071433';
const AEPS_BLUE = '#1D4ED8';

const BalanceResultModalComponent = ({
  visible,
  balance,
  bankName,
  accountNumber,
  aadhaar,
  rrn,
  transactionId,
  customerName,
  status,
  onClose,
  onNewEnquiry,
}: BalanceResultModalProps) => {
  const hasBalance = Number.isFinite(balance);
  const aadhaarDisplay = aadhaar ? maskAadhaar(aadhaar) : '';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Animated.View entering={FadeIn.duration(180)} style={styles.dim} />
        <Animated.View entering={FadeInDown.springify().damping(16)} style={styles.card}>
          <LinearGradient
            colors={[AEPS_NAVY, '#0E2A6B', AEPS_BLUE]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.hero}>
            <View style={styles.chipRow}>
              <Text style={styles.chip}>BANK ACCOUNT</Text>
              <View style={styles.liveDot} />
              <Text style={styles.chipMuted}>{status || 'SUCCESS'}</Text>
            </View>
            <Animated.View entering={ZoomIn.delay(80)} style={styles.tick}>
              <MaterialCommunityIcons name="check" size={26} color="#059669" />
            </Animated.View>
            <Text style={styles.heroKicker}>Bank account balance</Text>
            <Text style={styles.heroAmount}>
              {hasBalance ? formatINR(balance as number) : '—'}
            </Text>
            <Text style={styles.heroHint}>As reported by the customer’s bank</Text>
          </LinearGradient>

          <View style={styles.body}>
            <View style={styles.bankRow}>
              <BankLogoBadge bankName={bankName} size={56} />
              <View style={styles.bankCopy}>
                <Text style={styles.metaLabel}>Bank name</Text>
                <Text style={styles.bankName}>{bankName || '—'}</Text>
                {customerName ? (
                  <Text style={styles.holder}>{customerName}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.grid}>
              <View style={styles.gridItem}>
                <Text style={styles.metaLabel}>Account number</Text>
                <Text style={styles.metaValue}>{accountNumber || '—'}</Text>
              </View>
              {aadhaarDisplay ? (
                <View style={styles.gridItem}>
                  <Text style={styles.metaLabel}>Aadhaar</Text>
                  <Text style={styles.metaValue}>{aadhaarDisplay}</Text>
                </View>
              ) : null}
              {transactionId ? (
                <View style={styles.gridItem}>
                  <Text style={styles.metaLabel}>Transaction ID</Text>
                  <Text style={styles.metaValue} numberOfLines={1}>
                    {transactionId}
                  </Text>
                </View>
              ) : null}
              {rrn ? (
                <View style={styles.gridItem}>
                  <Text style={styles.metaLabel}>Bank RRN</Text>
                  <Text style={styles.metaValue}>{rrn}</Text>
                </View>
              ) : null}
            </View>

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
              <Text style={styles.secondaryText}>New balance enquiry</Text>
            </Pressable>
            <View style={styles.brand}>
              <PayTrueWordmark size={14} />
            </View>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(7, 20, 51, 0.78)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  dim: {
    ...StyleSheet.absoluteFillObject,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    overflow: 'hidden',
    ...Shadow.card,
  },
  hero: {
    alignItems: 'center',
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['2xl'],
    paddingHorizontal: Spacing.lg,
  },
  chipRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  chip: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.72)',
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#34D399',
    marginHorizontal: 8,
  },
  chipMuted: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: '#A7F3D0',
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
    color: 'rgba(255,255,255,0.78)',
  },
  heroAmount: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: 40,
    color: Colors.white,
    letterSpacing: -0.8,
  },
  heroHint: {
    marginTop: 6,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: 'rgba(226,236,255,0.75)',
  },
  body: {
    padding: Spacing.xl,
  },
  bankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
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
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: Spacing.lg,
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

export const BalanceResultModal = memo(BalanceResultModalComponent);
