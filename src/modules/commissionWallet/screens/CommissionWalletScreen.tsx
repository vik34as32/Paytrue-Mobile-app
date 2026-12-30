import React, { memo } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  ActionTile,
  CommissionWalletCard,
} from '@/modules/commissionWallet/components/BalanceCards';
import { CommissionWalletSkeleton } from '@/modules/commissionWallet/components/CommissionSkeleton';
import {
  TransferBottomSheet,
  TransferSuccessCard,
} from '@/modules/commissionWallet/components/TransferBottomSheet';
import { useCommissionWallet } from '@/modules/commissionWallet/hooks/useCommissionWallet';
import type { CommissionWalletStackParamList } from '@/modules/commissionWallet/navigation/types';
import { formatINR } from '@/modules/commissionWallet/utils/format';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';

type Props = NativeStackScreenProps<
  CommissionWalletStackParamList,
  'CommissionWallet'
>;

const CommissionWalletScreenComponent = ({ navigation }: Props) => {
  const {
    balance,
    loading,
    refreshing,
    error,
    transferring,
    lastTransfer,
    availableBalance,
    sheetOpen,
    openTransferSheet,
    closeTransferSheet,
    submitTransfer,
    dismissSuccess,
    refreshAll,
  } = useCommissionWallet();

  return (
    <DmtScreen
      title="Commission Wallet"
      subtitle="Earnings & transfers"
      onBack={() => navigation.getParent()?.goBack()}
      scrollable={false}
      contentStyle={styles.content}
      rightAction={
        <Pressable onPress={refreshAll} hitSlop={8} style={styles.refreshBtn}>
          <MaterialCommunityIcons
            name="refresh"
            size={20}
            color={Colors.primary}
          />
        </Pressable>
      }>
      {loading && !balance ? (
        <CommissionWalletSkeleton />
      ) : error && !balance?.id ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="wallet-outline"
            title="Unable to load wallet"
            subtitle={error}
          />
          <Button title="Retry" onPress={refreshAll} showArrow={false} />
        </View>
      ) : balance ? (
        <View style={styles.body}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refreshAll}
                tintColor={Colors.primary}
                colors={[Colors.primary]}
              />
            }>
            <Animated.View entering={FadeInUp.duration(350)}>
              <CommissionWalletCard balance={balance} />

              {typeof balance.mainWallet === 'number' ? (
                <View style={styles.mainHint}>
                  <MaterialCommunityIcons
                    name="wallet-outline"
                    size={18}
                    color={Colors.primary}
                  />
                  <Text style={styles.mainHintText}>
                    Main Wallet: {formatINR(balance.mainWallet)}
                  </Text>
                </View>
              ) : null}

              {error ? <Text style={styles.warn}>{error}</Text> : null}

              <ActionTile
                title="Transfer To Main Wallet"
                subtitle="Move commission instantly"
                icon="swap-horizontal"
                primary
                onPress={openTransferSheet}
              />

              <Text style={styles.sectionTitle}>Activity</Text>
              <ActionTile
                title="Commission Ledger"
                subtitle="Credits, debits & balances"
                icon="history"
                onPress={() => navigation.navigate('CommissionHistory')}
              />
              <ActionTile
                title="Transfer History"
                subtitle="Commission → main wallet moves"
                icon="file-document-outline"
                onPress={() =>
                  navigation.navigate('CommissionTransferHistory')
                }
              />
            </Animated.View>
          </ScrollView>

          <TransferBottomSheet
            visible={sheetOpen}
            availableBalance={availableBalance}
            transferring={transferring}
            onClose={closeTransferSheet}
            onTransfer={submitTransfer}
          />

          {lastTransfer ? (
            <TransferSuccessCard
              result={lastTransfer}
              onDismiss={dismissSuccess}
            />
          ) : null}
        </View>
      ) : (
        <EmptyState
          icon="wallet-outline"
          title="No wallet data"
          subtitle="Pull to refresh or retry"
        />
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 0,
  },
  body: {
    flex: 1,
  },
  scroll: {
    paddingBottom: Spacing['5xl'],
  },
  refreshBtn: {
    padding: 4,
  },
  mainHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  mainHintText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  errorWrap: {
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
  warn: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.warning,
    marginBottom: Spacing.md,
  },
});

export const CommissionWalletScreen = memo(CommissionWalletScreenComponent);
