import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { useAppSelector } from '@/redux/hooks';
import ForgotPasswordScreen from '@/screens/ForgotPassword/ForgotPasswordScreen';
import {
  ForgotMpinOtpScreen,
  ForgotMpinScreen,
  ResetMpinScreen,
} from '@/modules/mpin';
import LoginScreen from '@/screens/Login/LoginScreen';
import ResetPasswordScreen from '@/screens/ResetPassword/ResetPasswordScreen';
import VerifyLoginOtpScreen from '@/screens/VerifyLoginOtp/VerifyLoginOtpScreen';
import VerifyOtpScreen from '@/screens/VerifyOtp/VerifyOtpScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthNavigatorComponent = () => {
  const pendingLoginOtp = useAppSelector(state => state.auth.pendingLoginOtp);

  return (
    <Stack.Navigator
      initialRouteName={pendingLoginOtp ? 'VerifyLoginOtp' : 'Login'}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <Stack.Screen name="ForgotMpin" component={ForgotMpinScreen} />
      <Stack.Screen name="ForgotMpinOtp" component={ForgotMpinOtpScreen} />
      <Stack.Screen name="ResetMpin" component={ResetMpinScreen} />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen
        name="VerifyLoginOtp"
        component={VerifyLoginOtpScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
};

export const AuthNavigator = memo(AuthNavigatorComponent);
