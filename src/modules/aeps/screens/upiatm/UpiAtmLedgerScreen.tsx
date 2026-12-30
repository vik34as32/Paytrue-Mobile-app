import React, { memo, useMemo, useState } from 'react';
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
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useUpiAtmHistory } from '@/modules/aeps/hooks/useUpiAtmHistory';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import type {
  UpiAtmDateFilter,
  UpiAtmHistoryItem,
  UpiAtmStatusFilter,
} from '@/modules/aeps/types/upiAtm.types';
import { upiAtmStatusTone } from '@/modules/aeps/utils/upiAtmStatus';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmLedger'>;

const DATE_FILTERS: { id: UpiAtmDateFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'TODAY', label: 'Today' },
  { id: 'YESTERDAY', label: 'Yesterday' },
  { id: 'LAST_7', label: '7 Days' },
  { id: 'LAST_30', label: '30 Days' },
];

const STATUS_FILTERS: { id: UpiAtmStatusFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'SUCCESS', label: 'Success' },
  { id: 'FAILED', label: 'Failed' },
];

const HistoryCard = ({
  item,
  onPress,
}: {
  item: UpiAtmHistoryItem;
  onPress: () => void;
}) => {
  const tone = upiAtmStatusTone(item.status);
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: 'rgba(247,95,12,0.08)' }}
      style={styles.card}>
      <View style={styles.cardTop}>
        <View style={[styles.badge, { backgroundColor: tone.bg, borderColor: tone.border }]}>
          <MaterialCommunityIcons name={tone.icon} size={14} color={tone.color} />
          <Text style={[styles.badgeText, { color: tone.color }]}>
            {tone.label}
          </Text>
        </View>
        <Text style={styles.amount}>{formatINR(item.amount)}</Text>
      </View>

      <Text style={styles.mobile}>+91 {item.customerMobile || '—'}</Text>
      <Text style={styles.meta} numberOfLines={1}>
        Txn · {item.txnId || '—'}
      </Text>
      <Text style={styles.meta} numberOfLines={1}>
        Ref · {item.referenceId || '—'}
      </Text>
      {item.rrn ? (
        <Text style={styles.meta} numberOfLines={1}>
          RRN · {item.rrn}
        </Text>
      ) : null}
      <Text style={styles.meta}>
        {item.date || '—'} · {item.time || '—'}
      </Text>
      {item.responseMessage ? (
        <Text style={styles.message} numberOfLines={2}>
          {item.responseMessage}
        </Text>
      ) : null}
      {item.remarks ? (
        <Text style={styles.remarks} numberOfLines={1}>
          Remarks · {item.remarks}
        </Text>
      ) : null}
      {item.walletSettlementStatus ? (
        <Text style={styles.settle}>
          Wallet · {item.walletSettlementStatus}
        </Text>
      ) : null}
    </Pressable>
  );
};

const UpiAtmLedgerScreenComponent = ({ navigation }: Props) => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<UpiAtmStatusFilter>('ALL');
  const [dateFilter, setDateFilter] = useState<UpiAtmDateFilter>('ALL');

  React.useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  const {
    items,
    totalVisible,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useUpiAtmHistory({
    status,
    dateFilter,
    search: debouncedSearch,
  });

  const errorMessage = useMemo(() => {
    if (!isError) {
      return null;
    }
    return error instanceof Error ? error.message : 'Unable to load history';
  }, [error, isError]);

  return (
    <DmtScreen
      title="UPI ATM History"
      subtitle={
        totalVisible > 0
          ? `${totalVisible} transaction${totalVisible === 1 ? '' : 's'}`
          : 'Success & failed only'
      }
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}>
      <View style={styles.searchWrap}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.tabInactive}
        />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search mobile, txn, ref, RRN"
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

      <View style={styles.filterRow}>
        {DATE_FILTERS.map(item => (
          <Pressable
            key={item.id}
            onPress={() => setDateFilter(item.id)}
            style={[
              styles.chip,
              dateFilter === item.id && styles.chipActive,
            ]}>
            <Text
              style={[
                styles.chipText,
                dateFilter === item.id && styles.chipTextActive,
              ]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.filterRow}>
        {STATUS_FILTERS.map(item => (
          <Pressable
            key={item.id}
            onPress={() => setStatus(item.id)}
            style={[
              styles.chip,
              status === item.id && styles.chipActive,
            ]}>
            <Text
              style={[
                styles.chipText,
                status === item.id && styles.chipTextActive,
              ]}>
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {isLoading && items.length === 0 ? (
        <SkeletonLoader />
      ) : errorMessage && items.length === 0 ? (
        <View style={styles.errorWrap}>
          <EmptyState
            icon="wifi-off"
            title="Unable to load history"
            subtitle={errorMessage}
          />
          <Button title="Retry" onPress={() => refetch()} showArrow={false} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isFetchingNextPage && !isLoading}
              onRefresh={() => refetch()}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.35}
          ListEmptyComponent={
            <EmptyState
              icon="qrcode-scan"
              title="No transaction history available."
              subtitle="Completed UPI ATM withdrawals will appear here"
            />
          }
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={Colors.primary} style={styles.footer} />
            ) : null
          }
          renderItem={({ item }) => (
            <HistoryCard
              item={item}
              onPress={() =>
                navigation.navigate('UpiAtmLedgerDetail', { item })
              }
            />
          )}
        />
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: 0 },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: 0,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  chip: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.softBlue,
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  chipTextActive: { color: Colors.primary },
  list: { paddingBottom: Spacing['5xl'], flexGrow: 1, paddingTop: Spacing.sm },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(15,23,42,0.05)',
    ...Shadow.soft,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
  },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
  },
  amount: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.aepsNavy,
  },
  mobile: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  meta: {
    marginTop: 3,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  message: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  remarks: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    color: Colors.body,
  },
  settle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
  errorWrap: { gap: Spacing.lg, paddingTop: Spacing.xl },
  footer: { marginVertical: Spacing.lg },
});

export const UpiAtmLedgerScreen = memo(UpiAtmLedgerScreenComponent);
