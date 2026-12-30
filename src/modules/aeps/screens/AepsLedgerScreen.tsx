import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  FilterBottomSheet,
  LedgerCard,
  LedgerEmptyState,
  LedgerSkeleton,
  SummaryCard,
} from '@/modules/aeps/components/ledger';
import { useAepsLedger } from '@/modules/aeps/hooks/useAepsLedger';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import type {
  AepsLedgerFilters,
  AepsLedgerItem,
} from '@/modules/aeps/types/ledger.types';
import { DEFAULT_AEPS_LEDGER_FILTERS } from '@/modules/aeps/types/ledger.types';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'AepsLedger'>;

const AepsLedgerScreenComponent = ({ navigation }: Props) => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState<AepsLedgerFilters>(
    DEFAULT_AEPS_LEDGER_FILTERS,
  );

  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const activeFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [debouncedSearch, filters],
  );

  const {
    items,
    summary,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useAepsLedger({ filters: activeFilters });

  const onPressItem = useCallback(
    (item: AepsLedgerItem) => {
      navigation.navigate('AepsLedgerDetail', {
        referenceId: item.referenceId || item.id,
      });
    },
    [navigation],
  );

  const listHeader = (
    <View>
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.tabInactive}
        />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search reference or customer name"
          placeholderTextColor={Colors.tabInactive}
          style={styles.searchInput}
        />
        {search ? (
          <Pressable onPress={() => setSearch('')}>
            <MaterialCommunityIcons
              name="close-circle"
              size={18}
              color={Colors.tabInactive}
            />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.summaryRow}>
        <SummaryCard
          index={0}
          title="Today's Transactions"
          value={summary.todayCount}
          icon="calendar-today"
        />
        <SummaryCard
          index={1}
          title="Today's Amount"
          value={summary.todayAmount}
          format="currency"
          icon="cash-multiple"
        />
        <SummaryCard
          index={2}
          title="Successful"
          value={summary.successCount}
          icon="check-decagram"
        />
        <SummaryCard
          index={3}
          title="Pending"
          value={summary.pendingCount}
          icon="timer-sand"
        />
      </ScrollView>
    </View>
  );

  return (
    <DmtScreen
      title="AEPS Ledger"
      subtitle="View all AEPS transaction history"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}
      rightAction={
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => void refetch()}
            hitSlop={10}
            style={styles.iconBtn}>
            <MaterialCommunityIcons
              name="refresh"
              size={22}
              color={Colors.heading}
            />
          </Pressable>
          <Pressable
            onPress={() => setFilterOpen(true)}
            hitSlop={10}
            style={styles.iconBtn}>
            <MaterialCommunityIcons
              name="filter-variant"
              size={22}
              color={Colors.primary}
            />
          </Pressable>
        </View>
      }>
      {isLoading && !items.length ? (
        <LedgerSkeleton />
      ) : isError && !items.length ? (
        <View style={styles.errorBox}>
          <View style={styles.errorCard}>
            <MaterialCommunityIcons
              name="cloud-off-outline"
              size={36}
              color={Colors.danger}
            />
            <Text style={styles.errorTitle}>Unable to load ledger</Text>
            <Text style={styles.errorSub}>
              {error instanceof Error ? error.message : 'Please try again'}
            </Text>
            <GradientButton title="Retry" onPress={() => void refetch()} />
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading && !isFetchingNextPage}
              onRefresh={() => void refetch()}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const nearEnd =
              layoutMeasurement.height + contentOffset.y >= contentSize.height - 180;
            if (nearEnd && hasNextPage && !isFetchingNextPage) {
              void fetchNextPage();
            }
          }}
          scrollEventThrottle={16}>
          {listHeader}
          {items.length === 0 ? (
            <LedgerEmptyState onRefresh={() => void refetch()} />
          ) : (
            items.map((item, index) => (
              <LedgerCard
                key={item.id || item.referenceId}
                item={item}
                index={index}
                onPress={() => onPressItem(item)}
              />
            ))
          )}
          {isFetchingNextPage ? (
            <ActivityIndicator color={Colors.primary} style={styles.footer} />
          ) : null}
        </ScrollView>
      )}

      <FilterBottomSheet
        visible={filterOpen}
        value={filters}
        onClose={() => setFilterOpen(false)}
        onApply={setFilters}
      />
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 0,
    backgroundColor: '#F8F9FB',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: Spacing.sm,
  },
  summaryRow: {
    paddingBottom: Spacing.md,
  },
  list: {
    paddingBottom: Spacing['5xl'],
  },
  errorBox: {
    flex: 1,
    justifyContent: 'center',
  },
  errorCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  errorTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  errorSub: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  footer: { marginVertical: Spacing.lg },
});

export const AepsLedgerScreen = memo(AepsLedgerScreenComponent);
