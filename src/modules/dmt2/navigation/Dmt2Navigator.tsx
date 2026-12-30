import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import { DmtToast } from '@/modules/dmt2/components/DmtToast';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { AddBeneficiaryScreen } from '@/modules/dmt2/screens/AddBeneficiaryScreen';
import { BeneficiaryListScreen } from '@/modules/dmt2/screens/BeneficiaryListScreen';
import { ConfirmTransferScreen } from '@/modules/dmt2/screens/ConfirmTransferScreen';
import { CustomerRegistrationScreen } from '@/modules/dmt2/screens/CustomerRegistrationScreen';
import { DmtHomeScreen } from '@/modules/dmt2/screens/DmtHomeScreen';
import { DmtLedgerDetailScreen } from '@/modules/dmt2/screens/DmtLedgerDetailScreen';
import { DmtLedgerScreen } from '@/modules/dmt2/screens/DmtLedgerScreen';
import { ProcessingScreen } from '@/modules/dmt2/screens/ProcessingScreen';
import { RmtSearchScreen } from '@/modules/dmt2/screens/RmtSearchScreen';
import { SuccessReceiptScreen } from '@/modules/dmt2/screens/SuccessReceiptScreen';
import { TransferMoneyScreen } from '@/modules/dmt2/screens/TransferMoneyScreen';
import { VerifyOtpScreen } from '@/modules/dmt2/screens/VerifyOtpScreen';

const Stack = createNativeStackNavigator<Dmt2StackParamList>();

const Dmt2NavigatorComponent = () => (
  <View style={styles.root}>
    <Stack.Navigator
      initialRouteName="Dmt2Home"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="Dmt2Home" component={DmtHomeScreen} />
      <Stack.Screen name="RmtSearch" component={RmtSearchScreen} />
      <Stack.Screen
        name="CustomerRegistration"
        component={CustomerRegistrationScreen}
      />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen name="BeneficiaryList" component={BeneficiaryListScreen} />
      <Stack.Screen name="AddBeneficiary" component={AddBeneficiaryScreen} />
      <Stack.Screen name="TransferMoney" component={TransferMoneyScreen} />
      <Stack.Screen name="ConfirmTransfer" component={ConfirmTransferScreen} />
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
      <Stack.Screen name="Dmt2Ledger" component={DmtLedgerScreen} />
      <Stack.Screen name="Dmt2LedgerDetail" component={DmtLedgerDetailScreen} />
    </Stack.Navigator>
    <DmtToast />
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export const Dmt2Navigator = memo(Dmt2NavigatorComponent);
