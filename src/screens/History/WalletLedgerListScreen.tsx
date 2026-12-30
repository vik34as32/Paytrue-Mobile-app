import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { WalletLedgerCard } from '@/modules/walletLedger/components/WalletLedgerCard';
import type { WalletLedgerTypeFilter } from '@/modules/walletLedger/types';
import type { HistoryStackParamList } from '@/navigation/history.types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchWalletLedger,
  setExcludeCommission,
  setExcludePending,
  setLedgerSearch,
  setLedgerTypeFilter,
  setSelectedLedger,
} from '@/redux/slices/walletLedgerSlice';

type Props = NativeStackScreenProps<HistoryStackParamList, 'HistoryList'>;

const TYPE_TABS: Array<{ key: WalletLedgerTypeFilter; label: string }> = [
  { key: 'ALL', label: 'All' },
  { key: 'DEBIT', label: 'Debit' },
  { key: 'CREDIT', label: 'Credit' },
  { key: 'COMMISSION', label: 'Commission' },
  { key: 'TOPUP', label: 'Topup' },
];

const WalletLedgerListScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const {
    items,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    total,
    error,
    typeFilter,
    excludePending,
    excludeCommission,
    search,
  } = useAppSelector(state => state.walletLedger);

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    dispatch(fetchWalletLedger({ refresh: true }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft.trim() === search.trim()) {
        return;
      }
      dispatch(setLedgerSearch(searchDraft.trim()));
      dispatch(fetchWalletLedger({ refresh: true }));
    }, 400);
    return () => clearTimeout(timer);
  }, [dispatch, search, searchDraft]);

  const onRefresh = useCallback(() => {
    dispatch(fetchWalletLedger({ refresh: true }));
  }, [dispatch]);

  const onEndReached = useCallback(() => {
    if (!hasMore || loading || loadingMore || refreshing) {
      return;
    }
    dispatch(fetchWalletLedger({ loadMore: true }));
  }, [dispatch, hasMore, loading, loadingMore, refreshing]);

  return (
    <DmtScreen
      title="Wallet Ledger"
      subtitle={total > 0 ? `${total} entries` : 'Full retailer passbook'}
      scrollable={false}
      contentStyle={styles.content}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.tabInactive}
        />
        <TextInput
          value={searchDraft}
          onChangeText={setSearchDraft}
          placeholder="Search ledger / reference / txn"
          placeholderTextColor={Colors.tabInactive}
          style={styles.searchInput}
          autoCapitalize="characters"
        />
        {searchDraft ? (
          <Pressable onPress={() => setSearchDraft('')} hitSlop={8}>
            <MaterialCommunityIcons
              name="close-circle"
              size={18}
              color={Colors.tabInactive}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.tabs}>
        {TYPE_TABS.map(tab => {
          const active = typeFilter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => {
                if (tab.key === typeFilter) {
                  return;
                }
                dispatch(setLedgerTypeFilter(tab.key));
                dispatch(fetchWalletLedger({ refresh: true }));
              }}
              style={[styles.tab, active && styles.tabActive]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.filterRow}>
        <Pressable
          onPress={() => {
            dispatch(setExcludePending(!excludePending));
            dispatch(fetchWalletLedger({ refresh: true }));
          }}
          style={[styles.filterChip, !excludePending && styles.filterOn]}>
          <Text
            style={[
              styles.filterText,
              !excludePending && styles.filterTextOn,
            ]}>
            {excludePending ? 'Hide Pending' : 'Show Pending'}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            dispatch(setExcludeCommission(!excludeCommission));
            dispatch(fetchWalletLedger({ refresh: true }));
          }}
          style={[styles.filterChip, !excludeCommission && styles.filterOn]}>
          <Text
            style={[
              styles.filterText,
              !excludeCommission && styles.filterTextOn,
            ]}>
            {excludeCommission ? 'Hide Commission' : 'Show Commission'}
          </Text>
        </Pressable>
      </View>

      {loading && !refreshing && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading wallet ledger...</Text>
        </View>
      ) : error && items.length === 0 ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="book-alert-outline"
            title="Unable to load ledger"
            subtitle={error}
          />
          <Button title="Retry" onPress={onRefresh} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <WalletLedgerCard
              item={item}
              onPress={() => {
                dispatch(setSelectedLedger(item));
                navigation.navigate('LedgerDetail', { ledgerId: item.id });
              }}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.35}
          ListEmptyComponent={
            <EmptyState
              icon="book-open-page-variant"
              title="No ledger entries"
              subtitle="Wallet transactions will appear here"
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                color={Colors.primary}
                style={styles.footerLoader}
              />
            ) : items.length > 0 ? (
              <Text style={styles.footerText}>
                {hasMore
                  ? `Showing ${items.length} of ${total}`
                  : `End of ledger · ${total} entries`}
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
  },
  searchBox: {
    minHeight: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: 0,
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {
    backgroundColor: Colors.helpBg,
    borderColor: Colors.primary,
  },
  tabText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  tabTextActive: {
    color: Colors.primary,
    fontFamily: FontFamily.semiBold,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  filterOn: {
    borderColor: Colors.success,
    backgroundColor: '#ECFDF5',
  },
  filterText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  filterTextOn: {
    color: Colors.successDark,
    fontFamily: FontFamily.semiBold,
  },
  list: {
    paddingBottom: Spacing['5xl'],
    flexGrow: 1,
  },
  center: {
    alignItems: 'center',
    paddingTop: Spacing['5xl'],
    gap: Spacing.md,
  },
  loadingText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  footerLoader: {
    marginVertical: Spacing.lg,
  },
  footerText: {
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
    marginVertical: Spacing.lg,
  },
  errorWrap: {
    paddingTop: Spacing.xl,
    gap: Spacing.lg,
  },
});

export const WalletLedgerListScreen = memo(WalletLedgerListScreenComponent);
