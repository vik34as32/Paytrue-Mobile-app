import React, { memo, useEffect, useState } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { OtpInput } from '@/modules/dmt/components/OtpInput';
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';

export interface OTPBottomSheetProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  loading?: boolean;
  resendLoading?: boolean;
  error?: string | null;
  onClose: () => void;
  onVerify: (otp: string) => void | Promise<void>;
  onResend?: () => void | Promise<void>;
  autoFocusResetKey?: string | number;
}

const OTPBottomSheetComponent = ({
  visible,
  title = 'Enter OTP',
  subtitle = 'Enter the 6-digit OTP to continue',
  loading,
  resendLoading,
  error,
  onClose,
  onVerify,
  onResend,
  autoFocusResetKey,
}: OTPBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const [otp, setOtp] = useState('');
  const { seconds, canResend, restart } = useOtpTimer(60);

  useEffect(() => {
    if (visible) {
      setOtp('');
      restart();
    }
  }, [visible, autoFocusResetKey, restart]);

  const handleResend = async () => {
    if (!onResend || !canResend || resendLoading) {
      return;
    }
    await onResend();
    restart();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
          ]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.iconWrap}>
              <MaterialCommunityIcons
                name="shield-key-outline"
                size={22}
                color={Colors.primary}
              />
            </View>
            <View style={styles.headerCopy}>
              <Text style={styles.title}>{title}</Text>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={12} style={styles.close}>
              <MaterialCommunityIcons
                name="close"
                size={20}
                color={Colors.body}
              />
            </Pressable>
          </View>

          <OtpInput value={otp} onChange={setOtp} length={6} />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.timerRow}>
            {canResend ? (
              <Pressable onPress={() => void handleResend()} disabled={resendLoading}>
                {resendLoading ? (
                  <ActivityIndicator color={Colors.primary} />
                ) : (
                  <Text style={styles.resend}>Resend OTP</Text>
                )}
              </Pressable>
            ) : (
              <Text style={styles.timer}>
                Resend in 00:{String(seconds).padStart(2, '0')}
              </Text>
            )}
          </View>

          <GradientButton
            title="Verify OTP"
            loading={loading}
            onPress={() => void onVerify(otp)}
            style={styles.cta}
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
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
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  headerCopy: { flex: 1 },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  close: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.inputBackground,
  },
  error: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
  },
  timerRow: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    alignItems: 'center',
    minHeight: 24,
  },
  timer: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  resend: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  cta: { marginTop: Spacing.sm },
});

export const OTPBottomSheet = memo(OTPBottomSheetComponent);
