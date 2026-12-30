import React, { memo, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { FooterInfo } from '@/components/auth/FooterInfo';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { OtpInput } from '@/components/common/OtpInput';
import { PasswordStrength } from '@/components/common/PasswordStrength';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuthError, resetPassword } from '@/redux/slices/authSlice';
import {
  resetPasswordSchema,
  type ResetPasswordSchema,
} from '@/validation/login.validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>;

const STEPS = [
  { id: 1, label: 'Verify OTP' },
  { id: 2, label: 'Reset Password' },
  { id: 3, label: 'Done' },
] as const;

const ResetPasswordScreenComponent = ({ navigation, route }: Props) => {
  const insets = useSafeAreaInsets();
  const mobile = route.params.mobile?.trim() || undefined;
  const email = route.params.email?.trim() || undefined;
  const prefillOtp = route.params.otp?.trim() || '';
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(state => state.auth);
  const loading = status === 'loading';
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ResetPasswordSchema>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      otp: prefillOtp,
      password: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const password = useWatch({ control, name: 'password' }) || '';
  const otpValue = useWatch({ control, name: 'otp' }) || '';

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearAuthError());
    }
  }, [dispatch, error]);

  const activeStep = useMemo(() => {
    if (success) {
      return 3;
    }
    return 2;
  }, [success]);

  const goLogin = () => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const onSubmit = handleSubmit(async values => {
    if (!mobile && !email) {
      showToast('Email or mobile required', 'error');
      return;
    }

    const result = await dispatch(
      resetPassword({
        ...(email ? { email } : { mobile }),
        otp: values.otp,
        password: values.password,
      }),
    );

    if (resetPassword.fulfilled.match(result)) {
      showToast(
        result.payload.message || 'Password has been reset successfully.',
        'success',
      );
      setSuccess(true);
    }
  });

  if (success) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.authNavy} />
        <LinearGradient
          colors={[Colors.authNavy, Colors.authNavyMid, '#123A7A']}
          style={StyleSheet.absoluteFill}
        />

        <View style={[styles.successHero, { paddingTop: insets.top + Spacing['4xl'] }]}>
          <Animated.View entering={ZoomIn.duration(420)} style={styles.successIcons}>
            <View style={styles.shieldWrap}>
              <MaterialCommunityIcons
                name="shield-check"
                size={96}
                color={Colors.authBlueLight}
              />
              <View style={styles.checkBadge}>
                <Icon name="checkmark" size={22} color={Colors.white} />
              </View>
            </View>
            <View style={styles.lockBadge}>
              <MaterialCommunityIcons
                name="lock"
                size={28}
                color={Colors.authBlue}
              />
              <Icon
                name="checkmark-circle"
                size={16}
                color={Colors.success}
                style={styles.lockCheck}
              />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(80).duration(360)}>
            <Text style={styles.successTitle}>You're All Set!</Text>
            <Text style={styles.successSubtitle}>
              Your password has been reset successfully.
            </Text>
          </Animated.View>
        </View>

        <Animated.View
          entering={FadeInUp.delay(120).duration(400)}
          style={[
            styles.successCard,
            { paddingBottom: Math.max(insets.bottom, Spacing.md) },
          ]}>
          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Icon name="notifications" size={18} color={Colors.success} />
            </View>
            <View style={styles.tipCopy}>
              <Text style={styles.tipTitle}>Security Tip</Text>
              <Text style={styles.tipText}>
                Don't share your password with anyone to keep your account safe.
              </Text>
            </View>
          </View>

          <Button
            title="Back to Login"
            onPress={goLogin}
            showArrow
            gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
            style={styles.successBtn}
          />

          {/* <FooterInfo /> */}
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
              Reset{'\n'}
              <Text style={styles.heroTitleAccent}>Password</Text>
            </Text>
          }
          subtitle={
            <Text style={styles.heroSubtitle}>
              Create a new password for your account to keep it secure and easy
              to remember.
            </Text>
          }
        />

        <Animated.View
          entering={FadeInUp.delay(80).duration(420)}
          style={styles.cardWrap}>
          <View style={styles.card}>
            <View style={styles.stepper}>
              {STEPS.map((step, index) => {
                const done = step.id < activeStep;
                const current = step.id === activeStep;
                return (
                  <React.Fragment key={step.id}>
                    <View style={styles.stepItem}>
                      <View
                        style={[
                          styles.stepCircle,
                          (done || current) && styles.stepCircleActive,
                        ]}>
                        {done ? (
                          <Icon name="checkmark" size={14} color={Colors.white} />
                        ) : (
                          <Text
                            style={[
                              styles.stepNumber,
                              current && styles.stepNumberActive,
                            ]}>
                            {step.id}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          styles.stepLabel,
                          (done || current) && styles.stepLabelActive,
                        ]}>
                        {step.label}
                      </Text>
                    </View>
                    {index < STEPS.length - 1 ? (
                      <View
                        style={[
                          styles.stepLine,
                          done && styles.stepLineActive,
                        ]}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </View>

            <Text style={styles.otpLabel}>Enter 6-digit OTP</Text>
            <Controller
              control={control}
              name="otp"
              render={({ field: { value, onChange } }) => (
                <View style={styles.otpWrap}>
                  <OtpInput
                    value={value}
                    onChange={next => {
                      onChange(next);
                      setValue('otp', next, { shouldValidate: true });
                    }}
                    accentColor={Colors.authBlue}
                    focusBackgroundColor="#F3F8FF"
                    error={Boolean(errors.otp)}
                  />
                  {errors.otp?.message ? (
                    <Text style={styles.errorText}>{errors.otp.message}</Text>
                  ) : (
                    <Text style={styles.otpHint}>
                      OTP sent to your registered{' '}
                      {email ? 'email' : 'mobile number'}
                    </Text>
                  )}
                </View>
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Create New Password"
                  placeholder="Enter new password"
                  isPassword
                  leftIcon="lock-closed-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  accentColor={Colors.authBlue}
                  focusBackgroundColor="#F3F8FF"
                />
              )}
            />

            <PasswordStrength password={password} />

            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Confirm New Password"
                  placeholder="Confirm new password"
                  isPassword
                  leftIcon="lock-closed-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.confirmPassword?.message}
                  accentColor={Colors.authBlue}
                  focusBackgroundColor="#F3F8FF"
                />
              )}
            />

            <Button
              title="Reset Password"
              loading={loading}
              disabled={loading || otpValue.length !== 6}
              onPress={onSubmit}
              showArrow
              gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
              style={styles.resetBtn}
            />

            <Pressable
              onPress={goLogin}
              style={({ pressed }) => [
                styles.backBtn,
                pressed && styles.backPressed,
              ]}>
              <Icon name="arrow-back" size={16} color={Colors.authBlue} />
              <Text style={styles.backText}>Back to Login</Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>

      <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.sm) }}>
        <FooterInfo />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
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
    maxWidth: 220,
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
  stepper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: Spacing.xl,
  },
  stepItem: {
    alignItems: 'center',
    width: 78,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  stepCircleActive: {
    backgroundColor: Colors.authBlue,
  },
  stepNumber: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  stepNumberActive: {
    color: Colors.white,
  },
  stepLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 10,
    color: Colors.authMuted,
    textAlign: 'center',
  },
  stepLabelActive: {
    color: Colors.heading,
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginTop: 13,
    borderRadius: 1,
    backgroundColor: Colors.border,
  },
  stepLineActive: {
    backgroundColor: Colors.authBlue,
  },
  otpLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  otpWrap: {
    marginBottom: Spacing.lg,
  },
  otpHint: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  errorText: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  resetBtn: {
    marginTop: Spacing.sm,
  },
  backBtn: {
    marginTop: Spacing.md,
    height: 50,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
  },
  backPressed: {
    opacity: 0.92,
    backgroundColor: '#F8FAFC',
  },
  backText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.authBlue,
  },
  successHero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Layout.screenPadding,
  },
  successIcons: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  shieldWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    position: 'absolute',
    right: -28,
    bottom: 8,
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.soft,
  },
  lockCheck: {
    position: 'absolute',
    right: -2,
    top: -2,
  },
  successTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
    color: Colors.white,
    textAlign: 'center',
  },
  successSubtitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: 'rgba(226, 236, 255, 0.9)',
    textAlign: 'center',
  },
  successCard: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    paddingHorizontal: Layout.screenPadding,
    paddingTop: Spacing['2xl'],
    ...Shadow.card,
  },
  tipCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  tipCopy: {
    flex: 1,
  },
  tipTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  tipText: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
  successBtn: {
    marginBottom: Spacing.lg,
  },
});

export const ResetPasswordScreen = memo(ResetPasswordScreenComponent);
export default ResetPasswordScreen;
