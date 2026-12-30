import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppErrorBoundary } from '@/components/common/AppErrorBoundary';
import { AepsNavigator } from '@/modules/aeps';
import { CommissionWalletNavigator } from '@/modules/commissionWallet';
import { DmtNavigator } from '@/modules/dmt';
import { Dmt2Navigator } from '@/modules/dmt2';
import { Dmt3Navigator } from '@/modules/dmt3';
import { FundRequestNavigator } from '@/modules/fundRequest';
import { WalletTransferNavigator } from '@/modules/walletTransfer';
import {
  CreateMpinScreen,
  ForgotMpinOtpScreen,
  ForgotMpinScreen,
  ResetMpinScreen,
} from '@/modules/mpin';
import {
  ApprovalPendingScreen,
  BiometricPendingScreen,
  BiometricStatusScreen,
  MiniKycScreen,
  OnboardingSkeleton,
  RegisterBiometricScreen,
  useOnboardingGate,
} from '@/modules/onboarding';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { MainTabNavigator } from '@/navigation/MainTabNavigator';
import type { RootStackParamList } from '@/navigation/types';
import ChangePasswordScreen from '@/screens/ChangePassword/ChangePasswordScreen';
import { MerchantBiometricCaptureScreen } from '@/screens/MerchantBiometric/MerchantBiometricCaptureScreen';
import { MerchantBiometricDeviceScreen } from '@/screens/MerchantBiometric/MerchantBiometricDeviceScreen';
import { MerchantBiometricResultScreen } from '@/screens/MerchantBiometric/MerchantBiometricResultScreen';
import { MerchantOutletOtpScreen } from '@/screens/MerchantBiometric/MerchantOutletOtpScreen';
import { EditProfileScreen } from '@/screens/Profile/EditProfile/EditProfileScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const BootError = ({
  message,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) => (
  <View style={styles.boot}>
    <Text style={styles.bootTitle}>Unable to load activation status</Text>
    <Text style={styles.bootSub}>
      {message || 'Please check your connection and try again.'}
    </Text>
    <Pressable style={styles.retryBtn} onPress={onRetry}>
      <Text style={styles.retryText}>Retry</Text>
    </Pressable>
  </View>
);

const AppNavigatorComponent = () => {
  const { gate, isLoading, isError, errorMessage, refetchAll } =
    useOnboardingGate(true);

  if (isLoading) {
    return <OnboardingSkeleton />;
  }

  if (isError && !gate) {
    return (
      <BootError
        message={errorMessage}
        onRetry={() => void refetchAll()}
      />
    );
  }

  const initialRouteName = gate?.route ?? 'Home';
  console.log('[AppNavigator] route', initialRouteName);

  return (
    <AppErrorBoundary label="AppNavigator">
    <Stack.Navigator
      key={initialRouteName}
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="MiniKyc"
        component={MiniKycScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="CreateMpin"
        component={CreateMpinScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="RegisterBiometric"
        component={RegisterBiometricScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="BiometricPending"
        component={BiometricPendingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="ApprovalPending"
        component={ApprovalPendingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="BiometricStatus" component={BiometricStatusScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen
        name="Home"
        component={MainTabNavigator}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="Dmt" component={DmtNavigator} />
      <Stack.Screen name="Dmt2" component={Dmt2Navigator} />
      <Stack.Screen name="Dmt3" component={Dmt3Navigator} />
      <Stack.Screen name="Aeps" component={AepsNavigator} />
      <Stack.Screen name="FundRequest" component={FundRequestNavigator} />
      <Stack.Screen
        name="WalletTransfer"
        component={WalletTransferNavigator}
      />
      <Stack.Screen
        name="CommissionWallet"
        component={CommissionWalletNavigator}
      />
      <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      <Stack.Screen name="ForgotMpin" component={ForgotMpinScreen} />
      <Stack.Screen name="ForgotMpinOtp" component={ForgotMpinOtpScreen} />
      <Stack.Screen name="ResetMpin" component={ResetMpinScreen} />
      <Stack.Screen
        name="MerchantBiometric"
        component={MerchantBiometricDeviceScreen}
      />
      <Stack.Screen
        name="MerchantBiometricCapture"
        component={MerchantBiometricCaptureScreen}
      />
      <Stack.Screen
        name="MerchantOutletOtp"
        component={MerchantOutletOtpScreen}
      />
      <Stack.Screen
        name="MerchantBiometricResult"
        component={MerchantBiometricResultScreen}
        options={{ gestureEnabled: false }}
      />
    </Stack.Navigator>
    </AppErrorBoundary>
  );
};

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.homeBackground,
    paddingHorizontal: Spacing.xl,
  },
  bootTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    textAlign: 'center',
  },
  bootSub: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  retryBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: 14,
  },
  retryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
});

export const AppNavigator = memo(AppNavigatorComponent);
