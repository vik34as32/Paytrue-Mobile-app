import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { HistoryStackParamList } from '@/navigation/history.types';
import { WalletLedgerDetailScreen } from '@/screens/History/WalletLedgerDetailScreen';
import { WalletLedgerListScreen } from '@/screens/History/WalletLedgerListScreen';

const Stack = createNativeStackNavigator<HistoryStackParamList>();

const HistoryNavigatorComponent = () => (
  <Stack.Navigator
    initialRouteName="HistoryList"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}>
    <Stack.Screen name="HistoryList" component={WalletLedgerListScreen} />
    <Stack.Screen name="LedgerDetail" component={WalletLedgerDetailScreen} />
  </Stack.Navigator>
);

export const HistoryNavigator = memo(HistoryNavigatorComponent);
