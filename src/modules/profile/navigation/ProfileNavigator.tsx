import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  LegalPoliciesScreen,
  PolicyDocumentScreen,
} from '@/modules/legal';
import { ChangeMpinScreen, CreateMpinScreen, ForgotMpinOtpScreen, ForgotMpinScreen, ResetMpinScreen } from '@/modules/mpin';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import { BiometricKycScreen } from '@/modules/profile/screens/BiometricKycScreen';
import { EditProfileScreen } from '@/screens/Profile/EditProfile/EditProfileScreen';
import { ProfileChangePasswordScreen } from '@/modules/profile/screens/ProfileChangePasswordScreen';
import { ProfileHomeScreen } from '@/modules/profile/screens/ProfileHomeScreen';
import { RaiseTicketScreen } from '@/modules/profile/screens/RaiseTicketScreen';
import { SupportScreen } from '@/modules/profile/screens/SupportScreen';
import { VirtualCardScreen } from '@/modules/profile/screens/VirtualCardScreen';
import { ViewProfileScreen } from '@/screens/Profile/ViewProfileScreen';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

const ProfileNavigatorComponent = () => (
  <Stack.Navigator
    initialRouteName="ProfileHome"
    screenOptions={{
      headerShown: false,
      animation: 'fade_from_bottom',
    }}>
    <Stack.Screen name="ProfileHome" component={ProfileHomeScreen} />
    <Stack.Screen name="ViewProfile" component={ViewProfileScreen} />
    <Stack.Screen name="VirtualCard" component={VirtualCardScreen} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen
      name="ChangePassword"
      component={ProfileChangePasswordScreen}
    />
    <Stack.Screen name="ChangeMpin" component={ChangeMpinScreen} />
    <Stack.Screen name="ForgotMpin" component={ForgotMpinScreen} />
    <Stack.Screen name="ForgotMpinOtp" component={ForgotMpinOtpScreen} />
    <Stack.Screen name="ResetMpin" component={ResetMpinScreen} />
    <Stack.Screen
      name="CreateMpin"
      component={CreateMpinScreen}
      options={{ gestureEnabled: false }}
    />
    <Stack.Screen name="BiometricKyc" component={BiometricKycScreen} />
    <Stack.Screen name="Support" component={SupportScreen} />
    <Stack.Screen name="RaiseTicket" component={RaiseTicketScreen} />
    <Stack.Screen name="LegalPolicies" component={LegalPoliciesScreen} />
    <Stack.Screen name="PrivacyPolicy" component={PolicyDocumentScreen} />
    <Stack.Screen name="RefundPolicy" component={PolicyDocumentScreen} />
    <Stack.Screen name="TermsConditions" component={PolicyDocumentScreen} />
  </Stack.Navigator>
);

export const ProfileNavigator = memo(ProfileNavigatorComponent);
