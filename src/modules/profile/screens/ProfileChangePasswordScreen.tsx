import React, { memo, useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { AuthScreen } from '@/components/auth/AuthScreen';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { PasswordStrength } from '@/components/common/PasswordStrength';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  changePassword,
  clearAuthError,
  logout,
} from '@/redux/slices/authSlice';
import { clearServiceMaster } from '@/redux/slices/serviceMasterSlice';
import {
  changePasswordSchema,
  type ChangePasswordSchema,
} from '@/validation/login.validation';

type Props = NativeStackScreenProps<ProfileStackParamList, 'ChangePassword'>;

const ProfileChangePasswordScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(state => state.auth);
  const loading = status === 'loading';

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordSchema>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
    mode: 'onChange',
  });

  const newPassword = useWatch({ control, name: 'newPassword' }) || '';

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearAuthError());
    }
  }, [dispatch, error]);

  const onSubmit = handleSubmit(async values => {
    const result = await dispatch(
      changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      }),
    );
    if (changePassword.fulfilled.match(result)) {
      showToast(
        result.payload.message || 'Password changed. Please login again.',
        'success',
      );
      await dispatch(logout());
      dispatch(clearServiceMaster());
    }
  });

  return (
    <AuthScreen
      title="Change Password"
      subtitle="Keep your account secure"
      onBack={() => navigation.goBack()}
      footer={
        <Button
          title="Update Password"
          loading={loading}
          disabled={loading}
          onPress={onSubmit}
          showArrow={false}
        />
      }>
      <Animated.View entering={FadeInUp.duration(350)}>
        <Text style={styles.hint}>
          Enter your current password, then choose a strong new password.
        </Text>
        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Old Password"
              isPassword
              leftIcon="lock-closed-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.currentPassword?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="New Password"
              isPassword
              leftIcon="key-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.newPassword?.message}
            />
          )}
        />
        <PasswordStrength password={newPassword} />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Confirm Password"
              isPassword
              leftIcon="shield-checkmark-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
            />
          )}
        />
      </Animated.View>
    </AuthScreen>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
});

export const ProfileChangePasswordScreen = memo(
  ProfileChangePasswordScreenComponent,
);
