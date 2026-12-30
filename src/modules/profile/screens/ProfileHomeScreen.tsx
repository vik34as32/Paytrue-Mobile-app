import React, { memo, useCallback } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@tanstack/react-query';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import {
  APP_VERSION,
  getAppVersionLabel,
} from '@/constants/appVersion';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { mpinQueryKeys } from '@/lib/queryClient';
import { useMpinStatus } from '@/modules/mpin';
import { ProfileHeader } from '@/modules/profile/components/ProfileHeader';
import { ProfileMenuCard } from '@/modules/profile/components/ProfileMenuCard';
import { ProfileSkeleton } from '@/modules/profile/components/ProfileSkeleton';
import { useProfileHome } from '@/modules/profile/hooks/useProfileHome';
import type { ProfileStackParamList } from '@/modules/profile/navigation/types';
import type { ProfileMenuItem } from '@/modules/profile/types';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppDispatch } from '@/redux/hooks';
import { logout } from '@/redux/slices/authSlice';
import { clearCommissionWalletState } from '@/redux/slices/commissionWalletSlice';
import { clearFundRequestState } from '@/redux/slices/fundRequestSlice';
import { clearServiceMaster } from '@/redux/slices/serviceMasterSlice';
import { clearWalletLedgerState } from '@/redux/slices/walletLedgerSlice';

type Nav = CompositeNavigationProp<
  NativeStackNavigationProp<ProfileStackParamList, 'ProfileHome'>,
  CompositeNavigationProp<
    BottomTabNavigationProp<MainTabParamList>,
    NativeStackNavigationProp<RootStackParamList>
  >
>;

const MENU: ProfileMenuItem[] = [
  {
    id: 'view',
    title: 'View Profile',
    subtitle: 'Personal, KYC, bank & business details',
    icon: 'account-circle-outline',
    route: 'ViewProfile',
    accent: '#F75F0C',
  },
  {
    id: 'card',
    title: 'Virtual Card',
    subtitle: 'PayTrue prepaid-style retailer card',
    icon: 'credit-card-wireless-outline',
    route: 'VirtualCard',
    accent: '#1E6FE8',
  },
  {
    id: 'edit',
    title: 'Edit Profile',
    subtitle: 'Update name, email, address & photo',
    icon: 'account-edit-outline',
    route: 'EditProfile',
    accent: '#0EA5E9',
  },
  {
    id: 'password',
    title: 'Change Password',
    subtitle: 'Keep your retailer account secure',
    icon: 'lock-reset',
    route: 'ChangePassword',
    accent: '#7C3AED',
  },
  {
    id: 'mpin',
    title: 'Change MPIN',
    subtitle: 'Update your transaction MPIN',
    icon: 'shield-key-outline',
    route: 'ChangeMpin',
    accent: '#0F766E',
  },
  {
    id: 'bio',
    title: 'Biometric KYC',
    subtitle: 'Complete fingerprint / face verification',
    icon: 'fingerprint',
    route: 'BiometricKyc',
    accent: '#059669',
  },
  {
    id: 'support',
    title: 'Customer Support',
    subtitle: 'Call, WhatsApp, FAQ & policies',
    icon: 'headset',
    route: 'Support',
    accent: '#EA580C',
  },
  {
    id: 'legal',
    title: 'Legal & Policies',
    subtitle: 'Privacy, refunds and terms of use',
    icon: 'scale-balance',
    route: 'LegalPolicies',
    accent: '#2563EB',
  },
  {
    id: 'ticket',
    title: 'Raise Ticket',
    subtitle: 'Report an issue and track status',
    icon: 'ticket-outline',
    route: 'RaiseTicket',
    accent: '#DB2777',
  },
];

const ProfileHomeScreenComponent = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const {
    loading,
    refreshing,
    error,
    name,
    retailerId,
    photo,
    kycStatus,
    walletBalance,
    commissionBalance,
    aepsBalance,
    biometricApproved,
    refresh,
  } = useProfileHome();
  const { data: mpinStatus } = useMpinStatus(true);

  const menuItems = MENU.filter(item => {
    if (item.id === 'bio' && biometricApproved) {
      return false;
    }
    if (item.id === 'mpin' && mpinStatus && !mpinStatus.isMpinCreated) {
      return false;
    }
    return true;
  }).concat(
    mpinStatus && !mpinStatus.isMpinCreated
      ? [
          {
            id: 'create-mpin',
            title: 'Create MPIN',
            subtitle: 'Set up your secure transaction MPIN',
            icon: 'shield-lock-outline',
            route: 'CreateMpin' as const,
            accent: '#0F766E',
          },
        ]
      : [],
  );

  const onLogout = useCallback(async () => {
    await dispatch(logout());
    dispatch(clearServiceMaster());
    dispatch(clearFundRequestState());
    dispatch(clearCommissionWalletState());
    dispatch(clearWalletLedgerState());
    queryClient.removeQueries({ queryKey: mpinQueryKeys.all });
    showToast('Logged out successfully', 'success');
  }, [dispatch, queryClient]);

  if (loading) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
        <ProfileSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing['5xl'] }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }>
        <ProfileHeader
          name={name}
          retailerId={retailerId}
          photoUri={photo || undefined}
          kycStatus={kycStatus}
          walletBalance={walletBalance}
          commissionBalance={commissionBalance}
          aepsBalance={aepsBalance}
          topInset={insets.top}
        />

        <View style={styles.body}>
          {error ? (
            <Animated.View entering={FadeInDown.duration(300)} style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
              <Pressable onPress={refresh}>
                <Text style={styles.retry}>Retry</Text>
              </Pressable>
            </Animated.View>
          ) : null}

          <Text style={styles.sectionTitle}>Account</Text>
          {menuItems.map((item, index) => (
            <Animated.View
              key={item.id}
              entering={FadeInUp.delay(40 * index).duration(320)}>
              <ProfileMenuCard
                title={item.title}
                subtitle={item.subtitle}
                icon={item.icon}
                accent={item.accent}
                index={index}
                onPress={() => navigation.navigate(item.route)}
              />
            </Animated.View>
          ))}

          <Button
            title="Logout"
            onPress={onLogout}
            showArrow={false}
            style={styles.logout}
          />

          <View style={styles.versionBlock}>
            <Text style={styles.versionApp}>{APP_VERSION.name}</Text>
            <Text style={styles.versionText}>{getAppVersionLabel()}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.body,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: Spacing.md,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginRight: Spacing.sm,
  },
  retry: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  logout: {
    marginTop: Spacing.sm,
  },
  versionBlock: {
    marginTop: Spacing['2xl'],
    marginBottom: Spacing.md,
    alignItems: 'center',
  },
  versionApp: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  versionText: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
});

export const ProfileHomeScreen = memo(ProfileHomeScreenComponent);
