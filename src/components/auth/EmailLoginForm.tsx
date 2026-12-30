import React, { memo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily } from '@/constants/typography';
import type { EmailLoginFormValues } from '@/types/auth';
import {
  emailLoginSchema,
  type EmailLoginSchema,
} from '@/validation/login.validation';

interface EmailLoginFormProps {
  loading?: boolean;
  onSubmit: (values: EmailLoginFormValues) => void;
  onForgotPassword?: () => void;
}

const defaultValues: EmailLoginSchema = {
  email: '',
  password: '',
  rememberMe: true,
};

const EmailLoginFormComponent = ({
  loading,
  onSubmit,
  onForgotPassword,
}: EmailLoginFormProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<EmailLoginSchema>({
    resolver: zodResolver(emailLoginSchema),
    defaultValues,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  return (
    <Animated.View entering={FadeIn.duration(280)}>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Email Address"
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            leftIcon="mail-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            accentColor={Colors.authBlue}
            focusBackgroundColor="#F3F8FF"
            accessibilityLabel="Email address"
            autoComplete="email"
            returnKeyType="next"
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Password"
            placeholder="Enter your password"
            leftIcon="lock-closed-outline"
            isPassword
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            accentColor={Colors.authBlue}
            focusBackgroundColor="#F3F8FF"
            accessibilityLabel="Password"
            returnKeyType="done"
            onSubmitEditing={handleSubmit(onSubmit)}
          />
        )}
      />

      <View style={styles.row}>
        <View />
        <Pressable onPress={onForgotPassword} hitSlop={8}>
          <Text style={styles.forgot}>Forgot Password?</Text>
        </Pressable>
      </View>

      <Button
        title="Login"
        loadingTitle="Signing in..."
        loading={loading}
        onPress={handleSubmit(onSubmit)}
        style={styles.button}
        showArrow
        arrowVariant="circle"
        gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: Spacing.xl,
    marginTop: -Spacing.sm,
  },
  forgot: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: Colors.authBlue,
  },
  button: {
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
});

export const EmailLoginForm = memo(EmailLoginFormComponent);
