import React, { memo, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import { useDmt3Home } from '@/modules/dmt3/hooks/useDmt3Home';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { isDmt3AdminRole } from '@/modules/dmt3/types';
import { useAppSelector } from '@/redux/hooks';
import { formatINR } from '@/utils/currency';
import { getRole } from '@/utils/profile';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'Dmt3Home'>;

const BASE_ACTIONS = [
  {
    id: 'new',
    label: 'New Customer',
    icon: 'account-plus',
    color: Colors.dmtPrimary,
    bg: Colors.softBlue,
  },
  {
    id: 'beneficiaries',
    label: 'Beneficiary List',
    icon: 'account-group',
    color: '#0EA5E9',
    bg: '#E0F2FE',
  },
  {
    id: 'recent',
    label: 'Recent Transfers',
    icon: 'history',
    color: '#8B5CF6',
    bg: '#EDE9FE',
  },
  {
    id: 'history',
    label: 'Transaction History',
    icon: 'file-document-outline',
    color: '#F59E0B',
    bg: '#FEF3C7',
  },
] as const;

const ADMIN_ACTION = {
  id: 'admin-ledger',
  label: 'Admin Ledger',
  icon: 'shield-account',
  color: '#DC2626',
  bg: '#FEE2E2',
} as const;

const DmtHomeScreenComponent = ({ navigation }: Props) => {
  const { walletBalance, loading, reload } = useDmt3Home();
  const remitter = useDmt3Store(state => state.remitter);
  const user = useAppSelector(state => state.auth.user);
  const isAdmin = isDmt3AdminRole(getRole(user));

  const actions = useMemo(
    () => (isAdmin ? [...BASE_ACTIONS, ADMIN_ACTION] : [...BASE_ACTIONS]),
    [isAdmin],
  );

  const goBack = useCallback(() => {
    navigation.getParent()?.goBack();
  }, [navigation]);

  return (
    <DmtScreen
      title="DMT3"
      subtitle="Domestic Money Transfer 3"
      onBack={goBack}>
      {loading ? (
        <SkeletonLoader />
      ) : (
        <>
          <Animated.View entering={FadeInDown.duration(400)}>
            <LinearGradient
              colors={[Colors.dmtPrimary, Colors.dmtPrimaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.walletCard}>
              <Text style={styles.walletLabel}>Main Wallet Balance</Text>
              <Text style={styles.walletAmount}>{formatINR(walletBalance)}</Text>
              <Pressable onPress={reload} style={styles.refreshChip}>
                <MaterialCommunityIcons
                  name="refresh"
                  size={14}
                  color={Colors.white}
                />
                <Text style={styles.refreshText}>Refresh</Text>
              </Pressable>
            </LinearGradient>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(80).duration(400)}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
            <View style={styles.actionsGrid}>
              {actions.map(action => (
                <Pressable
                  key={action.id}
                  style={styles.actionCard}
                  onPress={() => {
                    if (action.id === 'admin-ledger') {
                      navigation.navigate('Dmt3AdminLedger');
                      return;
                    }
                    if (action.id === 'recent') {
                      navigation.navigate('Dmt3Ledger', { period: 'today' });
                      return;
                    }
                    if (action.id === 'history') {
                      navigation.navigate('Dmt3Ledger', { period: 'all' });
                      return;
                    }
                    if (action.id === 'beneficiaries') {
                      if (remitter?.mobile) {
                        navigation.navigate('BeneficiaryList');
                        return;
                      }
                      navigation.navigate('RmtSearch');
                      return;
                    }
                    navigation.navigate('RmtSearch');
                  }}>
                  <View
                    style={[styles.actionIcon, { backgroundColor: action.bg }]}>
                    <MaterialCommunityIcons
                      name={action.icon}
                      size={22}
                      color={action.color}
                    />
                  </View>
                  <Text style={styles.actionLabel}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>
        </>
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  walletCard: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  walletLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  walletAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 30,
    color: Colors.white,
    marginTop: Spacing.xs,
  },
  refreshChip: {
    marginTop: Spacing.md,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  refreshText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: Spacing.xl,
  },
  actionCard: {
    width: '48%',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  actionLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const DmtHomeScreen = memo(DmtHomeScreenComponent);
