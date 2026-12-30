import React, { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ForgotMpinHero } from '@/modules/mpin/components/ForgotMpinHero';
import { ForgotMpinSteps } from '@/modules/mpin/components/ForgotMpinSteps';
import { MpinInput } from '@/modules/mpin/components/MpinInput';
import { MpinStrength } from '@/modules/mpin/components/MpinStrength';
import { useResetForgotMpin } from '@/modules/mpin/hooks/useMpin';
import {
  resetForgotMpinSchema,
  type ResetForgotMpinForm,
} from '@/modules/mpin/validations/mpin.validation';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch } from '@/redux/hooks';
import { logout } from '@/redux/slices/authSlice';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<AuthStackParamList, 'ResetMpin'>;

const ResetMpinScreenComponent = ({ navigation, route }: Props) => {
  const { resetToken } = route.params;
  const dispatch = useAppDispatch();
  const resetMpin = useResetForgotMpin();

  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ResetForgotMpinForm>({
    resolver: zodResolver(resetForgotMpinSchema),
    defaultValues: { newMpin: '', confirmMpin: '' },
    mode: 'onChange',
  });

  const newMpin = useWatch({ control, name: 'newMpin' }) || '';
  const confirmMpin = useWatch({ control, name: 'confirmMpin' }) || '';

  const canSubmit = useMemo(
    () =>
      isValid &&
      newMpin.length === 4 &&
      newMpin === confirmMpin &&
      !resetMpin.isPending,
    [confirmMpin, isValid, newMpin, resetMpin.isPending],
  );

  const onSubmit = handleSubmit(async values => {
    try {
      const result = await resetMpin.mutateAsync({
        resetToken,
        newMpin: values.newMpin,
        confirmMpin: values.confirmMpin,
      });
      showToast(
        result.message || 'MPIN reset successfully. Please login again.',
        'success',
      );
      await dispatch(logout());
    } catch (error) {
      showToast(getErrorMessage(error, 'Unable to reset MPIN'), 'error');
    }
  });

  return (
    <AuthScreen
      title="Set new MPIN"
      subtitle="Choose a 4-digit transaction PIN"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={resetMpin.isPending ? 'Saving…' : 'Reset MPIN'}
          onPress={onSubmit}
          loading={resetMpin.isPending}
          disabled={!canSubmit}
        />
      }>
      <Animated.View entering={FadeInUp.duration(350)}>
        <ForgotMpinSteps current={3} />
        <ForgotMpinHero
          title="Create a new MPIN"
          subtitle="Use 4 digits. Avoid easy patterns like 1234, 0000, 1111, or 4321."
        />

        <Controller
          control={control}
          name="newMpin"
          render={({ field: { onChange, onBlur, value } }) => (
            <MpinInput
              label="New MPIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.newMpin?.message}
              maxLength={4}
              autoFocus
            />
          )}
        />
        <Controller
          control={control}
          name="confirmMpin"
          render={({ field: { onChange, onBlur, value } }) => (
            <MpinInput
              label="Confirm MPIN"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmMpin?.message}
              maxLength={4}
            />
          )}
        />
        <MpinStrength mpin={newMpin} />

        <View style={styles.note}>
          <MaterialCommunityIcons
            name="logout-variant"
            size={18}
            color={Colors.primary}
          />
          <Text style={styles.noteText}>
            For your security, all active logins will be signed out after a
            successful reset.
          </Text>
        </View>
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: Colors.helpBg,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  noteText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
});

export const ResetMpinScreen = memo(ResetMpinScreenComponent);
