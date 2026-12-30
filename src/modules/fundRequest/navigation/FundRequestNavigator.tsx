import React, { memo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { FundRequestStackParamList } from '@/modules/fundRequest/navigation/types';
import { CreateFundRequestScreen } from '@/modules/fundRequest/screens/CreateFundRequestScreen';
import { FundRequestDetailScreen } from '@/modules/fundRequest/screens/FundRequestDetailScreen';
import { FundRequestListScreen } from '@/modules/fundRequest/screens/FundRequestListScreen';

const Stack = createNativeStackNavigator<FundRequestStackParamList>();

const FundRequestNavigatorComponent = () => (
  <Stack.Navigator
    initialRouteName="FundRequestList"
    screenOptions={{
      headerShown: false,
      animation: 'slide_from_right',
    }}>
    <Stack.Screen name="FundRequestList" component={FundRequestListScreen} />
    <Stack.Screen name="CreateFundRequest" component={CreateFundRequestScreen} />
    <Stack.Screen name="FundRequestDetail" component={FundRequestDetailScreen} />
  </Stack.Navigator>
);

export const FundRequestNavigator = memo(FundRequestNavigatorComponent);
