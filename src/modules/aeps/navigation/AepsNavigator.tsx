import React, { memo, useEffect } from 'react';
import type { RouteProp } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { AepsDashboardScreen } from '@/modules/aeps/screens/AepsDashboardScreen';
import { AepsGateScreen } from '@/modules/aeps/screens/AepsGateScreen';
import { AepsLedgerDetailScreen } from '@/modules/aeps/screens/AepsLedgerDetailScreen';
import { AepsLedgerScreen } from '@/modules/aeps/screens/AepsLedgerScreen';
import { AepsProcessingScreen } from '@/modules/aeps/screens/AepsProcessingScreen';
import { AepsSuccessScreen } from '@/modules/aeps/screens/AepsSuccessScreen';
import { AepsTransactionOtpScreen } from '@/modules/aeps/screens/AepsTransactionOtpScreen';
import { BiometricSuccessScreen } from '@/modules/aeps/screens/BiometricSuccessScreen';
import { CaptureBioScreen } from '@/modules/aeps/screens/CaptureBioScreen';
import { DeviceReadyScreen } from '@/modules/aeps/screens/DeviceReadyScreen';
import { BalanceEnquiryScreen } from '@/modules/aeps/screens/BalanceEnquiryScreen';
import { EnterAadhaarScreen } from '@/modules/aeps/screens/EnterAadhaarScreen';
import { PlaceFingerScreen } from '@/modules/aeps/screens/PlaceFingerScreen';
import { SelectBankScreen } from '@/modules/aeps/screens/SelectBankScreen';
import { SelectDeviceScreen } from '@/modules/aeps/screens/SelectDeviceScreen';
import {
  UpiAtmAmountScreen,
  UpiAtmConfirmScreen,
  UpiAtmFailedScreen,
  UpiAtmGuideScreen,
  UpiAtmLedgerDetailScreen,
  UpiAtmLedgerScreen,
  UpiAtmMobileScreen,
  UpiAtmProcessingScreen,
  UpiAtmQrScreen,
  UpiAtmSuccessScreen,
} from '@/modules/aeps/screens/upiatm';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import type { RootStackParamList } from '@/navigation/types';

const Stack = createNativeStackNavigator<AepsStackParamList>();

interface AepsNavigatorProps {
  route: RouteProp<RootStackParamList, 'Aeps'>;
}

const AepsNavigatorComponent = ({ route }: AepsNavigatorProps) => {
  const setProvider = useAepsStore(state => state.setProvider);
  const setPendingLaunchService = useAepsStore(
    state => state.setPendingLaunchService,
  );

  const initialRouteName =
    route.params?.initialScreen === 'UpiAtmMobile'
      ? 'UpiAtmMobile'
      : 'AepsGate';

  useEffect(() => {
    if (route.params?.provider) {
      setProvider(route.params.provider);
    }
    setPendingLaunchService(route.params?.initialService ?? null);
  }, [
    route.params?.initialService,
    route.params?.provider,
    setPendingLaunchService,
    setProvider,
  ]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}>
      <Stack.Screen name="AepsGate" component={AepsGateScreen} />
      <Stack.Screen
        name="SelectDevice"
        component={SelectDeviceScreen}
        initialParams={{ provider: route.params?.provider }}
      />
      <Stack.Screen name="DeviceReady" component={DeviceReadyScreen} />
      <Stack.Screen name="PlaceFinger" component={PlaceFingerScreen} />
      <Stack.Screen
        name="BiometricSuccess"
        component={BiometricSuccessScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="AepsDashboard"
        component={AepsDashboardScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="SelectBank" component={SelectBankScreen} />
      <Stack.Screen name="EnterAadhaar" component={EnterAadhaarScreen} />
      <Stack.Screen
        name="BalanceEnquiry"
        component={BalanceEnquiryScreen}
        options={{ freezeOnBlur: true }}
      />
      <Stack.Screen name="AepsTransactionOtp" component={AepsTransactionOtpScreen} />
      <Stack.Screen name="CaptureBio" component={CaptureBioScreen} />
      <Stack.Screen
        name="AepsProcessing"
        component={AepsProcessingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="AepsSuccess"
        component={AepsSuccessScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="AepsLedger" component={AepsLedgerScreen} />
      <Stack.Screen name="AepsLedgerDetail" component={AepsLedgerDetailScreen} />
      <Stack.Screen name="UpiAtmMobile" component={UpiAtmMobileScreen} />
      <Stack.Screen name="UpiAtmAmount" component={UpiAtmAmountScreen} />
      <Stack.Screen name="UpiAtmConfirm" component={UpiAtmConfirmScreen} />
      <Stack.Screen name="UpiAtmQr" component={UpiAtmQrScreen} />
      <Stack.Screen name="UpiAtmGuide" component={UpiAtmGuideScreen} />
      <Stack.Screen
        name="UpiAtmProcessing"
        component={UpiAtmProcessingScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="UpiAtmSuccess"
        component={UpiAtmSuccessScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen
        name="UpiAtmFailed"
        component={UpiAtmFailedScreen}
        options={{ gestureEnabled: false }}
      />
      <Stack.Screen name="UpiAtmLedger" component={UpiAtmLedgerScreen} />
      <Stack.Screen
        name="UpiAtmLedgerDetail"
        component={UpiAtmLedgerDetailScreen}
      />
    </Stack.Navigator>
  );
};

export const AepsNavigator = memo(AepsNavigatorComponent);
