import React, { memo, useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { MainTabParamList, RootStackParamList } from '@/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { logout } from '@/redux/slices/authSlice';
import {
  clearCommissionWalletState,
  fetchBalance,
} from '@/redux/slices/commissionWalletSlice';
import { clearFundRequestState } from '@/redux/slices/fundRequestSlice';
import { fetchProfile } from '@/redux/slices/profileSlice';
import { clearServiceMaster } from '@/redux/slices/serviceMasterSlice';
import { clearWalletLedgerState } from '@/redux/slices/walletLedgerSlice';
import { resolveWalletBalances } from '@/services/wallet.service';
import {
  formatWallet,
  getDisplayName,
  getEmail,
  getKycStatus,
  getLastLogin,
  getMobile,
  getProfilePhoto,
  getRetailerId,
  getRole,
} from '@/utils/profile';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const ProfileRow = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) => (
  <View style={styles.row}>
    <View style={styles.rowIcon}>
      <MaterialCommunityIcons
        name={icon as 'account'}
        size={18}
        color={Colors.primary}
      />
    </View>
    <View style={styles.rowText}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  </View>
);

const ProfileScreenComponent = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const dispatch = useAppDispatch();
  const authUser = useAppSelector(state => state.auth.user);
  const { profile, status, error } = useAppSelector(state => state.profile);
  const commissionBalance = useAppSelector(
    state => state.commissionWallet.balance,
  );
  const user = profile ?? authUser;
  const loading = status === 'loading' && !user;
  const wallets = resolveWalletBalances({
    profile: user,
    mainWallet: commissionBalance ? commissionBalance.mainWallet : null,
    commissionWallet: commissionBalance
      ? commissionBalance.commissionWallet
      : null,
  });

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchBalance());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      showToast(error, 'error');
    }
  }, [error]);

  const onRefresh = useCallback(() => {
    dispatch(fetchProfile({ force: true }));
    dispatch(fetchBalance({ refresh: true }));
  }, [dispatch]);

  const onLogout = useCallback(async () => {
    await dispatch(logout());
    dispatch(clearServiceMaster());
    dispatch(clearFundRequestState());
    dispatch(clearCommissionWalletState());
    dispatch(clearWalletLedgerState());
    showToast('Logged out successfully', 'success');
  }, [dispatch]);

  const photo = getProfilePhoto(user);
  const name = getDisplayName(user);
  const initials = name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.darkBackground} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing['5xl'] }}
        refreshControl={
          <RefreshControl
            refreshing={status === 'loading'}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }>
        <LinearGradient
          colors={[Colors.darkBackground, Colors.primaryDark]}
          style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
          {loading ? (
            <ActivityIndicator color={Colors.white} style={{ marginTop: 24 }} />
          ) : (
            <Animated.View entering={FadeInUp.duration(400)} style={styles.avatarBlock}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.avatarImage} />
              ) : (
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials || 'PT'}</Text>
                </View>
              )}
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.role}>{getRole(user)}</Text>
            </Animated.View>
          )}
        </LinearGradient>

        <View style={styles.body}>
          <View style={styles.walletRow}>
            <View style={[styles.walletCard, styles.walletMain]}>
              <Text style={styles.walletLabel}>WALLET</Text>
              <Text style={styles.walletValue}>
                {formatWallet(wallets.mainWallet)}
              </Text>
            </View>
            <View style={[styles.walletCard, styles.walletCommission]}>
              <Text style={styles.walletLabelCommission}>COMMISSION</Text>
              <Text style={styles.walletValueCommission}>
                {formatWallet(wallets.paytrueWallet)}
              </Text>
            </View>
          </View>
          <View style={[styles.walletCard, styles.walletAeps]}>
            <Text style={styles.walletLabelAeps}>AEPS WALLET</Text>
            <Text style={styles.walletValueAeps}>
              {formatWallet(wallets.aepsWallet)}
            </Text>
          </View>

          <Animated.View entering={FadeInUp.delay(80).duration(400)} style={styles.card}>
            <Text style={styles.sectionTitle}>Account Details</Text>
            <ProfileRow label="Mobile" value={getMobile(user) || '—'} icon="phone" />
            <ProfileRow label="Email" value={getEmail(user) || '—'} icon="email-outline" />
            <ProfileRow
              label="Retailer ID"
              value={getRetailerId(user)}
              icon="card-account-details-outline"
            />
            <ProfileRow
              label="KYC Status"
              value={getKycStatus(user)}
              icon="shield-check-outline"
            />
            <ProfileRow
              label="Last Login"
              value={getLastLogin(user)}
              icon="clock-outline"
            />
          </Animated.View>

          <Pressable
            style={styles.actionCard}
            onPress={() => navigation.navigate('ChangePassword')}>
            <MaterialCommunityIcons
              name="lock-reset"
              size={22}
              color={Colors.primary}
            />
            <Text style={styles.actionText}>Change Password</Text>
            <MaterialCommunityIcons
              name="chevron-right"
              size={22}
              color={Colors.tabInactive}
            />
          </Pressable>

          <Button
            title="Logout"
            onPress={onLogout}
            showArrow={false}
            style={styles.logout}
          />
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
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing['2xl'],
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
  },
  headerTitle: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  avatarBlock: {
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  avatarImage: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  avatarText: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.white,
  },
  name: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
  },
  role: {
    marginTop: 4,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  body: {
    padding: Spacing.lg,
  },
  walletRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: -Spacing.xl,
    marginBottom: Spacing.sm,
  },
  walletCard: {
    flex: 1,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    ...Shadow.soft,
  },
  walletMain: {
    backgroundColor: '#0F172A',
  },
  walletCommission: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
  },
  walletLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    letterSpacing: 0.6,
    color: '#94A3B8',
  },
  walletLabelCommission: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    letterSpacing: 0.6,
    color: '#0F766E',
  },
  walletValue: {
    marginTop: 6,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  walletValueCommission: {
    marginTop: 6,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#0F766E',
  },
  walletAeps: {
    flex: 0,
    width: '100%',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    marginBottom: Spacing.lg,
  },
  walletLabelAeps: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    letterSpacing: 0.6,
    color: '#1E40AF',
  },
  walletValueAeps: {
    marginTop: 6,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#1E3A8A',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  rowText: {
    flex: 1,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  rowValue: {
    marginTop: 2,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    ...Shadow.soft,
  },
  actionText: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  logout: {
    marginTop: Spacing.sm,
  },
});

export const ProfileScreen = memo(ProfileScreenComponent);
export default ProfileScreen;
