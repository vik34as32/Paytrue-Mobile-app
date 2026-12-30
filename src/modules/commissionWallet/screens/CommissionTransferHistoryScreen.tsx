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
import { CommissionListSkeleton } from '@/modules/commissionWallet/components/CommissionSkeleton';
import { HistoryFilters } from '@/modules/commissionWallet/components/HistoryFilters';
import { TransferHistoryCard } from '@/modules/commissionWallet/components/TransferHistoryCard';
import type { CommissionWalletStackParamList } from '@/modules/commissionWallet/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchTransferHistory,
  setTransferHistoryDateFilter,
  setTransferHistorySearch,
} from '@/redux/slices/commissionWalletSlice';

type Props = NativeStackScreenProps<
  CommissionWalletStackParamList,
  'CommissionTransferHistory'
>;

const CommissionTransferHistoryScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const {
    transferHistory,
    transferHistoryLoading,
    transferHistoryRefreshing,
    transferHistoryLoadingMore,
    transferHistoryHasMore,
    transferHistorySearch,
    transferHistoryFromDate,
    transferHistoryToDate,
    transferHistoryError,
  } = useAppSelector(state => state.commissionWallet);

  const [searchDraft, setSearchDraft] = useState(transferHistorySearch);

  useEffect(() => {
    dispatch(fetchTransferHistory({ refresh: true }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft.trim() === transferHistorySearch.trim()) {
        return;
      }
      dispatch(setTransferHistorySearch(searchDraft.trim()));
      dispatch(fetchTransferHistory({ refresh: true }));
    }, 400);
    return () => clearTimeout(timer);
  }, [dispatch, searchDraft, transferHistorySearch]);

  const onRefresh = useCallback(() => {
    dispatch(fetchTransferHistory({ refresh: true }));
  }, [dispatch]);

  const onEndReached = useCallback(() => {
    if (
      !transferHistoryHasMore ||
      transferHistoryLoadingMore ||
      transferHistoryLoading ||
      transferHistoryRefreshing
    ) {
      return;
    }
    dispatch(fetchTransferHistory({ loadMore: true }));
  }, [
    dispatch,
    transferHistoryHasMore,
    transferHistoryLoading,
    transferHistoryLoadingMore,
    transferHistoryRefreshing,
  ]);

  return (
    <DmtScreen
      title="Transfer Ledger"
      subtitle="Commission to main wallet"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}>
      <HistoryFilters
        search={searchDraft}
        fromDate={transferHistoryFromDate}
        toDate={transferHistoryToDate}
        onSearchChange={setSearchDraft}
        onApplyDates={(fromDate, toDate) => {
          dispatch(setTransferHistoryDateFilter({ fromDate, toDate }));
          dispatch(fetchTransferHistory({ refresh: true }));
        }}
        onClearDates={() => {
          dispatch(setTransferHistoryDateFilter({ fromDate: '', toDate: '' }));
          dispatch(fetchTransferHistory({ refresh: true }));
        }}
      />

      {transferHistoryLoading &&
      !transferHistoryRefreshing &&
      transferHistory.length === 0 ? (
        <CommissionListSkeleton />
      ) : transferHistoryError && transferHistory.length === 0 ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="file-alert-outline"
            title="Unable to load transfers"
            subtitle={transferHistoryError}
          />
          <Button title="Retry" onPress={onRefresh} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={transferHistory}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <TransferHistoryCard item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={transferHistoryRefreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.35}
          ListEmptyComponent={
            <EmptyState
              icon="bank-transfer"
              title="No transfers yet"
              subtitle="Transfers from commission to main wallet will show here"
            />
          }
          ListFooterComponent={
            transferHistoryLoadingMore ? (
              <ActivityIndicator
                color={Colors.primary}
                style={styles.footerLoader}
              />
            ) : transferHistory.length > 0 ? (
              <Text style={styles.footerText}>
                {transferHistoryHasMore ? 'Scroll for more' : 'End of list'}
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

export const CommissionTransferHistoryScreen = memo(
  CommissionTransferHistoryScreenComponent,
);
