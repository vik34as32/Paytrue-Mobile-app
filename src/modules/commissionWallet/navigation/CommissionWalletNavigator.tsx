import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { CommissionWalletStackParamList } from '@/modules/commissionWallet/navigation/types';
import { CommissionHistoryScreen } from '@/modules/commissionWallet/screens/CommissionHistoryScreen';
import { CommissionTransferHistoryScreen } from '@/modules/commissionWallet/screens/CommissionTransferHistoryScreen';
import { CommissionWalletScreen } from '@/modules/commissionWallet/screens/CommissionWalletScreen';

const Stack = createNativeStackNavigator<CommissionWalletStackParamList>();

const CommissionWalletNavigatorComponent = () => (
  <Stack.Navigator
    initialRouteName="CommissionWallet"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}>
    <Stack.Screen name="CommissionWallet" component={CommissionWalletScreen} />
    <Stack.Screen
      name="CommissionHistory"
      component={CommissionHistoryScreen}
    />
    <Stack.Screen
      name="CommissionTransferHistory"
      component={CommissionTransferHistoryScreen}
    />
  </Stack.Navigator>
);

export const CommissionWalletNavigator = memo(
  CommissionWalletNavigatorComponent,
);
