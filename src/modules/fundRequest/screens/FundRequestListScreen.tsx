import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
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
import { FundRequestCard } from '@/modules/fundRequest/components/FundRequestCard';
import { FundRequestListSkeleton } from '@/modules/fundRequest/components/FundRequestListSkeleton';
import type { FundRequestStackParamList } from '@/modules/fundRequest/navigation/types';
import { FUND_REQUEST_TABS } from '@/modules/fundRequest/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  fetchFundRequests,
  setSearch,
  setSort,
  setStatusFilter,
} from '@/redux/slices/fundRequestSlice';

type Props = NativeStackScreenProps<FundRequestStackParamList, 'FundRequestList'>;

const FundRequestListScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const {
    items,
    statusFilter,
    sort,
    search,
    listLoading,
    listRefreshing,
    listLoadingMore,
    listError,
    hasMore,
  } = useAppSelector(state => state.fundRequest);

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    dispatch(fetchFundRequests({ refresh: true }));
  }, [dispatch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchDraft.trim() === search.trim()) {
        return;
      }
      dispatch(setSearch(searchDraft.trim()));
      dispatch(fetchFundRequests({ refresh: true }));
    }, 400);
    return () => clearTimeout(timer);
  }, [dispatch, search, searchDraft]);

  const onRefresh = useCallback(() => {
    dispatch(fetchFundRequests({ refresh: true }));
  }, [dispatch]);

  const onRetry = useCallback(() => {
    dispatch(fetchFundRequests({ refresh: true }));
  }, [dispatch]);

  const onEndReached = useCallback(() => {
    if (!hasMore || listLoadingMore || listLoading || listRefreshing) {
      return;
    }
    dispatch(fetchFundRequests({ loadMore: true }));
  }, [dispatch, hasMore, listLoading, listLoadingMore, listRefreshing]);

  const onTabPress = useCallback(
    (key: string) => {
      if (key === statusFilter) {
        return;
      }
      dispatch(setStatusFilter(key));
      dispatch(fetchFundRequests({ refresh: true }));
    },
    [dispatch, statusFilter],
  );

  const toggleSort = useCallback(() => {
    dispatch(setSort(sort === 'newest' ? 'oldest' : 'newest'));
    dispatch(fetchFundRequests({ refresh: true }));
  }, [dispatch, sort]);

  const headerRight = useMemo(
    () => (
      <Pressable
        onPress={() => navigation.navigate('CreateFundRequest')}
        style={styles.newBtn}
        hitSlop={8}>
        <MaterialCommunityIcons name="plus" size={18} color={Colors.white} />
        <Text style={styles.newBtnText}>New</Text>
      </Pressable>
    ),
    [navigation],
  );

  return (
    <DmtScreen
      title="Fund Request"
      subtitle="Wallet top-up requests"
      onBack={() => navigation.getParent()?.goBack()}
      rightAction={headerRight}
      scrollable={false}
      contentStyle={styles.content}>
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons
            name="magnify"
            size={20}
            color={Colors.tabInactive}
          />
          <TextInput
            value={searchDraft}
            onChangeText={setSearchDraft}
            placeholder="Search reference / UTR"
            placeholderTextColor={Colors.tabInactive}
            style={styles.searchInput}
            autoCapitalize="characters"
            returnKeyType="search"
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
        <Pressable onPress={toggleSort} style={styles.sortBtn}>
          <MaterialCommunityIcons
            name={sort === 'newest' ? 'sort-calendar-descending' : 'sort-calendar-ascending'}
            size={20}
            color={Colors.primary}
          />
        </Pressable>
      </View>

      <View style={styles.tabs}>
        {FUND_REQUEST_TABS.map(tab => {
          const active = statusFilter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onTabPress(tab.key)}
              style={[styles.tab, active && styles.tabActive]}>
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {listLoading && !listRefreshing && items.length === 0 ? (
        <FundRequestListSkeleton />
      ) : listError && items.length === 0 ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="wifi-off"
            title="Unable to load requests"
            subtitle={listError}
          />
          <Button title="Retry" onPress={onRetry} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <FundRequestCard
              item={item}
              onPress={() =>
                navigation.navigate('FundRequestDetail', { requestId: item.id })
              }
            />
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={listRefreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.35}
          ListEmptyComponent={
            <EmptyState
              icon="wallet-outline"
              title="No fund requests"
              subtitle="Tap + New to create your first request"
            />
          }
          ListFooterComponent={
            listLoadingMore ? (
              <ActivityIndicator
                color={Colors.primary}
                style={styles.footerLoader}
              />
            ) : items.length > 0 ? (
              <Text style={styles.footerText}>
                {hasMore ? 'Scroll for more' : 'End of list'}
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
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  newBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  searchBox: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: 0,
  },
  sortBtn: {
    width: 46,
    height: 46,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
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
  listContent: {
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

export const FundRequestListScreen = memo(FundRequestListScreenComponent);
