import React, { memo, useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AepsBrandHeader } from '@/modules/aeps/components/AepsBrandHeader';
import {
  AepsToMainSheet,
  AepsToMainSuccess,
} from '@/modules/aeps/components/AepsToMainSheet';
import {
  AEPS_SERVICES,
  aepsServiceRequiresMpin,
} from '@/modules/aeps/constants/aepsData';
import { useAepsToMainTransfer } from '@/modules/aeps/hooks/useAepsToMainTransfer';
import { useAepsHealth } from '@/modules/aeps/hooks/useAepsQueries';
import { useAepsTripleBalances } from '@/modules/aeps/hooks/useAepsTripleBalances';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import type { AepsServiceType } from '@/modules/aeps/types';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import { useAppSelector } from '@/redux/hooks';
import { formatINR } from '@/utils/currency';
import { getDisplayName, getRetailerId } from '@/utils/profile';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsDashboard'>;

const AepsDashboardScreenComponent = ({ navigation }: Props) => {
  const profile = useAppSelector(state => state.profile.profile);
  const provider = useAepsStore(state => state.provider);
  const healthMessage = useAepsStore(state => state.healthMessage);
  const pendingLaunchService = useAepsStore(state => state.pendingLaunchService);
  const setActiveService = useAepsStore(state => state.setActiveService);
  const setAuthenticated = useAepsStore(state => state.setAuthenticated);
  const setHealthMessage = useAepsStore(state => state.setHealthMessage);
  const setRetailer = useAepsStore(state => state.setRetailer);
  const setPendingLaunchService = useAepsStore(
    state => state.setPendingLaunchService,
  );
  const setMerchantReferenceKey = useAepsStore(
    state => state.setMerchantReferenceKey,
  );
  const resetAuth = useAepsStore(state => state.resetAuth);

  const {
    aepsBalance: aepsWalletBalance,
    mainBalance,
    loading: balanceLoading,
    isInitialLoading: balanceInitialLoading,
  } = useAepsTripleBalances(true);
  const healthQuery = useAepsHealth(true);
  const transfer = useAepsToMainTransfer();

  useEffect(() => {
    setRetailer({
      name: getDisplayName(profile),
      retailerId: getRetailerId(profile),
      lastLogin: new Date().toLocaleString('en-IN'),
    });
  }, [profile, setRetailer]);

  useEffect(() => {
    if (!healthQuery.data) {
      return;
    }
    setHealthMessage(healthQuery.data.message);
    setAuthenticated(healthQuery.data.isLoggedIn);
    if (healthQuery.data.referenceKey) {
      setMerchantReferenceKey(healthQuery.data.referenceKey);
      void aepsLocalCache.setMerchantReferenceKey(healthQuery.data.referenceKey);
    }
  }, [
    healthQuery.data,
    setAuthenticated,
    setHealthMessage,
    setMerchantReferenceKey,
  ]);

  const onServicePress = useCallback(
    (serviceId: AepsServiceType) => {
      if (serviceId === 'history') {
        navigation.navigate('AepsLedger');
        return;
      }

      setActiveService(serviceId);
      if (serviceId === 'upi_atm') {
        navigation.navigate('UpiAtmMobile');
        return;
      }
      if (serviceId === 'balance_enquiry') {
        navigation.navigate('BalanceEnquiry');
        return;
      }

      if (aepsServiceRequiresMpin(serviceId)) {
        return;
      }

      navigation.navigate('SelectBank');
    },
    [navigation, setActiveService],
  );

  useEffect(() => {
    if (!pendingLaunchService) {
      return;
    }
    const service = pendingLaunchService;
    setPendingLaunchService(null);
    onServicePress(service);
  }, [onServicePress, pendingLaunchService, setPendingLaunchService]);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.aepsNavy} />
      <LinearGradient
        colors={[Colors.aepsNavy, Colors.darkBlue]}
        style={styles.topBlock}>
        <AepsBrandHeader
          badge={provider === 'icici' ? 'AEPS ICICI' : 'AEPS NSDL'}
          onBack={() => {
            resetAuth();
            navigation.getParent()?.goBack();
          }}
        />
        <Animated.View entering={FadeInUp.duration(400)} style={styles.walletWrap}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.walletCard}>
            <View style={styles.walletTop}>
              <View style={styles.walletCopy}>
                <Text style={styles.walletLabel}>AEPS Wallet Balance</Text>
                {balanceInitialLoading ? (
                  <ActivityIndicator
                    color={Colors.white}
                    style={styles.balanceLoader}
                  />
                ) : (
                  <Text style={styles.walletAmount}>
                    {formatINR(aepsWalletBalance)}
                  </Text>
                )}
                <Text style={styles.available}>
                  {balanceLoading && !balanceInitialLoading
                    ? 'Updating balance…'
                    : `Main wallet ${formatINR(mainBalance)}`}
                </Text>
                <Text style={styles.healthHint}>
                  {healthMessage || 'Daily login active'}
                </Text>
              </View>
              <View style={styles.walletIcon}>
                <MaterialCommunityIcons
                  name="wallet"
                  size={26}
                  color={Colors.white}
                />
              </View>
            </View>
            <Pressable
              onPress={transfer.openSheet}
              disabled={aepsWalletBalance <= 0}
              style={({ pressed }) => [
                styles.transferCta,
                (aepsWalletBalance <= 0 || pressed) && styles.transferCtaDisabled,
              ]}>
              <MaterialCommunityIcons
                name="bank-transfer"
                size={18}
                color={Colors.white}
              />
              <Text style={styles.transferCtaText}>Transfer to Main Wallet</Text>
            </Pressable>
          </LinearGradient>
        </Animated.View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>AEPS Services</Text>
        <View style={styles.grid}>
          {AEPS_SERVICES.map(service => (
            <Pressable
              key={service.id}
              style={styles.serviceCard}
              onPress={() => onServicePress(service.id)}>
              {service.isNew ? (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>NEW</Text>
                </View>
              ) : null}
              <View
                style={[
                  styles.serviceIcon,
                  { backgroundColor: service.backgroundColor },
                ]}>
                <MaterialCommunityIcons
                  name={service.icon as 'qrcode-scan'}
                  size={24}
                  color={service.color}
                />
              </View>
              <Text style={styles.serviceTitle}>{service.title}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      <AepsToMainSheet
        visible={transfer.sheetOpen}
        aepsBalance={aepsWalletBalance}
        transferring={transfer.transferring}
        onClose={transfer.closeSheet}
        onTransfer={transfer.submit}
      />
      {transfer.lastTransfer ? (
        <AepsToMainSuccess
          result={transfer.lastTransfer}
          onDismiss={transfer.dismissSuccess}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.homeBackground,
  },
  topBlock: {
    paddingBottom: Spacing.xl,
  },
  walletWrap: {
    paddingHorizontal: Spacing.lg,
  },
  walletCard: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    ...Shadow.card,
  },
  walletTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  walletCopy: {
    flex: 1,
    paddingRight: Spacing.md,
  },
  walletLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  walletAmount: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.bold,
    fontSize: 30,
    color: Colors.white,
  },
  balanceLoader: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    alignSelf: 'flex-start',
  },
  available: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
  },
  healthHint: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  transferCta: {
    marginTop: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 44,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  transferCtaDisabled: {
    opacity: 0.5,
  },
  transferCtaText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  walletIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing['5xl'],
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  serviceCard: {
    width: '31.5%',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
    overflow: 'visible',
  },
  newBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.badge,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    zIndex: 2,
  },
  newBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 8,
    color: Colors.white,
    letterSpacing: 0.4,
  },
  serviceIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  serviceTitle: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: Colors.heading,
    textAlign: 'center',
    lineHeight: 14,
  },
});

export const AepsDashboardScreen = memo(AepsDashboardScreenComponent);
