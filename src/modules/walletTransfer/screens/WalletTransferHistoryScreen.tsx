import React, { memo, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { useWalletTransferHistory } from '@/modules/walletTransfer/hooks/useWalletTransfer';
import type { WalletTransferStackParamList } from '@/modules/walletTransfer/navigation/types';
import type { WalletTransferHistoryItem } from '@/modules/walletTransfer/types';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<
  WalletTransferStackParamList,
  'WalletTransferHistory'
>;

const HistoryRow = memo(({ item }: { item: WalletTransferHistoryItem }) => {
  const isDebit = item.direction === 'DEBIT';
  const counterparty = isDebit ? item.receiver : item.sender;
  return (
    <View style={[styles.row, Shadow.soft]}>
      <View style={styles.rowTop}>
        <Text style={styles.party} numberOfLines={1}>
          {isDebit ? 'Sent to' : 'Received from'} {counterparty?.name || 'User'}
        </Text>
        <Text style={[styles.amount, isDebit ? styles.debit : styles.credit]}>
          {isDebit ? '-' : '+'}
          {formatINR(item.amount)}
        </Text>
      </View>
      <Text style={styles.meta} numberOfLines={1}>
        {item.transactionId}
        {item.status ? ` · ${item.status}` : ''}
      </Text>
    </View>
  );
});

const WalletTransferHistoryScreenComponent = ({ navigation }: Props) => {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const {
    items,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWalletTransferHistory(debounced);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <DmtScreen
      title="Transfer history"
      subtitle="MAIN wallet transfers"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}>
      <View style={styles.searchBox}>
        <Icon name="search" size={18} color={Colors.body} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search name, mobile, or reference"
          placeholderTextColor={Colors.tabInactive}
          style={styles.searchInput}
        />
      </View>

      {isLoading && items.length === 0 ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : isError && items.length === 0 ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Unable to load history"
          subtitle={error instanceof Error ? error.message : 'Please try again'}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="swap-horizontal"
          title="No transfers yet"
          subtitle="Transfers you send or receive will show here."
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <HistoryRow item={item} />}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              void fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          onRefresh={() => void refetch()}
          refreshing={isFetching && !isFetchingNextPage && items.length > 0}
          contentContainerStyle={styles.list}
          style={styles.flex}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator color={Colors.primary} style={styles.footer} />
            ) : null
          }
        />
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: 0 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  list: { paddingBottom: Spacing['4xl'] },
  row: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  party: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  amount: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  debit: { color: Colors.danger },
  credit: { color: Colors.success },
  meta: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  loader: { paddingTop: Spacing['4xl'] },
  footer: { paddingVertical: Spacing.md },
  flex: { flex: 1 },
});

export const WalletTransferHistoryScreen = memo(
  WalletTransferHistoryScreenComponent,
);
