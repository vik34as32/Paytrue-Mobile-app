import React, { memo, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { OtpInput } from '@/components/common/OtpInput';
import { Colors } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  clearAuthError,
  clearOtpMessage,
  resendOtp,
  verifyResetOtp,
} from '@/redux/slices/authSlice';
import type { ForgotPasswordPayload } from '@/types/api';

type Props = NativeStackScreenProps<AuthStackParamList, 'VerifyOtp'>;

const formatMobile = (mobile: string) => {
  const digits = mobile.replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) {
    return mobile;
  }
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
};

const VerifyOtpScreenComponent = ({ navigation, route }: Props) => {
  const mobile = route.params.mobile?.trim() || undefined;
  const email = route.params.email?.trim() || undefined;
  const dispatch = useAppDispatch();
  const { status, error, otpMessage } = useAppSelector(state => state.auth);
  const [otp, setOtp] = useState('');
  const [verified, setVerified] = useState(false);
  const { seconds, canResend, restart } = useOtpTimer(
    APP_CONFIG.OTP_RESEND_SECONDS,
  );
  const loading = status === 'loading';

  const destinationPayload = useMemo<ForgotPasswordPayload>(() => {
    if (email) {
      return { email };
    }
    if (mobile) {
      return { mobile };
    }
    return {};
  }, [email, mobile]);

  const destinationLabel = useMemo(() => {
    if (email) {
      return email;
    }
    if (mobile) {
      return formatMobile(mobile);
    }
    return 'your registered account';
  }, [email, mobile]);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearAuthError());
    }
  }, [dispatch, error]);

  useEffect(() => {
    if (otpMessage) {
      showToast(otpMessage, 'success');
      dispatch(clearOtpMessage());
    }
  }, [dispatch, otpMessage]);

  const onVerify = async () => {
    if (otp.length !== APP_CONFIG.OTP_LENGTH) {
      showToast('Enter the 6-digit OTP', 'error');
      return;
    }
    if (!destinationPayload.email && !destinationPayload.mobile) {
      showToast('Email or mobile required', 'error');
      return;
    }

    const result = await dispatch(
      verifyResetOtp({
        ...destinationPayload,
        otp,
      }),
    );
    if (verifyResetOtp.fulfilled.match(result)) {
      setVerified(true);
      showToast(result.payload.message, 'success');
      setTimeout(() => {
        navigation.replace('ResetPassword', {
          mobile: destinationPayload.mobile,
          email: destinationPayload.email,
          otp,
        });
      }, 650);
    }
  };

  const onResend = async () => {
    if (!canResend || loading) {
      return;
    }
    if (!destinationPayload.email && !destinationPayload.mobile) {
      showToast('Email or mobile required', 'error');
      return;
    }

    const result = await dispatch(resendOtp(destinationPayload));
    if (resendOtp.fulfilled.match(result)) {
      restart();
      setOtp('');
    }
  };

  return (
    <AuthScreen
      title="Verify OTP"
      subtitle={`Sent to ${destinationLabel}`}
      onBack={() => navigation.goBack()}
      footer={
        <Button
          title="Verify OTP"
          loading={loading}
          disabled={loading || otp.length !== APP_CONFIG.OTP_LENGTH}
          onPress={onVerify}
          showArrow
          gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
        />
      }>
      <Animated.View entering={FadeInUp.duration(400)} style={styles.content}>
        {verified ? (
          <Animated.View entering={ZoomIn.duration(350)} style={styles.success}>
            <MaterialCommunityIcons
              name="check-circle"
              size={64}
              color={Colors.success}
            />
            <Text style={styles.successText}>OTP Verified</Text>
          </Animated.View>
        ) : (
          <>
            <Text style={styles.heading}>Enter verification code</Text>
            <Text style={styles.copy}>
              Please enter the 6-digit OTP sent to your registered{' '}
              {email ? 'email address' : 'mobile number'}.
            </Text>
            <OtpInput
              value={otp}
              onChange={setOtp}
              accentColor={Colors.authBlue}
              focusBackgroundColor="#F3F8FF"
            />
            <View style={styles.resendRow}>
              {canResend ? (
                <Pressable onPress={onResend} disabled={loading}>
                  <Text style={styles.resendActive}>Resend OTP</Text>
                </Pressable>
              ) : (
                <Text style={styles.resendIdle}>
                  Resend OTP in {String(seconds).padStart(2, '0')}s
                </Text>
              )}
            </View>
          </>
        )}
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingTop: Spacing.xl,
  },
  heading: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  copy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
  resendRow: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  },
  resendIdle: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  resendActive: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.authBlue,
  },
  success: {
    alignItems: 'center',
    paddingVertical: Spacing['5xl'],
  },
  successText: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.successDark,
  },
});

export const VerifyOtpScreen = memo(VerifyOtpScreenComponent);
export default VerifyOtpScreen;
