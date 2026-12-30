import React, { memo, useCallback, useEffect } from 'react';
import { BackHandler, StatusBar, StyleSheet, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { AuthHeader } from '@/components/auth/AuthHeader';
import { EmailLoginForm } from '@/components/auth/EmailLoginForm';
import { LoginTabs } from '@/components/auth/LoginTabs';
import { MobileLoginForm } from '@/components/auth/MobileLoginForm';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Shadow, Spacing } from '@/constants/spacing';
import { useLogin } from '@/hooks/useLogin';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { clearAuthError } from '@/redux/slices/authSlice';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreenComponent = () => {
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const pendingLoginOtp = useAppSelector(state => state.auth.pendingLoginOtp);
  const pendingLoginIdentifier = useAppSelector(
    state => state.auth.pendingLoginIdentifier,
  );
  const pendingLoginMethod = useAppSelector(
    state => state.auth.pendingLoginMethod,
  );
  const {
    activeTab,
    setActiveTab,
    loading,
    error,
    loginWithMobile,
    loginWithEmail,
  } = useLogin();

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      if (!pendingLoginOtp) {
        return;
      }
      navigation.replace('VerifyLoginOtp', {
        identifier: pendingLoginIdentifier || undefined,
        method: pendingLoginMethod || undefined,
      });
    }, [
      navigation,
      pendingLoginIdentifier,
      pendingLoginMethod,
      pendingLoginOtp,
    ]),
  );

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
      dispatch(clearAuthError());
    }
  }, [dispatch, error]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#05122E" />
      <KeyboardAwareScrollView
        enableOnAndroid
        extraScrollHeight={28}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}>
        <AuthHeader />
        <Animated.View
          entering={FadeInUp.delay(280).duration(520).springify()}
          style={styles.cardWrap}>
          <View style={styles.card}>
            <LoginTabs activeTab={activeTab} onChange={setActiveTab} />
            {activeTab === 'mobile' ? (
              <MobileLoginForm
                loading={loading}
                onSubmit={values => void loginWithMobile(values)}
                onForgotPassword={() => navigation.navigate('ForgotPassword')}
              />
            ) : (
              <EmailLoginForm
                loading={loading}
                onSubmit={values => void loginWithEmail(values)}
                onForgotPassword={() => navigation.navigate('ForgotPassword')}
              />
            )}
          </View>
        </Animated.View>
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#05122E',
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: '#F4F7FF',
    paddingBottom: Spacing['4xl'],
  },
  cardWrap: {
    marginTop: -40,
    paddingHorizontal: Layout.screenPadding,
    zIndex: 6,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: '#EEF2F7',
    ...Shadow.card,
  },
});

export const LoginScreen = memo(LoginScreenComponent);
export default LoginScreen;
