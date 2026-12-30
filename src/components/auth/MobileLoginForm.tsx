import React, { memo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Circle, Rect } from 'react-native-svg';
import Icon from 'react-native-vector-icons/Ionicons';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { MobileLoginFormValues } from '@/types/auth';
import {
  mobileLoginSchema,
  type MobileLoginSchema,
} from '@/validation/login.validation';

interface MobileLoginFormProps {
  loading?: boolean;
  onSubmit: (values: MobileLoginFormValues) => void;
  onForgotPassword?: () => void;
}

const IndiaFlag = memo(() => (
  <Svg width={22} height={15} viewBox="0 0 22 15">
    <Rect x={0} y={0} width={22} height={5} fill="#FF9933" />
    <Rect x={0} y={5} width={22} height={5} fill="#FFFFFF" />
    <Rect x={0} y={10} width={22} height={5} fill="#138808" />
    <Circle cx={11} cy={7.5} r={2.1} fill="none" stroke="#000080" strokeWidth={0.8} />
    <Circle cx={11} cy={7.5} r={0.55} fill="#000080" />
  </Svg>
));

const defaultValues: MobileLoginSchema = {
  countryCode: '+91',
  mobile: '',
  password: '',
  rememberMe: true,
};

const MobileLoginFormComponent = ({
  loading,
  onSubmit,
  onForgotPassword,
}: MobileLoginFormProps) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MobileLoginSchema>({
    resolver: zodResolver(mobileLoginSchema),
    defaultValues,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });

  return (
    <Animated.View entering={FadeIn.duration(280)}>
      <Controller
        control={control}
        name="mobile"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Mobile Number"
            placeholder="Enter mobile number"
            keyboardType="phone-pad"
            maxLength={10}
            value={value}
            onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 10))}
            onBlur={onBlur}
            error={errors.mobile?.message}
            accentColor={Colors.authBlue}
            focusBackgroundColor="#F3F8FF"
            accessibilityLabel="Mobile number"
            returnKeyType="next"
            autoComplete="tel"
            prefix={
              <View style={styles.countryPicker}>
                <IndiaFlag />
                <Text style={styles.countryCode}>+91</Text>
                <Icon
                  name="chevron-down"
                  size={14}
                  color={Colors.body}
                  style={styles.chevron}
                />
              </View>
            }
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
  countryPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: Spacing.sm,
    marginRight: Spacing.sm,
    borderRightWidth: 1,
    borderRightColor: Colors.authInputBorder,
    height: Layout.inputHeight - 18,
  },
  countryCode: {
    marginLeft: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  chevron: {
    marginLeft: 4,
  },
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

export const MobileLoginForm = memo(MobileLoginFormComponent);
