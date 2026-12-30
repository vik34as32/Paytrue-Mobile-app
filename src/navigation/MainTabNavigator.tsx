import React, { memo } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CustomTabBar } from '@/components/BottomNavigation/CustomTabBar';
import { Colors } from '@/constants/colors';
import { HistoryNavigator } from '@/navigation/HistoryNavigator';
import { ProfileNavigator } from '@/modules/profile';
import type { MainTabParamList } from '@/navigation/types';
import { HomeScreen } from '@/screens/Home/HomeScreen';
import { ScanPayScreen } from '@/screens/ScanPay/ScanPayScreen';
import { ServicesScreen } from '@/screens/Services/ServicesScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigatorComponent = () => (
  <Tab.Navigator
    initialRouteName="Home"
    tabBar={props => <CustomTabBar {...props} />}
    screenOptions={{
      headerShown: false,
      tabBarHideOnKeyboard: true,
      sceneStyle: { backgroundColor: Colors.homeBackground },
    }}>
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Services" component={ServicesScreen} />
    <Tab.Screen name="ScanPay" component={ScanPayScreen} />
    <Tab.Screen name="History" component={HistoryNavigator} />
    <Tab.Screen name="Profile" component={ProfileNavigator} />
  </Tab.Navigator>
);

export const MainTabNavigator = memo(MainTabNavigatorComponent);
