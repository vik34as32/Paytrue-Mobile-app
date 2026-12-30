import React, { memo, useCallback, useEffect, useState } from 'react';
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
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { CommissionHistoryCard } from '@/modules/commissionWallet/components/CommissionHistoryCard';
import { CommissionListSkeleton } from '@/modules/commissionWallet/components/CommissionSkeleton';
import { HistoryFilters } from '@/modules/commissionWallet/components/HistoryFilters';
import type { CommissionWalletStackParamList } from '@/modules/commissionWallet/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchHistory,
  setHistoryDateFilter,
  setHistorySearch,
} from '@/redux/slices/commissionWalletSlice';

type Props = NativeStackScreenProps<
  CommissionWalletStackParamList,
  'CommissionHistory'
>;

const CommissionHistoryScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const {
    history,
    historyLoading,
    historyRefreshing,
    historyLoadingMore,
    historyHasMore,
    historySearch,
    historyFromDate,
    historyToDate,
    historyError,
  } = useAppSelector(state => state.commissionWallet);

  const [searchDraft, setSearchDraft] = useState(historySearch);

  useEffect(() => {
    dispatch(fetchHistory({ refresh: true }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft.trim() === historySearch.trim()) {
        return;
      }
      dispatch(setHistorySearch(searchDraft.trim()));
      dispatch(fetchHistory({ refresh: true }));
    }, 400);
    return () => clearTimeout(timer);
  }, [dispatch, historySearch, searchDraft]);

  const onRefresh = useCallback(() => {
    dispatch(fetchHistory({ refresh: true }));
  }, [dispatch]);

  const onEndReached = useCallback(() => {
    if (
      !historyHasMore ||
      historyLoadingMore ||
      historyLoading ||
      historyRefreshing
    ) {
      return;
    }
    dispatch(fetchHistory({ loadMore: true }));
  }, [
    dispatch,
    historyHasMore,
    historyLoading,
    historyLoadingMore,
    historyRefreshing,
  ]);

  return (
    <DmtScreen
      title="Commission Ledger"
      subtitle="Credits, debits & settlements"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}>
      <HistoryFilters
        search={searchDraft}
        fromDate={historyFromDate}
        toDate={historyToDate}
        onSearchChange={setSearchDraft}
        onApplyDates={(fromDate, toDate) => {
          dispatch(setHistoryDateFilter({ fromDate, toDate }));
          dispatch(fetchHistory({ refresh: true }));
        }}
        onClearDates={() => {
          dispatch(setHistoryDateFilter({ fromDate: '', toDate: '' }));
          dispatch(fetchHistory({ refresh: true }));
        }}
      />

      {historyLoading && !historyRefreshing && history.length === 0 ? (
        <CommissionListSkeleton />
      ) : historyError && history.length === 0 ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="history"
            title="Unable to load history"
            subtitle={historyError}
          />
          <Button title="Retry" onPress={onRefresh} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <CommissionHistoryCard item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={historyRefreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.35}
          ListEmptyComponent={
            <EmptyState
              icon="cash-off"
              title="No commission transactions"
              subtitle="Your commission ledger will appear here"
            />
          }
          ListFooterComponent={
            historyLoadingMore ? (
              <ActivityIndicator
                color={Colors.primary}
                style={styles.footerLoader}
              />
            ) : history.length > 0 ? (
              <Text style={styles.footerText}>
                {historyHasMore ? 'Scroll for more' : 'End of list'}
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
  list: {
    paddingBottom: Spacing['5xl'],
    flexGrow: 1,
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

export const CommissionHistoryScreen = memo(CommissionHistoryScreenComponent);
