import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { WalletTransferStackParamList } from '@/modules/walletTransfer/navigation/types';
import { WalletTransferHistoryScreen } from '@/modules/walletTransfer/screens/WalletTransferHistoryScreen';
import { WalletTransferSendScreen } from '@/modules/walletTransfer/screens/WalletTransferSendScreen';
import { WalletTransferSuccessScreen } from '@/modules/walletTransfer/screens/WalletTransferSuccessScreen';
import { WalletTransferUsersScreen } from '@/modules/walletTransfer/screens/WalletTransferUsersScreen';

const Stack = createNativeStackNavigator<WalletTransferStackParamList>();

const WalletTransferNavigatorComponent = () => (
  <Stack.Navigator
    initialRouteName="WalletTransferUsers"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}>
    <Stack.Screen
      name="WalletTransferUsers"
      component={WalletTransferUsersScreen}
    />
    <Stack.Screen
      name="WalletTransferSend"
      component={WalletTransferSendScreen}
    />
    <Stack.Screen
      name="WalletTransferHistory"
      component={WalletTransferHistoryScreen}
    />
    <Stack.Screen
      name="WalletTransferSuccess"
      component={WalletTransferSuccessScreen}
      options={{ gestureEnabled: false }}
    />
  </Stack.Navigator>
);

export const WalletTransferNavigator = memo(WalletTransferNavigatorComponent);
