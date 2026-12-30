import React, { memo, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { MpinAccountLockedDialog } from '@/modules/mpin/components/MpinAccountLockedDialog';
import { MpinInput } from '@/modules/mpin/components/MpinInput';
import { useVerifyMPIN } from '@/modules/mpin/hooks/useVerifyMPIN';
import { MpinVerifyError } from '@/modules/mpin/types';
import {
  sanitizeMpinDigits,
  verifyMpinSchema,
  type VerifyMpinForm,
} from '@/modules/mpin/schemas/verifyMPINSchema';
import { navigationRef, resetToHome } from '@/navigation/navigationRef';

export interface VerifyMpinBottomSheetProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  /**
   * Called only after Verify MPIN API succeeds.
   * Receives the verified MPIN so callers can append it to transfer payloads.
   */
  onVerified: (mpin: string) => void;
}

/**
 * Reusable MPIN verification sheet for DMT / AEPS / UPI ATM / future services.
 * Clears MPIN from local state after success or close. Never persisted.
 */
const VerifyMpinBottomSheetComponent = ({
  visible,
  title = 'Verify MPIN',
  subtitle = 'Enter your MPIN to authorize this transfer',
  onClose,
  onVerified,
}: VerifyMpinBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const verifyMpin = useVerifyMPIN();
  const submittingRef = useRef(false);

  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(
    null,
  );
  const [accountLocked, setAccountLocked] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<VerifyMpinForm>({
    resolver: zodResolver(verifyMpinSchema),
    defaultValues: { mpin: '' },
    mode: 'onChange',
  });

  useEffect(() => {
    if (visible) {
      reset({ mpin: '' });
      clearErrors();
      setRemainingAttempts(null);
      setAccountLocked(false);
      submittingRef.current = false;
    }
  }, [visible, reset, clearErrors]);

  const clearAndClose = () => {
    if (verifyMpin.isPending || submittingRef.current) {
      return;
    }
    reset({ mpin: '' });
    clearErrors();
    setRemainingAttempts(null);
    onClose();
  };

  const openForgotMpin = () => {
    if (verifyMpin.isPending || submittingRef.current) {
      return;
    }
    reset({ mpin: '' });
    clearErrors();
    setRemainingAttempts(null);
    onClose();
    if (navigationRef.isReady()) {
      navigationRef.navigate('ForgotMpin', { source: 'app' });
    }
  };

  const dismissLocked = () => {
    setAccountLocked(false);
    reset({ mpin: '' });
    clearErrors();
    setRemainingAttempts(null);
    onClose();
  };

  const goToDashboard = () => {
    setAccountLocked(false);
    reset({ mpin: '' });
    clearErrors();
    setRemainingAttempts(null);
    onClose();
    // Use container ref — this sheet can live outside screen trees / Modal.
    resetToHome();
  };

  const onSubmit = handleSubmit(async values => {
    if (submittingRef.current || verifyMpin.isPending) {
      return;
    }
    submittingRef.current = true;
    clearErrors('mpin');
    setRemainingAttempts(null);

    try {
      await verifyMpin.mutateAsync({ mpin: values.mpin });
      const verifiedMpin = values.mpin;
      reset({ mpin: '' });
      onVerified(verifiedMpin);
    } catch (err) {
      if (err instanceof MpinVerifyError && err.locked) {
        setAccountLocked(true);
        reset({ mpin: '' });
        return;
      }

      const attempts =
        err instanceof MpinVerifyError ? err.remainingAttempts : null;
      setRemainingAttempts(attempts);
      setError('mpin', {
        type: 'server',
        message: 'Invalid MPIN',
      });
      reset({ mpin: '' }, { keepErrors: true });
    } finally {
      submittingRef.current = false;
    }
  });

  const canSubmit = isValid && !verifyMpin.isPending;

  return (
    <>
      <Modal
        visible={visible && !accountLocked}
        transparent
        animationType="slide"
        onRequestClose={clearAndClose}
        statusBarTranslucent>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable
            style={styles.backdrop}
            onPress={clearAndClose}
            disabled={verifyMpin.isPending}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
            ]}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <View style={styles.iconWrap}>
                <MaterialCommunityIcons
                  name="shield-lock-outline"
                  size={28}
                  color={Colors.primary}
                />
              </View>
              <View style={styles.headerCopy}>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.subtitle}>{subtitle}</Text>
              </View>
              <Pressable
                onPress={clearAndClose}
                hitSlop={12}
                disabled={verifyMpin.isPending}
                accessibilityState={{ disabled: verifyMpin.isPending }}>
                <MaterialCommunityIcons
                  name="close"
                  size={22}
                  color={
                    verifyMpin.isPending ? Colors.tabInactive : Colors.heading
                  }
                />
              </Pressable>
            </View>

            <Controller
              control={control}
              name="mpin"
              render={({ field: { value, onChange } }) => (
                <MpinInput
                  label="MPIN"
                  value={value}
                  onChangeText={text => {
                    onChange(sanitizeMpinDigits(text));
                    if (errors.mpin) {
                      clearErrors('mpin');
                    }
                    if (remainingAttempts != null) {
                      setRemainingAttempts(null);
                    }
                  }}
                  error={errors.mpin?.message}
                  autoFocus={visible && !accountLocked}
                  editable={!verifyMpin.isPending}
                />
              )}
            />

            {remainingAttempts != null ? (
              <Text style={styles.attempts}>
                Remaining Attempts : {remainingAttempts}
              </Text>
            ) : null}

            <GradientButton
              title={verifyMpin.isPending ? 'Verifying…' : 'Verify'}
              onPress={() => void onSubmit()}
              loading={verifyMpin.isPending}
              disabled={!canSubmit}
            />

            <Pressable
              style={styles.forgotBtn}
              onPress={openForgotMpin}
              disabled={verifyMpin.isPending}
              hitSlop={8}>
              <Text style={styles.forgotText}>Forgot MPIN?</Text>
            </Pressable>

            <Pressable
              style={styles.cancelBtn}
              onPress={clearAndClose}
              disabled={verifyMpin.isPending}
              hitSlop={8}>
              <Text
                style={[
                  styles.cancelText,
                  verifyMpin.isPending && styles.cancelDisabled,
                ]}>
                Cancel
              </Text>
            </Pressable>

            {verifyMpin.isPending ? (
              <View style={styles.pending}>
                <ActivityIndicator color={Colors.primary} />
              </View>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <MpinAccountLockedDialog
        visible={accountLocked}
        onGoToDashboard={goToDashboard}
        onClose={dismissLocked}
      />
    </>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,23,42,0.45)',
  },
  sheet: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    ...Shadow.soft,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  subtitle: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  attempts: {
    marginTop: -Spacing.sm,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  forgotBtn: {
    marginTop: Spacing.md,
    alignItems: 'center',
  },
  forgotText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  cancelBtn: {
    marginTop: Spacing.sm,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  cancelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  cancelDisabled: {
    color: Colors.tabInactive,
  },
  pending: {
    marginTop: Spacing.sm,
    alignItems: 'center',
  },
});

export const VerifyMpinBottomSheet = memo(VerifyMpinBottomSheetComponent);

/** Alias matching the VerifyMPINModal naming convention. */
export const VerifyMPINModal = VerifyMpinBottomSheet;
