import React, { memo, useEffect } from 'react';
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
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Rect } from 'react-native-svg';
import Icon from 'react-native-vector-icons/Ionicons';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { FooterInfo } from '@/components/auth/FooterInfo';
import { LoginTabs } from '@/components/auth/LoginTabs';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuthError, forgotPassword } from '@/redux/slices/authSlice';
import type { LoginTab } from '@/types/auth';
import type { ForgotPasswordPayload } from '@/types/api';
import {
  forgotPasswordSchema,
  type ForgotPasswordSchema,
} from '@/validation/login.validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

const IndiaFlag = memo(() => (
  <Svg width={22} height={15} viewBox="0 0 22 15">
    <Rect x={0} y={0} width={22} height={5} fill="#FF9933" />
    <Rect x={0} y={5} width={22} height={5} fill="#FFFFFF" />
    <Rect x={0} y={10} width={22} height={5} fill="#138808" />
    <Circle cx={11} cy={7.5} r={2.1} fill="none" stroke="#000080" strokeWidth={0.8} />
    <Circle cx={11} cy={7.5} r={0.55} fill="#000080" />
  </Svg>
));

const ForgotPasswordScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { status, error } = useAppSelector(state => state.auth);
  const loading = status === 'loading';

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<ForgotPasswordSchema>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      method: 'mobile',
      mobile: '',
      email: '',
    },
    mode: 'onSubmit',
  });

  const activeTab = (useWatch({ control, name: 'method' }) || 'mobile') as LoginTab;

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearAuthError());
    }
  }, [dispatch, error]);

  const onChangeTab = (tab: LoginTab) => {
    setValue('method', tab);
    clearErrors();
  };

  const onSubmit = handleSubmit(async values => {
    const payload: ForgotPasswordPayload =
      values.method === 'email'
        ? { email: values.email?.trim() }
        : { mobile: values.mobile?.trim() };

    const result = await dispatch(forgotPassword(payload));
    if (forgotPassword.fulfilled.match(result)) {
      showToast(result.payload.message, 'success');
      navigation.navigate('ResetPassword', {
        mobile: payload.mobile,
        email: payload.email,
      });
    }
  });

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
              Forgot{'\n'}
              <Text style={styles.heroTitleAccent}>Password?</Text>
            </Text>
          }
          subtitle={
            <Text style={styles.heroSubtitle}>
              Don't worry! Enter your registered mobile number or email address
              to receive an OTP for password reset.
            </Text>
          }
        />

        <Animated.View
          entering={FadeInUp.delay(80).duration(420)}
          style={styles.cardWrap}>
          <View style={styles.card}>
            <LoginTabs activeTab={activeTab} onChange={onChangeTab} />

            {activeTab === 'mobile' ? (
              <Animated.View key="mobile" entering={FadeIn.duration(240)}>
                <Controller
                  control={control}
                  name="mobile"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Mobile Number"
                      placeholder="Enter mobile number"
                      keyboardType="phone-pad"
                      maxLength={10}
                      value={value || ''}
                      onChangeText={text => onChange(text.replace(/\D/g, ''))}
                      onBlur={onBlur}
                      error={errors.mobile?.message}
                      accentColor={Colors.authBlue}
                      focusBackgroundColor="#F3F8FF"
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
              </Animated.View>
            ) : (
              <Animated.View key="email" entering={FadeIn.duration(240)}>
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
                      value={value || ''}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.email?.message}
                      accentColor={Colors.authBlue}
                      focusBackgroundColor="#F3F8FF"
                    />
                  )}
                />
              </Animated.View>
            )}

            <View style={styles.infoRow}>
              <View style={styles.infoIcon}>
                <Icon name="information" size={12} color={Colors.white} />
              </View>
              <Text style={styles.infoText}>
                We will send you an OTP to reset your password.
              </Text>
            </View>

            <Button
              title="Send OTP"
              loading={loading}
              disabled={loading}
              onPress={onSubmit}
              showArrow
              gradientColors={[Colors.authBlueLight, Colors.authBlueMid]}
            />

            <View style={styles.orRow}>
              <View style={styles.orLine} />
              <View style={styles.orBadge}>
                <Text style={styles.orText}>OR</Text>
              </View>
              <View style={styles.orLine} />
            </View>

            <Pressable
              onPress={() => navigation.navigate('Login')}
              style={({ pressed }) => [
                styles.backCard,
                pressed && styles.backPressed,
              ]}>
              <View style={styles.backIcon}>
                <Icon name="lock-closed" size={16} color={Colors.authBlue} />
              </View>
              <View style={styles.backCopy}>
                <Text style={styles.backLabel}>Remember your password?</Text>
                <Text style={styles.backLink}>Back to Login</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={Colors.authMuted} />
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>

      {/* <View style={{ paddingBottom: Math.max(insets.bottom, Spacing.sm) }}>
        <FooterInfo />
      </View> */}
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: -Spacing.sm,
    marginBottom: Spacing.xl,
  },
  infoIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.authBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  infoText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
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
  backCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
  },
  backPressed: {
    opacity: 0.92,
    backgroundColor: '#F8FAFC',
  },
  backIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EAF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  backCopy: {
    flex: 1,
  },
  backLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  backLink: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.authBlue,
  },
});

export const ForgotPasswordScreen = memo(ForgotPasswordScreenComponent);
export default ForgotPasswordScreen;
