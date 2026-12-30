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
import type { RootStackParamList } from '@/navigation/types';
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

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePassword'>;

const ChangePasswordScreenComponent = ({ navigation }: Props) => {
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
      <Animated.View entering={FadeInUp.duration(400)}>
        <Text style={styles.copy}>
          After changing your password you will be logged out of this device for
          security.
        </Text>

        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Current Password"
              placeholder="Enter current password"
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
              placeholder="Enter new password"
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
              placeholder="Re-enter new password"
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
  copy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    lineHeight: 22,
    marginBottom: Spacing.xl,
  },
});

export const ChangePasswordScreen = memo(ChangePasswordScreenComponent);
export default ChangePasswordScreen;
