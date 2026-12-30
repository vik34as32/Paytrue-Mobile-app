import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeIn, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsReverseTransferResult } from '@/services/wallet/getAepsWalletBalance';
import { formatINR } from '@/utils/currency';

interface AepsToMainSheetProps {
  visible: boolean;
  aepsBalance: number;
  transferring: boolean;
  onClose: () => void;
  onTransfer: (amount: number, remarks?: string) => Promise<boolean>;
}

const parseAmount = (value: string): number => {
  const cleaned = value.replace(/[^0-9.]/g, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
};

const AepsToMainSheetComponent = ({
  visible,
  aepsBalance,
  transferring,
  onClose,
  onTransfer,
}: AepsToMainSheetProps) => {
  const insets = useSafeAreaInsets();
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setAmount('');
      setRemarks('');
      setError(null);
    }
  }, [visible]);

  const amountValue = useMemo(() => parseAmount(amount), [amount]);

  const validate = useCallback((): boolean => {
    if (!amount.trim()) {
      setError('Amount is required');
      return false;
    }
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setError('Amount must be greater than 0');
      return false;
    }
    if (amountValue > aepsBalance) {
      setError('Amount cannot exceed AEPS wallet balance');
      return false;
    }
    setError(null);
    return true;
  }, [amount, amountValue, aepsBalance]);

  const onSubmit = useCallback(async () => {
    if (transferring) {
      return;
    }
    if (!validate()) {
      return;
    }
    const ok = await onTransfer(amountValue, remarks.trim() || undefined);
    if (ok) {
      setAmount('');
      setRemarks('');
      setError(null);
    }
  }, [amountValue, onTransfer, remarks, transferring, validate]);

  const canSubmit =
    !transferring &&
    amount.trim().length > 0 &&
    Number.isFinite(amountValue) &&
    amountValue > 0 &&
    amountValue <= aepsBalance;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => {
        if (!transferring) {
          onClose();
        }
      }}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable
          style={styles.backdrop}
          disabled={transferring}
          onPress={onClose}
        />
        <Animated.View
          entering={FadeInUp.duration(280)}
          style={[styles.sheet, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={styles.handle} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Transfer to Main Wallet</Text>
            <Pressable
              hitSlop={10}
              disabled={transferring}
              onPress={onClose}
              accessibilityLabel="Close transfer sheet">
              <MaterialCommunityIcons
                name="close"
                size={22}
                color={Colors.heading}
              />
            </Pressable>
          </View>

          <View style={styles.balanceBox}>
            <Text style={styles.balanceLabel}>AEPS Wallet Balance</Text>
            <Text style={styles.balanceValue}>{formatINR(aepsBalance)}</Text>
          </View>

          <Text style={styles.inputLabel}>Amount (₹)</Text>
          <View style={[styles.inputRow, error ? styles.inputError : null]}>
            <Text style={styles.currency}>₹</Text>
            <TextInput
              style={styles.input}
              value={amount}
              onChangeText={text => {
                const next = text.replace(/[^0-9.]/g, '');
                const parts = next.split('.');
                const normalized =
                  parts.length > 2
                    ? `${parts[0]}.${parts.slice(1).join('')}`
                    : next;
                setAmount(normalized);
                if (error) {
                  setError(null);
                }
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={Colors.tabInactive}
              editable={!transferring}
              maxLength={12}
            />
            <Pressable
              disabled={transferring || aepsBalance <= 0}
              onPress={() => {
                setAmount(String(aepsBalance));
                setError(null);
              }}
              style={styles.maxBtn}>
              <Text style={styles.maxText}>MAX</Text>
            </Pressable>
          </View>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={[styles.inputLabel, styles.remarksLabel]}>
            Remarks (optional)
          </Text>
          <TextInput
            style={styles.remarksInput}
            value={remarks}
            onChangeText={setRemarks}
            placeholder="Reason for transfer"
            placeholderTextColor={Colors.tabInactive}
            editable={!transferring}
            maxLength={500}
          />

          <Pressable
            disabled={!canSubmit}
            onPress={onSubmit}
            style={({ pressed }) => [
              styles.transferBtn,
              (!canSubmit || pressed) && styles.transferBtnDisabled,
            ]}>
            {transferring ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <Text style={styles.transferBtnText}>Transfer to Main</Text>
            )}
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

interface AepsToMainSuccessProps {
  result: AepsReverseTransferResult;
  onDismiss: () => void;
}

const AepsToMainSuccessComponent = ({
  result,
  onDismiss,
}: AepsToMainSuccessProps) => (
  <Animated.View entering={FadeIn.duration(250)} style={styles.successOverlay}>
    <Animated.View entering={ZoomIn.duration(320)} style={styles.successCard}>
      <View style={styles.successIcon}>
        <MaterialCommunityIcons
          name="check"
          size={32}
          color={Colors.successDark}
        />
      </View>
      <Text style={styles.successTitle}>Moved to Main wallet</Text>
      {result.referenceNumber ? (
        <Text style={styles.refText}>{result.referenceNumber}</Text>
      ) : null}

      <View style={styles.successRow}>
        <Text style={styles.successLabel}>Amount</Text>
        <Text style={styles.successValue}>{formatINR(result.amount)}</Text>
      </View>
      <View style={styles.successRow}>
        <Text style={styles.successLabel}>Previous AEPS Balance</Text>
        <Text style={styles.successValue}>
          {formatINR(result.aepsWallet.openingBalance)}
        </Text>
      </View>
      <View style={styles.successRow}>
        <Text style={styles.successLabel}>New AEPS Balance</Text>
        <Text style={styles.successValue}>
          {formatINR(result.aepsWallet.closingBalance)}
        </Text>
      </View>
      <View style={styles.successRow}>
        <Text style={styles.successLabel}>Updated Main Wallet</Text>
        <Text style={styles.successValue}>
          {formatINR(result.mainWallet.closingBalance)}
        </Text>
      </View>

      <Pressable onPress={onDismiss} style={styles.doneBtn}>
        <Text style={styles.doneBtnText}>Done</Text>
      </Pressable>
    </Animated.View>
  </Animated.View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    ...Shadow.card,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  sheetTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  balanceBox: {
    backgroundColor: Colors.helpBg,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  balanceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  balanceValue: {
    marginTop: 4,
    fontFamily: FontFamily.bold,
    fontSize: 26,
    color: Colors.heading,
  },
  inputLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.sm,
  },
  remarksLabel: {
    marginTop: Spacing.lg,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.white,
    minHeight: 52,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  currency: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    paddingVertical: Spacing.md,
  },
  remarksInput: {
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    minHeight: 48,
  },
  maxBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    backgroundColor: Colors.softBlue,
  },
  maxText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  errorText: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  transferBtn: {
    marginTop: Spacing.xl,
    height: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transferBtnDisabled: {
    opacity: 0.55,
  },
  transferBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
  successOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    zIndex: 20,
  },
  successCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.xl,
    ...Shadow.card,
  },
  successIcon: {
    alignSelf: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ECFDF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  successTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  refText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  successRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  successLabel: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  successValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  doneBtn: {
    marginTop: Spacing.xl,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
});

export const AepsToMainSheet = memo(AepsToMainSheetComponent);
export const AepsToMainSuccess = memo(AepsToMainSuccessComponent);
