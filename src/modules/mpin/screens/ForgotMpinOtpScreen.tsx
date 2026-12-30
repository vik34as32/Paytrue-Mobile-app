import React, { memo, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { AnimatedOtpInput } from '@/components/auth/loginOtp/AnimatedOtpInput';
import { ResendCountdown } from '@/components/auth/loginOtp/ResendCountdown';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { useOtpTimer } from '@/modules/dmt/hooks/useOtpTimer';
import { ForgotMpinHero } from '@/modules/mpin/components/ForgotMpinHero';
import { ForgotMpinSteps } from '@/modules/mpin/components/ForgotMpinSteps';
import {
  useForgotMpin,
  useVerifyForgotMpinOtp,
} from '@/modules/mpin/hooks/useMpin';
import type { AuthStackParamList } from '@/navigation/types';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotMpinOtp'>;

const maskMobile = (mobile: string) => {
  const digits = mobile.replace(/\D/g, '').slice(-10);
  if (digits.length !== 10) {
    return mobile;
  }
  return `+91 ${digits.slice(0, 2)}••••${digits.slice(-2)}`;
};

const ForgotMpinOtpScreenComponent = ({ navigation, route }: Props) => {
  const { mobile, source = 'auth' } = route.params;
  const [otp, setOtp] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const { seconds, canResend, restart } = useOtpTimer(60);
  const verify = useVerifyForgotMpinOtp();
  const resend = useForgotMpin();

  const canSubmit = useMemo(
    () => otp.length === 6 && !verify.isPending,
    [otp.length, verify.isPending],
  );

  const onVerify = async () => {
    if (!canSubmit) {
      return;
    }
    try {
      const result = await verify.mutateAsync({ mobile, otp });
      showToast(result.message || 'OTP verified successfully', 'success');
      navigation.navigate('ResetMpin', {
        mobile,
        resetToken: result.resetToken,
        source,
      });
    } catch (error) {
      setShakeKey(key => key + 1);
      setOtp('');
      showToast(getErrorMessage(error, 'Incorrect OTP'), 'error');
    }
  };

  const onResend = async () => {
    if (!canResend || resend.isPending) {
      return;
    }
    try {
      const result = await resend.mutateAsync(mobile);
      restart();
      setOtp('');
      showToast(result.message || 'OTP resent successfully', 'success');
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to resend OTP'), 'error');
    }
  };

  return (
    <AuthScreen
      title="Verify OTP"
      subtitle={`Sent to ${maskMobile(mobile)}`}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={verify.isPending ? 'Verifying…' : 'Verify OTP'}
          onPress={() => void onVerify()}
          loading={verify.isPending}
          disabled={!canSubmit}
        />
      }>
      <Animated.View entering={FadeInUp.duration(350)}>
        <ForgotMpinSteps current={2} />
        <ForgotMpinHero
          title="Enter 6-digit OTP"
          subtitle="Use the SMS we sent to your registered mobile. Do not share this code."
        />
        <View style={styles.card}>
          <AnimatedOtpInput
            value={otp}
            onChange={setOtp}
            error={shakeKey > 0 && otp.length === 0}
            shakeKey={shakeKey}
          />
          <View style={styles.resend}>
            <ResendCountdown
              seconds={seconds}
              canResend={canResend}
              loading={resend.isPending}
              onResend={() => void onResend()}
            />
          </View>
          <Text style={styles.hint}>OTP expires 5 minutes after it is sent.</Text>
        </View>
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  resend: {
    marginTop: Spacing.lg,
    alignItems: 'center',
  },
  hint: {
    marginTop: Spacing.md,
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
  },
});

export const ForgotMpinOtpScreen = memo(ForgotMpinOtpScreenComponent);
