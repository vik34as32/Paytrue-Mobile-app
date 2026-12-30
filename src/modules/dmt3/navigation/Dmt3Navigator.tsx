import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet } from 'react-native';
import { DmtToast } from '@/modules/dmt3/components/DmtToast';
import {
  withRequireSelectedBeneficiary,
  withRequireVerifiedRemitter,
} from '@/modules/dmt3/navigation/guards';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { AddBeneficiaryScreen } from '@/modules/dmt3/screens/AddBeneficiaryScreen';
import { BeneficiaryListScreen } from '@/modules/dmt3/screens/BeneficiaryListScreen';
import { ConfirmTransferScreen } from '@/modules/dmt3/screens/ConfirmTransferScreen';
import { CustomerRegistrationScreen } from '@/modules/dmt3/screens/CustomerRegistrationScreen';
import { Dmt3AdminLedgerDetailScreen } from '@/modules/dmt3/screens/Dmt3AdminLedgerDetailScreen';
import { Dmt3AdminLedgerScreen } from '@/modules/dmt3/screens/Dmt3AdminLedgerScreen';
import { Dmt3SuccessScreen } from '@/modules/dmt3/screens/Dmt3SuccessScreen';
import { DmtHomeScreen } from '@/modules/dmt3/screens/DmtHomeScreen';
import { DmtLedgerDetailScreen } from '@/modules/dmt3/screens/DmtLedgerDetailScreen';
import { DmtLedgerScreen } from '@/modules/dmt3/screens/DmtLedgerScreen';
import { ProcessingScreen } from '@/modules/dmt3/screens/ProcessingScreen';
import { RmtSearchScreen } from '@/modules/dmt3/screens/RmtSearchScreen';
import { SuccessReceiptScreen } from '@/modules/dmt3/screens/SuccessReceiptScreen';
import { TransferMoneyScreen } from '@/modules/dmt3/screens/TransferMoneyScreen';
import { VerifyOtpScreen } from '@/modules/dmt3/screens/VerifyOtpScreen';

const Stack = createNativeStackNavigator<Dmt3StackParamList>();

const GuardedBeneficiaryList = withRequireVerifiedRemitter(BeneficiaryListScreen);
const GuardedAddBeneficiary = withRequireVerifiedRemitter(AddBeneficiaryScreen);
const GuardedTransferMoney = withRequireSelectedBeneficiary(TransferMoneyScreen);
const GuardedConfirmTransfer =
  withRequireSelectedBeneficiary(ConfirmTransferScreen);
const GuardedProcessing = withRequireSelectedBeneficiary(ProcessingScreen);

const Dmt3NavigatorComponent = () => (
  <View style={styles.root}>
    <Stack.Navigator
      initialRouteName="Dmt3Home"
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="Dmt3Home" component={DmtHomeScreen} />
      <Stack.Screen name="RmtSearch" component={RmtSearchScreen} />
      <Stack.Screen
        name="CustomerRegistration"
        component={CustomerRegistrationScreen}
      />
      <Stack.Screen name="VerifyOtp" component={VerifyOtpScreen} />
      <Stack.Screen name="BeneficiaryList" component={GuardedBeneficiaryList} />
      <Stack.Screen name="AddBeneficiary" component={GuardedAddBeneficiary} />
      <Stack.Screen name="TransferMoney" component={GuardedTransferMoney} />
      <Stack.Screen name="ConfirmTransfer" component={GuardedConfirmTransfer} />
      <Stack.Screen
        name="Processing"
        component={GuardedProcessing}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="SuccessReceipt"
        component={SuccessReceiptScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="Dmt3Success"
        component={Dmt3SuccessScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="Dmt3Ledger" component={DmtLedgerScreen} />
      <Stack.Screen name="Dmt3LedgerDetail" component={DmtLedgerDetailScreen} />
      <Stack.Screen name="Dmt3AdminLedger" component={Dmt3AdminLedgerScreen} />
      <Stack.Screen
        name="Dmt3AdminLedgerDetail"
        component={Dmt3AdminLedgerDetailScreen}
      />
    </Stack.Navigator>
    <DmtToast />
  </View>
);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export const Dmt3Navigator = memo(Dmt3NavigatorComponent);
