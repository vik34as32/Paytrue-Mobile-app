import React, { memo, useCallback, useMemo } from 'react';
import { Alert, RefreshControl, ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { BannerCard } from '@/components/BannerCard/BannerCard';
import { showToast } from '@/components/common/AppToast';
import { LiveTickerBanner } from '@/components/LiveTicker/LiveTickerBanner';
import { QuickActionRow } from '@/components/QuickAction/QuickAction';
import { ServiceGrid } from '@/components/ServiceGrid/ServiceGrid';
import { WalletCard } from '@/components/WalletCard/WalletCard';
import { Colors } from '@/constants/colors';
import {
  LockedServiceCard,
  VerifiedBadge,
  useOnboardingGate,
} from '@/modules/onboarding';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppSelector } from '@/redux/hooks';
import { KycCard } from '@/screens/Home/components/KycCard';
import { useHomeDashboard } from '@/screens/Home/hooks/useHomeDashboard';
import { homeStyles as styles } from '@/screens/Home/styles';
import type { QuickActionItem, ServiceItem } from '@/types/home';
import {
  buildPopularServices,
  isBioLockedService,
} from '@/utils/homeServices';
import { navigateToService } from '@/utils/serviceNavigation';

type HomeNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const LOCKED_BIO_MESSAGE =
  'Complete MPIN and Biometric Verification to use this service.';

const HomeScreenComponent = () => {
  const navigation = useNavigation<HomeNavigation>();
  const insets = useSafeAreaInsets();
  const { gate, refetchAll } = useOnboardingGate(true);
  const masterServices = useAppSelector(state => state.serviceMaster.services);
  const {
    balances,
    loadingBalances,
    quickActions,
    bioGate,
    bioStatusLabel,
    bioMessage,
    bioLoading,
    servicesUnlocked,
    refreshBalances,
    refreshBiometricStatus,
    refreshServiceMaster,
    onQuickActionPress,
    onCompleteBiometric,
  } = useHomeDashboard(() => navigation.navigate('MerchantBiometric'));

  const securityLocked = gate?.servicesLocked !== false;
  const verifiedRetailer = gate?.verifiedRetailer === true;

  const dashboardServices = useMemo(() => {
    const base = buildPopularServices(masterServices);
    if (!securityLocked) {
      return base;
    }
    return base.map(item =>
      isBioLockedService(item.id) ? { ...item, securityLocked: true } : item,
    );
  }, [masterServices, securityLocked]);

  const ensureBioUnlocked = useCallback(() => {
    if (!securityLocked && (servicesUnlocked || verifiedRetailer)) {
      return true;
    }
    if (
      gate?.biometricStatus === 'APPROVAL_PENDING' ||
      bioGate === 'approval_pending'
    ) {
      Alert.alert(
        'Approval Pending',
        'Your biometric KYC is under review. AEPS and DMT will unlock after approval.',
        [
          {
            text: 'Refresh Status',
            onPress: () => {
              void refetchAll();
              void refreshBiometricStatus();
            },
          },
          { text: 'OK', style: 'cancel' },
        ],
      );
      return false;
    }
    Alert.alert('Service Locked', LOCKED_BIO_MESSAGE, [
      {
        text: 'Complete Biometric',
        onPress: () => navigation.navigate('MerchantBiometric'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
    return false;
  }, [
    bioGate,
    gate?.biometricStatus,
    navigation,
    refetchAll,
    refreshBiometricStatus,
    securityLocked,
    servicesUnlocked,
    verifiedRetailer,
  ]);

  const openService = useCallback(
    (item: ServiceItem) => {
      if (item.isEnabled === false || item.locked === true) {
        showToast('Coming Soon', 'info');
        return;
      }

      if (
        item.securityLocked ||
        (isBioLockedService(item.id) && !ensureBioUnlocked())
      ) {
        showToast(LOCKED_BIO_MESSAGE, 'info');
        return;
      }

      const handled = navigateToService(navigation, item);
      if (!handled) {
        showToast('Coming Soon', 'info');
      }
    },
    [ensureBioUnlocked, navigation],
  );

  const handleQuickActionPress = useCallback(
    (item: QuickActionItem) => {
      if (item.id === 'add-money' || item.id === 'fund-request') {
        navigation.navigate('FundRequest');
        return;
      }
      if (item.id === 'commission-wallet') {
        navigation.navigate('CommissionWallet');
        return;
      }
      if (item.id === 'transfer') {
        if (!ensureBioUnlocked()) {
          return;
        }
        navigation.navigate('Dmt');
        return;
      }
      if (item.id === 'passbook') {
        navigation.navigate('History');
        return;
      }
      onQuickActionPress(item);
    },
    [ensureBioUnlocked, navigation, onQuickActionPress],
  );

  const handleServicePress = useCallback(
    (item: ServiceItem) => openService(item),
    [openService],
  );

  const onRefreshAll = useCallback(async () => {
    await Promise.all([
      refreshBalances(),
      refreshBiometricStatus(),
      refreshServiceMaster(),
      refetchAll(),
    ]);
  }, [
    refetchAll,
    refreshBalances,
    refreshBiometricStatus,
    refreshServiceMaster,
  ]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.homeBackground} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 8 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={loadingBalances || bioLoading}
            onRefresh={onRefreshAll}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }>
        <LiveTickerBanner />

        <WalletCard
          balances={balances}
          loading={loadingBalances}
          onMainWalletPress={() => navigation.navigate('History')}
          onPaytrueWalletPress={() => navigation.navigate('CommissionWallet')}
          onAepsWalletPress={() =>
            navigation.navigate('Aeps', { provider: 'nsdl' })
          }
        />

        <VerifiedBadge visible={verifiedRetailer} />

        <Animated.View entering={FadeInUp.delay(80).duration(400)}>
          <QuickActionRow
            actions={quickActions}
            onPress={handleQuickActionPress}
          />
        </Animated.View>

        {securityLocked ? (
          <Animated.View entering={FadeInUp.delay(120).duration(400)}>
            <LockedServiceCard
              onPressLocked={() => navigation.navigate('BiometricStatus')}
            />
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInUp.delay(140).duration(400)}>
          <KycCard
            gate={bioGate}
            statusLabel={bioStatusLabel}
            message={bioMessage}
            loading={bioLoading}
            onRefresh={() => {
              void refreshBiometricStatus();
              void refetchAll();
            }}
            onCompleteBiometric={onCompleteBiometric}
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(200).duration(400)}>
          <ServiceGrid
            services={dashboardServices}
            onServicePress={handleServicePress}
            onViewAllPress={() => navigation.navigate('Services')}
          />
        </Animated.View>

        <Animated.View entering={FadeInUp.delay(260).duration(400)}>
          <BannerCard />
        </Animated.View>
      </ScrollView>
    </View>
  );
};

export const HomeScreen = memo(HomeScreenComponent);
