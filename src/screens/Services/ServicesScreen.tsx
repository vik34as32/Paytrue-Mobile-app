import React, { memo, useCallback, useMemo } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ListRenderItem,
} from 'react-native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showToast } from '@/components/common/AppToast';
import { ServiceCard } from '@/components/ServiceGrid/ServiceCard';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useOnboardingGate } from '@/modules/onboarding';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { fetchBiometricStatus } from '@/redux/slices/biometricKycSlice';
import { fetchServiceMaster } from '@/redux/slices/serviceMasterSlice';
import type { ServiceItem } from '@/types/home';
import {
  buildServicesTabServices,
  isBioLockedService,
} from '@/utils/homeServices';
import { getRetailerUserId } from '@/utils/profile';
import { navigateToService } from '@/utils/serviceNavigation';

type ServicesNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Services'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const COLUMNS = 4;
const LOCKED_BIO_MESSAGE =
  'Complete MPIN and Biometric Verification to use this service.';

const ServicesScreenComponent = () => {
  const navigation = useNavigation<ServicesNavigation>();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const dispatch = useAppDispatch();
  const { gate, refetchAll } = useOnboardingGate(true);

  const profile = useAppSelector(state => state.profile.profile);
  const masterServices = useAppSelector(state => state.serviceMaster.services);
  const loading = useAppSelector(state => state.serviceMaster.loading);
  const bio = useAppSelector(state => state.biometricKyc);
  const servicesUnlocked =
    gate?.verifiedRetailer === true || bio.status?.servicesUnlocked === true;
  const securityLocked = gate?.servicesLocked !== false;

  const services = useMemo(() => {
    const base = buildServicesTabServices(masterServices);
    if (!securityLocked) {
      return base;
    }
    return base.map(item =>
      isBioLockedService(item.id) ? { ...item, securityLocked: true } : item,
    );
  }, [masterServices, securityLocked]);

  const cardWidth = useMemo(() => {
    const horizontalPadding = Spacing.lg * 2;
    const gap = Spacing.sm;
    return (screenWidth - horizontalPadding - gap * (COLUMNS - 1)) / COLUMNS;
  }, [screenWidth]);

  const refresh = useCallback(async () => {
    const retailerId = getRetailerUserId(profile);
    await Promise.all([
      dispatch(fetchServiceMaster(true)),
      retailerId
        ? dispatch(fetchBiometricStatus(retailerId))
        : Promise.resolve(),
      refetchAll(),
    ]);
  }, [dispatch, profile, refetchAll]);

  const ensureBioUnlocked = useCallback(() => {
    if (!securityLocked && servicesUnlocked) {
      return true;
    }
    if (
      gate?.biometricStatus === 'APPROVAL_PENDING' ||
      bio.status?.gate === 'approval_pending'
    ) {
      Alert.alert(
        'Approval Pending',
        'Your biometric KYC is under review. AEPS and DMT will unlock after approval.',
      );
      return false;
    }
    Alert.alert('Service Locked', LOCKED_BIO_MESSAGE, [
      {
        text: 'Complete Biometric',
        onPress: () => navigation.navigate('RegisterBiometric'),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
    return false;
  }, [
    bio.status?.gate,
    gate?.biometricStatus,
    navigation,
    securityLocked,
    servicesUnlocked,
  ]);

  const onServicePress = useCallback(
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
        Alert.alert(
          item.title || item.name,
          'App module for this service is not enabled yet.',
        );
      }
    },
    [ensureBioUnlocked, navigation],
  );

  const renderItem = useCallback<ListRenderItem<ServiceItem>>(
    ({ item }) => (
      <ServiceCard item={item} width={cardWidth} onPress={onServicePress} />
    ),
    [cardWidth, onServicePress],
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Colors.homeBackground}
      />
      <View style={styles.header}>
        <Text style={styles.title}>Services</Text>
        <Text style={styles.subtitle}>All available retailer services</Text>
      </View>

      <FlatList
        data={services}
        keyExtractor={item => item.id}
        numColumns={COLUMNS}
        renderItem={renderItem}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading || bio.loading}
            onRefresh={refresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  subtitle: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  row: {
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
});

export const ServicesScreen = memo(ServicesScreenComponent);
