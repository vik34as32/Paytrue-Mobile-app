import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { FooterInfo } from '@/components/auth/FooterInfo';
import { AnimatedOtpInput } from '@/components/auth/loginOtp/AnimatedOtpInput';
import { AnimatedShield } from '@/components/auth/loginOtp/AnimatedShield';
import { ResendCountdown } from '@/components/auth/loginOtp/ResendCountdown';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  abandonLoginOtp,
  clearAuthError,
  clearLoginOtpFlags,
  clearOtpMessage,
  resendLoginOtp,
  verifyLoginOtp,
} from '@/redux/slices/authSlice';
import {
  useOtpAutoSubmit,
  useSmsOtpAutofill,
} from '@/hooks/useSmsOtpAutofill';
import { maskLoginIdentifier } from '@/utils/maskIdentifier';
import { storage } from '@/utils/storage';

type Props = NativeStackScreenProps<AuthStackParamList, 'VerifyLoginOtp'>;

const ALT_OPTIONS = [
  {
    id: 'biometric',
    label: 'Login with',
    emphasis: 'Biometrics',
    icon: 'fingerprint',
    iconFamily: 'material' as const,
    color: Colors.authBlue,
  },
  {
    id: 'mpin',
    label: 'Login with',
    emphasis: 'MPIN',
    icon: 'dots-grid',
    iconFamily: 'material' as const,
    color: Colors.authBlue,
  },
  {
    id: 'password',
    label: 'Login with',
    emphasis: 'Password',
    icon: 'lock-closed',
    iconFamily: 'ion' as const,
    color: Colors.success,
  },
] as const;

const VerifyLoginOtpScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const mountedRef = useRef(true);

  const {
    status,
    error,
    otpMessage,
    otpRemainingAttempts,
    otpLocked,
    otpExpired,
    pendingLoginOtp,
    loginToken,
    pendingLoginIdentifier,
    pendingLoginMethod,
  } = useAppSelector(state => state.auth);

  const [otp, setOtp] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [success, setSuccess] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const { seconds, canResend, restart } = useOtpTimer(
    APP_CONFIG.OTP_RESEND_SECONDS,
  );
  const verifyingBusy = verifying || (status === 'loading' && !resending);

  const destinationLabel = useMemo(() => {
    const method = route.params?.method || pendingLoginMethod || undefined;
    const identifier = (
      route.params?.identifier ||
      pendingLoginIdentifier ||
      ''
    ).trim();
    if (!identifier) {
      return null;
    }
    return maskLoginIdentifier(identifier, method);
  }, [
    pendingLoginIdentifier,
    pendingLoginMethod,
    route.params?.identifier,
    route.params?.method,
  ]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!error || !mountedRef.current) {
      return;
    }
    showToast(error, 'error');
    if (otpRemainingAttempts != null) {
      showToast(`Remaining attempts: ${otpRemainingAttempts}`, 'info');
    }
    setShakeKey(k => k + 1);
    setOtp('');
    setVerifying(false);
    dispatch(clearAuthError());
  }, [dispatch, error, otpRemainingAttempts]);

  useEffect(() => {
    if (!otpMessage || !mountedRef.current) {
      return;
    }
    showToast(otpMessage, 'success');
    dispatch(clearOtpMessage());
  }, [dispatch, otpMessage]);

  const onVerify = useCallback(async () => {
    if (verifying || resending || status === 'loading' || success) {
      return;
    }
    if (otp.length !== APP_CONFIG.OTP_LENGTH) {
      showToast('Enter the 6-digit OTP', 'error');
      setShakeKey(k => k + 1);
      return;
    }

    setVerifying(true);

    try {
      const result = await dispatch(verifyLoginOtp(otp));

      if (verifyLoginOtp.fulfilled.match(result)) {
        if (mountedRef.current) {
          setSuccess(true);
        }
        return;
      }

      if (mountedRef.current) {
        setVerifying(false);
      }
    } catch (err) {
      if (!mountedRef.current) {
        return;
      }
      setVerifying(false);
      showToast(
        err instanceof Error ? err.message : 'OTP verification failed',
        'error',
      );
      setShakeKey(k => k + 1);
      setOtp('');
    }
  }, [dispatch, otp, resending, status, success, verifying]);

  const onResend = async () => {
    if (!canResend || resending || verifyingBusy || success) {
      return;
    }
    setResending(true);
    try {
      dispatch(clearLoginOtpFlags());
      const result = await dispatch(resendLoginOtp());
      if (resendLoginOtp.fulfilled.match(result) && mountedRef.current) {
        restart();
        setOtp('');
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to resend OTP',
        'error',
      );
    } finally {
      if (mountedRef.current) {
        setResending(false);
      }
    }
  };

  const onBackToLogin = useCallback(async () => {
    try {
      await storage.removeLoginToken();
      await storage.removeMfaToken();
      await storage.clearPendingLoginDisplay();
    } catch {
      // ignore
    }
    dispatch(abandonLoginOtp());
    navigation.replace('Login');
  }, [dispatch, navigation]);

  useSmsOtpAutofill({
    length: APP_CONFIG.OTP_LENGTH,
    enabled: !success && !otpLocked && !verifyingBusy,
    onOtp: setOtp,
  });

  useOtpAutoSubmit(
    otp,
    APP_CONFIG.OTP_LENGTH,
    () => {
      void onVerify();
    },
    !success && !otpLocked && !otpExpired && !verifyingBusy,
  );

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        void onBackToLogin();
        return true;
      });
      return () => sub.remove();
    }, [onBackToLogin]),
  );

  useEffect(() => {
    if (!pendingLoginOtp && !loginToken) {
      navigation.replace('Login');
    }
  }, [loginToken, navigation, pendingLoginOtp]);

  const onAltOption = useCallback(
    (id: (typeof ALT_OPTIONS)[number]['id']) => {
      if (id === 'password') {
        void onBackToLogin();
        return;
      }
      if (id === 'biometric') {
        showToast('Biometric login is not enabled on this device yet', 'info');
        return;
      }
      showToast('MPIN login is not available yet', 'info');
    },
    [onBackToLogin],
  );

  if (otpLocked) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.authNavy} />
        <LinearGradient
          colors={[Colors.authNavy, Colors.authNavyMid, '#7F1D1D']}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View entering={ZoomIn.duration(420)} style={styles.lockCard}>
          <AnimatedShield locked size={96} />
          <Text style={styles.lockTitle}>Account Locked</Text>
          <Text style={styles.lockCopy}>
            Your account has been locked for 1 hour because of multiple invalid
            OTP attempts.
          </Text>
          <Pressable style={styles.backBtn} onPress={() => void onBackToLogin()}>
            <Text style={styles.backBtnText}>Back To Login</Text>
          </Pressable>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.authNavy} />
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}>
        <AuthHeader
          title={
            <Text style={styles.heroTitle}>
              Verify Your{'\n'}
              <Text style={styles.heroTitleAccent}>Account</Text>
            </Text>
          }
          subtitle={
            <Text style={styles.heroSubtitle}>
              Enter the OTP sent to{'\n'}
              {destinationLabel ? (
                <Text style={styles.heroDestination}>{destinationLabel}</Text>
              ) : (
                <Text style={styles.heroDestination}>
                  your registered mobile or email
                </Text>
              )}
            </Text>
          }
        />

        <Animated.View
          entering={FadeInUp.delay(80).duration(420)}
          style={styles.cardWrap}>
          <View style={styles.card}>
            {success ? (
              <Animated.View
                entering={ZoomIn.duration(360)}
                style={styles.successBox}>
                <MaterialCommunityIcons
                  name="check-decagram"
                  size={64}
                  color={Colors.success}
                />
                <Text style={styles.successText}>Verified successfully</Text>
                <ActivityIndicator
                  color={Colors.authBlue}
                  style={{ marginTop: 12 }}
                />
              </Animated.View>
            ) : (
              <>
                {otpExpired ? (
                  <Animated.View
                    entering={FadeInDown.duration(280)}
                    style={styles.expiredBanner}>
                    <MaterialCommunityIcons
                      name="timer-alert-outline"
                      size={18}
                      color={Colors.danger}
                    />
                    <Text style={styles.expiredText}>
                      OTP Expired. Please resend OTP.
                    </Text>
                  </Animated.View>
                ) : (
                  <Animated.View
                    entering={FadeIn.duration(280)}
                    style={styles.sentBanner}>
                    <View style={styles.sentIcon}>
                      <Icon name="mail" size={16} color={Colors.authBlue} />
                    </View>
                    <View style={styles.sentCopy}>
                      <Text style={styles.sentTitle}>OTP Sent Successfully</Text>
                      <Text style={styles.sentSubtitle}>
                        We've sent the 6-digit OTP to your registered mobile
                        number.
                      </Text>
                    </View>
                  </Animated.View>
                )}

                <View style={styles.otpHeader}>
                  <Text style={styles.otpLabel}>Enter 6-digit OTP</Text>
                  <ResendCountdown
                    seconds={seconds}
                    canResend={canResend || otpExpired}
                    loading={resending}
                    onResend={() => void onResend()}
                  />
                </View>

                <AnimatedOtpInput
                  value={otp}
                  onChange={setOtp}
                  error={Boolean(error) || shakeKey > 0}
                  shakeKey={shakeKey}
                  accentColor={Colors.authBlue}
                  focusBackgroundColor="#F3F8FF"
                />

                {otpRemainingAttempts != null ? (
                  <Text style={styles.attempts}>
                    Remaining attempts: {otpRemainingAttempts}
                  </Text>
                ) : null}

                <Button
                  title="Verify OTP"
                  loadingTitle="Verifying OTP..."
                  loading={verifyingBusy}
                  disabled={otp.length !== APP_CONFIG.OTP_LENGTH}
                  onPress={() => void onVerify()}
                  showArrow
                  gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
                  style={styles.verifyBtn}
                />

                <View style={styles.orRow}>
                  <View style={styles.orLine} />
                  <View style={styles.orBadge}>
                    <Text style={styles.orText}>OR</Text>
                  </View>
                  <View style={styles.orLine} />
                </View>

                <View style={styles.altRow}>
                  {ALT_OPTIONS.map(option => (
                    <Pressable
                      key={option.id}
                      disabled={verifyingBusy}
                      onPress={() => onAltOption(option.id)}
                      style={({ pressed }) => [
                        styles.altCard,
                        pressed && styles.altPressed,
                        verifyingBusy && styles.altDisabled,
                      ]}>
                      {option.iconFamily === 'material' ? (
                        <MaterialCommunityIcons
                          name={option.icon}
                          size={22}
                          color={option.color}
                        />
                      ) : (
                        <Icon
                          name={option.icon}
                          size={20}
                          color={option.color}
                        />
                      )}
                      <Text style={styles.altLabel}>
                        {option.label}
                        {'\n'}
                        <Text style={[styles.altEmphasis, { color: option.color }]}>
                          {option.emphasis}
                        </Text>
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            )}
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>
{/* 
      <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.sm) }}>
        <FooterInfo variant="dark" />
      </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.authNavy,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.lg,
  },
  heroTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.white,
    marginBottom: Spacing.xs,
  },
  heroTitleAccent: {
    color: Colors.authWelcome,
  },
  heroSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 20,
    color: 'rgba(214, 226, 248, 0.9)',
    maxWidth: 210,
  },
  heroDestination: {
    fontFamily: FontFamily.semiBold,
    color: Colors.authWelcome,
  },
  cardWrap: {
    marginTop: -28,
    paddingHorizontal: Layout.screenPadding,
  },
  card: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    borderBottomLeftRadius: Radius['2xl'],
    borderBottomRightRadius: Radius['2xl'],
    paddingHorizontal: Spacing['2xl'],
    paddingTop: Spacing['2xl'],
    paddingBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  sentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EAF2FF',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.xl,
  },
  sentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  sentCopy: {
    flex: 1,
  },
  sentTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  sentSubtitle: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    lineHeight: 18,
    color: Colors.body,
  },
  otpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  otpLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    flexShrink: 1,
  },
  attempts: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.warning,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  verifyBtn: {
    marginTop: Spacing.sm,
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: Spacing.xl,
  },
  orLine: {
    flex: 1,
    height: StyleSheet.hairlineWidth * 2,
    backgroundColor: Colors.border,
  },
  orBadge: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Spacing.md,
  },
  orText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.authMuted,
  },
  altRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  altCard: {
    flex: 1,
    minHeight: 92,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xs,
    paddingVertical: Spacing.md,
    gap: 6,
  },
  altPressed: {
    opacity: 0.9,
    backgroundColor: '#F8FAFC',
  },
  altDisabled: {
    opacity: 0.55,
  },
  altLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.body,
    textAlign: 'center',
  },
  altEmphasis: {
    fontFamily: FontFamily.semiBold,
  },
  expiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#FEF2F2',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
  },
  expiredText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  successBox: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  successText: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.successDark,
  },
  lockCard: {
    marginTop: '25%',
    marginHorizontal: Layout.screenPadding,
    backgroundColor: Colors.white,
    borderRadius: 28,
    padding: Spacing['2xl'],
    alignItems: 'center',
    ...Shadow.soft,
  },
  lockTitle: {
    marginTop: Spacing.lg,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  lockCopy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  backBtn: {
    marginTop: Spacing.xl,
    height: 50,
    borderRadius: Radius.lg,
    backgroundColor: Colors.authBlue,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
});

export const VerifyLoginOtpScreen = memo(VerifyLoginOtpScreenComponent);
export default VerifyLoginOtpScreen;
