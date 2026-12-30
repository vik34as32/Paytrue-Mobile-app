import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { showToast } from '@/components/common/AppToast';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtTransactionCard } from '@/modules/dmt3/components/history/DmtTransactionCard';
import { HistoryFilters } from '@/modules/dmt/components/history/HistoryFilters';
import { HistorySearchBar } from '@/modules/dmt/components/history/HistorySearchBar';
import { HistorySkeletonLoader } from '@/modules/dmt/components/history/HistorySkeletonLoader';
import { useDmt3AdminTransactions } from '@/modules/dmt3/hooks/useDmt3AdminTransactions';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { isDmt3AdminRole, type Dmt3TransactionItem } from '@/modules/dmt3/types';
import { useAppSelector } from '@/redux/hooks';
import { formatINR } from '@/utils/currency';
import { getRole } from '@/utils/profile';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'Dmt3AdminLedger'>;

const HISTORY_COLORS = {
  background: '#F8FAFC',
  secondary: '#6B7280',
  primary: '#F75F0C',
} as const;

const Dmt3AdminLedgerScreenComponent = ({ navigation }: Props) => {
  const user = useAppSelector(state => state.auth.user);
  const isAdmin = isDmt3AdminRole(getRole(user));

  const {
    filteredItems,
    total,
    loading,
    refreshing,
    loadingMore,
    error,
    isNetworkError,
    hasMore,
    search,
    statusFilter,
    setSearch,
    setStatusFilter,
    refresh,
    loadMore,
    retry,
  } = useDmt3AdminTransactions(isAdmin);

  const [finzengBalance, setFinzengBalance] = useState<number | null>(null);
  const [finzengLoading, setFinzengLoading] = useState(true);
  const [finzengError, setFinzengError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (!isDmt3AdminRole(getRole(user))) {
        showToast('Admin access required', 'error');
        navigation.goBack();
      }
    }, [navigation, user]),
  );

  const loadFinzeng = useCallback(async () => {
    setFinzengLoading(true);
    setFinzengError(null);
    try {
      const result = await dmt3Service.adminFinzengBalance();
      setFinzengBalance(result.balance);
    } catch (err) {
      setFinzengError(
        err instanceof Error ? err.message : 'Unable to load Finzeng balance',
      );
      setFinzengBalance(null);
    } finally {
      setFinzengLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void loadFinzeng();
    }
  }, [isAdmin, loadFinzeng]);

  const onPressItem = useCallback(
    (item: Dmt3TransactionItem) => {
      navigation.navigate('Dmt3AdminLedgerDetail', { transaction: item });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Dmt3TransactionItem }) => (
      <DmtTransactionCard item={item} onPress={onPressItem} />
    ),
    [onPressItem],
  );

  const keyExtractor = useCallback(
    (item: Dmt3TransactionItem) => item.id || item.reference,
    [],
  );

  const onRefreshAll = useCallback(async () => {
    await Promise.all([refresh(), loadFinzeng()]);
  }, [loadFinzeng, refresh]);

  if (!isAdmin) {
    return null;
  }

  const finzengCard = (
    <View style={styles.finzengWrap}>
      {finzengLoading ? (
        <View style={styles.finzengSkeleton}>
          <View style={styles.skeletonLine} />
          <View style={[styles.skeletonLine, styles.skeletonAmount]} />
        </View>
      ) : (
        <LinearGradient
          colors={[Colors.dmtPrimary, Colors.dmtPrimaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.finzengCard}>
          <Text style={styles.finzengLabel}>Finzeng Balance</Text>
          {finzengError ? (
            <Text style={styles.finzengError}>{finzengError}</Text>
          ) : (
            <Text style={styles.finzengAmount}>
              {formatINR(finzengBalance ?? 0)}
            </Text>
          )}
          <Pressable onPress={() => void loadFinzeng()} style={styles.refreshChip}>
            <MaterialCommunityIcons name="refresh" size={14} color={Colors.white} />
            <Text style={styles.refreshText}>Refresh</Text>
          </Pressable>
        </LinearGradient>
      )}
    </View>
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      {finzengCard}
      <HistorySearchBar value={search} onChangeText={setSearch} />
      <View style={styles.filtersWrap}>
        <HistoryFilters value={statusFilter} onChange={setStatusFilter} />
      </View>
      {total > 0 ? (
        <Text style={styles.countText}>
          {filteredItems.length} of {total} transfers
        </Text>
      ) : null}
    </View>
  );

  const listEmpty =
    loading && filteredItems.length === 0 ? null : (
      <EmptyState
        icon="bank-transfer"
        title="No Admin Transactions"
        subtitle={
          search || statusFilter !== 'ALL'
            ? 'Try changing search or filters'
            : 'DMT3 admin transfers will appear here'
        }
      />
    );

  return (
    <DmtScreen
      title="Admin Ledger"
      subtitle="DMT3 admin transaction history"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}>
      {loading && filteredItems.length === 0 && !error ? (
        <View style={styles.body}>
          {listHeader}
          <HistorySkeletonLoader />
        </View>
      ) : error && filteredItems.length === 0 ? (
        <View style={styles.errorWrap}>
          {listHeader}
          <EmptyState
            icon={isNetworkError ? 'wifi-off' : 'alert-circle-outline'}
            title={isNetworkError ? 'Internet Error' : 'Unable to load history'}
            subtitle={
              isNetworkError
                ? 'Check your connection and try again'
                : error
            }
          />
          <Button title="Retry" onPress={retry} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void onRefreshAll()}
              tintColor={HISTORY_COLORS.primary}
              colors={[HISTORY_COLORS.primary]}
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.35}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={9}
          removeClippedSubviews
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                color={HISTORY_COLORS.primary}
                style={styles.footerLoader}
              />
            ) : filteredItems.length > 0 ? (
              <Text style={styles.footerText}>
                {hasMore ? 'Scroll for more' : 'End of history'}
              </Text>
            ) : null
          }
        />
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 0,
    backgroundColor: HISTORY_COLORS.background,
  },
  body: {
    flex: 1,
  },
  headerBlock: {
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  filtersWrap: {
    marginTop: Spacing.xs,
  },
  countText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: HISTORY_COLORS.secondary,
  },
  list: {
    paddingBottom: Spacing['5xl'],
    flexGrow: 1,
  },
  errorWrap: {
    gap: Spacing.lg,
    flex: 1,
  },
  footerLoader: {
    marginVertical: Spacing.lg,
  },
  footerText: {
    textAlign: 'center',
    color: HISTORY_COLORS.secondary,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    marginVertical: Spacing.lg,
  },
  finzengWrap: {
    marginBottom: Spacing.xs,
  },
  finzengCard: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
  },
  finzengSkeleton: {
    borderRadius: Radius.card,
    padding: Spacing.xl,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  skeletonLine: {
    height: 14,
    width: '42%',
    borderRadius: 6,
    backgroundColor: '#E5E7EB',
  },
  skeletonAmount: {
    height: 28,
    width: '55%',
  },
  finzengLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  finzengAmount: {
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.white,
    marginTop: Spacing.xs,
  },
  finzengError: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    marginTop: Spacing.sm,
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
});

export const Dmt3AdminLedgerScreen = memo(Dmt3AdminLedgerScreenComponent);
