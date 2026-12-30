import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { showToast } from '@/components/common/AppToast';
import { Input } from '@/components/common/Input';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ForgotMpinHero } from '@/modules/mpin/components/ForgotMpinHero';
import { ForgotMpinSteps } from '@/modules/mpin/components/ForgotMpinSteps';
import { useForgotMpin } from '@/modules/mpin/hooks/useMpin';
import {
  forgotMpinMobileSchema,
  type ForgotMpinMobileForm,
} from '@/modules/mpin/validations/mpin.validation';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppSelector } from '@/redux/hooks';
import { getMobile } from '@/utils/profile';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotMpin'>;

const ForgotMpinScreenComponent = ({ navigation, route }: Props) => {
  const source = route.params?.source ?? 'auth';
  const profileMobile = useAppSelector(state =>
    getMobile(state.profile.profile ?? state.auth.user),
  );
  const defaultMobile = (
    route.params?.mobile ||
    (source === 'app' ? profileMobile : '') ||
    ''
  ).replace(/\D/g, '').slice(-10);

  const forgot = useForgotMpin();
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ForgotMpinMobileForm>({
    resolver: zodResolver(forgotMpinMobileSchema),
    defaultValues: { mobile: defaultMobile },
    mode: 'onChange',
  });

  const canSubmit = useMemo(
    () => isValid && !forgot.isPending,
    [forgot.isPending, isValid],
  );

  const onSubmit = handleSubmit(async values => {
    try {
      const result = await forgot.mutateAsync(values.mobile);
      showToast(result.message || 'OTP sent successfully', 'success');
      navigation.navigate('ForgotMpinOtp', {
        mobile: values.mobile,
        source,
      });
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to send OTP'), 'error');
    }
  });

  return (
    <AuthScreen
      title="Forgot MPIN"
      subtitle="Reset with a one-time code"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={forgot.isPending ? 'Sending OTP…' : 'Send OTP'}
          onPress={onSubmit}
          loading={forgot.isPending}
          disabled={!canSubmit}
        />
      }>
      <Animated.View entering={FadeInUp.duration(350)}>
        <ForgotMpinSteps current={1} />
        <ForgotMpinHero
          title="Recover your MPIN"
          subtitle="We’ll send a 6-digit OTP to your registered mobile. The code expires in 5 minutes."
        />

        <Controller
          control={control}
          name="mobile"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Registered mobile"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              leftIcon="call-outline"
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              error={errors.mobile?.message}
              autoFocus={!defaultMobile}
            />
          )}
        />

        <View style={styles.tips}>
          <View style={styles.tipRow}>
            <MaterialCommunityIcons
              name="message-text-lock-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.tipText}>
              OTP is encrypted at rest and never shown in the app logs.
            </Text>
          </View>
          <View style={styles.tipRow}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={18}
              color={Colors.primary}
            />
            <Text style={styles.tipText}>
              After reset you’ll need to login again — active sessions are revoked.
            </Text>
          </View>
        </View>
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  tips: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
  },
  tipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
  },
  tipText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
});

export const ForgotMpinScreen = memo(ForgotMpinScreenComponent);
