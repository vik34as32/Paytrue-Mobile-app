import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import { DmtToast } from '@/modules/dmt/components/DmtToast';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { AddBeneficiaryScreen } from '@/modules/dmt/screens/AddBeneficiaryScreen';
import { BankVerificationScreen } from '@/modules/dmt/screens/BankVerificationScreen';
import { BeneficiaryListScreen } from '@/modules/dmt/screens/BeneficiaryListScreen';
import { ConfirmTransferScreen } from '@/modules/dmt/screens/ConfirmTransferScreen';
import { CustomerDetailsScreen } from '@/modules/dmt/screens/CustomerDetailsScreen';
import { CustomerRegistrationScreen } from '@/modules/dmt/screens/CustomerRegistrationScreen';
import { DmtBioCaptureScreen } from '@/modules/dmt/screens/DmtBioCaptureScreen';
import { DmtBioDeviceScreen } from '@/modules/dmt/screens/DmtBioDeviceScreen';
import { DmtHomeScreen } from '@/modules/dmt/screens/DmtHomeScreen';
import { EnterMpinScreen } from '@/modules/dmt/screens/EnterMpinScreen';
import { ProcessingScreen } from '@/modules/dmt/screens/ProcessingScreen';
import { RmtSearchScreen } from '@/modules/dmt/screens/RmtSearchScreen';
import { SuccessReceiptScreen } from '@/modules/dmt/screens/SuccessReceiptScreen';
import { TransferMoneyScreen } from '@/modules/dmt/screens/TransferMoneyScreen';
import { TransferOtpScreen } from '@/modules/dmt/screens/TransferOtpScreen';
import { VerifyOtpScreen } from '@/modules/dmt/screens/VerifyOtpScreen';
import { BeneficiaryOtpScreen } from '@/modules/dmt/screens/BeneficiaryOtpScreen';
import { DmtLedgerDetailScreen } from '@/modules/dmt/screens/DmtLedgerDetailScreen';
import { DmtLedgerScreen } from '@/modules/dmt/screens/DmtLedgerScreen';

const Stack = createNativeStackNavigator<DmtStackParamList>();

const DmtNavigatorComponent = () => (
  <View style={styles.root}>
    <Stack.Navigator
      initialRouteName="DmtHome"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="DmtHome" component={DmtHomeScreen} />
      <Stack.Screen name="RmtSearch" component={RmtSearchScreen} />
      <Stack.Screen
        name="CustomerRegistration"
        component={CustomerRegistrationScreen}
      />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen name="CustomerDetails" component={CustomerDetailsScreen} />
      <Stack.Screen name="DmtBioDevice" component={DmtBioDeviceScreen} />
      <Stack.Screen name="DmtBioCapture" component={DmtBioCaptureScreen} />
      <Stack.Screen name="BeneficiaryList" component={BeneficiaryListScreen} />
      <Stack.Screen name="AddBeneficiary" component={AddBeneficiaryScreen} />
      <Stack.Screen name="BankVerification" component={BankVerificationScreen} />
      <Stack.Screen name="BeneficiaryOtp" component={BeneficiaryOtpScreen} />
      <Stack.Screen name="TransferMoney" component={TransferMoneyScreen} />
      <Stack.Screen name="EnterMpin" component={EnterMpinScreen} />
      <Stack.Screen name="ConfirmTransfer" component={ConfirmTransferScreen} />
      <Stack.Screen name="TransferOtp" component={TransferOtpScreen} />
      <Stack.Screen
        name="Processing"
        component={ProcessingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="SuccessReceipt"
        component={SuccessReceiptScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="DmtLedger" component={DmtLedgerScreen} />
      <Stack.Screen name="DmtLedgerDetail" component={DmtLedgerDetailScreen} />
    </Stack.Navigator>
    <DmtToast />
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export const DmtNavigator = memo(DmtNavigatorComponent);
