import React, { memo, useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button } from '@/components/common/Button';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtTransactionCard } from '@/modules/dmt/components/history/DmtTransactionCard';
import { HistoryFilters } from '@/modules/dmt/components/history/HistoryFilters';
import { HistorySearchBar } from '@/modules/dmt/components/history/HistorySearchBar';
import { HistorySkeletonLoader } from '@/modules/dmt/components/history/HistorySkeletonLoader';
import type { DmtTransactionItem } from '@/modules/dmt/types';
import { useDmt2Transactions } from '@/modules/dmt2/hooks/useDmt2Transactions';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import type { Dmt2TransactionItem } from '@/modules/dmt2/types';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'Dmt2Ledger'>;

const HISTORY_COLORS = {
  background: '#F8FAFC',
  secondary: '#6B7280',
  primary: '#F75F0C',
} as const;

const asDmtItem = (item: Dmt2TransactionItem): DmtTransactionItem =>
  item as unknown as DmtTransactionItem;

const DmtLedgerScreenComponent = ({ navigation }: Props) => {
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
  } = useDmt2Transactions();

  const onPressItem = useCallback(
    (item: Dmt2TransactionItem) => {
      navigation.navigate('Dmt2LedgerDetail', { transaction: item });
    },
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Dmt2TransactionItem }) => (
      <DmtTransactionCard
        item={asDmtItem(item)}
        onPress={() => onPressItem(item)}
      />
    ),
    [onPressItem],
  );

  const keyExtractor = useCallback(
    (item: Dmt2TransactionItem) => item.id || item.reference,
    [],
  );

  const listHeader = (
    <View style={styles.headerBlock}>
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
        title="No Transactions Found"
        subtitle={
          search || statusFilter !== 'ALL'
            ? 'Try changing search or filters'
            : 'DMT2 transfers will appear here after activity'
        }
      />
    );

  return (
    <DmtScreen
      title="Transaction History"
      subtitle="DMT2 money transfer ledger"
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
              onRefresh={refresh}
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
});

export const DmtLedgerScreen = memo(DmtLedgerScreenComponent);
