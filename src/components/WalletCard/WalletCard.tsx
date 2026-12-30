import React, { memo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { WalletBalances } from '@/types/home';
import { formatINR } from '@/utils/currency';

interface WalletCardProps {
  balances: WalletBalances;
  loading?: boolean;
  onMainWalletPress?: () => void;
  onPaytrueWalletPress?: () => void;
  onAepsWalletPress?: () => void;
}

const MASKED = '₹••••••';

const WalletCardComponent = ({
  balances,
  loading,
  onMainWalletPress,
  onPaytrueWalletPress,
  onAepsWalletPress,
}: WalletCardProps) => {
  const [hidden, setHidden] = useState(false);

  return (
    <Animated.View entering={FadeInDown.duration(420)} style={styles.wrapper}>
      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : (
        <>
        <View style={styles.row}>
          <Pressable
            style={[styles.card, styles.walletCard]}
            onPress={onMainWalletPress}>
            <View style={styles.cardTop}>
              <View style={styles.walletIcon}>
                <MaterialCommunityIcons
                  name="wallet-outline"
                  size={18}
                  color="#60A5FA"
                />
              </View>
              <Pressable
                hitSlop={10}
                onPress={() => setHidden(value => !value)}
                accessibilityLabel={hidden ? 'Show balance' : 'Hide balance'}>
                <MaterialCommunityIcons
                  name={hidden ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#94A3B8"
                />
              </Pressable>
            </View>
            <Text style={styles.walletLabel}>WALLET</Text>
            <Text style={styles.walletAmount} numberOfLines={1}>
              {hidden ? MASKED : formatINR(balances.mainWallet)}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.card, styles.commissionCard]}
            onPress={onPaytrueWalletPress}>
            <View style={styles.cardTop}>
              <View style={styles.commissionIcon}>
                <Text style={styles.rupee}>₹</Text>
              </View>
            </View>
            <Text style={styles.commissionLabel}>COMMISSION</Text>
            <Text style={styles.commissionAmount} numberOfLines={1}>
              {hidden ? MASKED : formatINR(balances.paytrueWallet)}
            </Text>
          </Pressable>
        </View>
        <Pressable
          style={styles.aepsCard}
          onPress={onAepsWalletPress}
          accessibilityLabel="AEPS wallet">
          <View style={styles.aepsLeft}>
            <View style={styles.aepsIcon}>
              <MaterialCommunityIcons
                name="fingerprint"
                size={18}
                color="#1D4ED8"
              />
            </View>
            <View>
              <Text style={styles.aepsLabel}>AEPS WALLET</Text>
              <Text style={styles.aepsHint}>Tap to transfer to Main</Text>
            </View>
          </View>
          <Text style={styles.aepsAmount} numberOfLines={1}>
            {hidden ? MASKED : formatINR(balances.aepsWallet ?? 0)}
          </Text>
        </Pressable>
        </>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  loadingRow: {
    minHeight: 96,
    borderRadius: Radius.card,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.soft,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    minHeight: 96,
    ...Shadow.soft,
  },
  walletCard: {
    backgroundColor: '#0F172A',
  },
  commissionCard: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#99F6E4',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  walletIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commissionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rupee: {
    color: Colors.white,
    fontFamily: FontFamily.bold,
    fontSize: FontSize.base,
  },
  walletLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: '#94A3B8',
    marginBottom: 4,
  },
  commissionLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: '#0F766E',
    marginBottom: 4,
  },
  walletAmount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  commissionAmount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: '#0F766E',
  },
  aepsCard: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    ...Shadow.soft,
  },
  aepsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
    paddingRight: Spacing.md,
  },
  aepsIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  aepsLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    color: '#1E40AF',
  },
  aepsHint: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: '#3B82F6',
  },
  aepsAmount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: '#1E3A8A',
  },
});

export const WalletCard = memo(WalletCardComponent);
