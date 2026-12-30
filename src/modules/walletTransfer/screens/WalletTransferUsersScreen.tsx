import React, { memo, useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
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
import {
  useMainWalletBalance,
  useTransferableUsers,
} from '@/modules/walletTransfer/hooks/useWalletTransfer';
import type { WalletTransferStackParamList } from '@/modules/walletTransfer/navigation/types';
import type { WalletTransferUser } from '@/modules/walletTransfer/types';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<
  WalletTransferStackParamList,
  'WalletTransferUsers'
>;

const UserRow = memo(
  ({
    item,
    onPress,
  }: {
    item: WalletTransferUser;
    onPress: (item: WalletTransferUser) => void;
  }) => (
    <Pressable onPress={() => onPress(item)} style={[styles.row, Shadow.soft]}>
      <View style={styles.avatar}>
        <Text style={styles.initials}>
          {(item.name || 'R').slice(0, 2).toUpperCase()}
        </Text>
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.meta}>Mobile: {item.mobile || '—'}</Text>
        <Text style={styles.meta}>
          Role: {item.role || 'RETAILER'}
          {'  ·  '}
          Status: {item.status || 'ACTIVE'}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color={Colors.tabInactive} />
    </Pressable>
  ),
);

const WalletTransferUsersScreenComponent = ({ navigation }: Props) => {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const balance = useMainWalletBalance();
  const {
    users,
    ready,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useTransferableUsers(debounced);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const onSelect = useCallback(
    (item: WalletTransferUser) => {
      navigation.navigate('WalletTransferSend', { receiver: item });
    },
    [navigation],
  );

  return (
    <DmtScreen
      title="Wallet Transfer"
      subtitle="Search a retailer by registered mobile number"
      onBack={() => navigation.goBack()}
      scrollable={false}
      rightAction={
        <Pressable
          onPress={() => navigation.navigate('WalletTransferHistory')}
          hitSlop={10}>
          <Icon name="time-outline" size={22} color={Colors.heading} />
        </Pressable>
      }
      contentStyle={styles.content}>
      <View style={[styles.balanceCard, Shadow.soft]}>
        <Text style={styles.balanceLabel}>Available balance</Text>
        <Text style={styles.balanceValue}>{formatINR(balance)}</Text>
      </View>

      <View style={styles.searchBox}>
        <Icon name="search" size={18} color={Colors.body} />
        <TextInput
          value={search}
          onChangeText={text => setSearch(text.replace(/\D/g, '').slice(0, 10))}
          placeholder="Enter registered mobile number"
          placeholderTextColor={Colors.tabInactive}
          keyboardType="number-pad"
          maxLength={10}
          style={styles.searchInput}
        />
      </View>

      {!ready ? (
        <EmptyState
          icon="cellphone"
          title="Search Retailer"
          subtitle="Enter a 10-digit registered mobile number to find a retailer."
        />
      ) : isLoading || (isFetching && users.length === 0) ? (
        <View style={styles.loader}>
          <ActivityIndicator color={Colors.primary} />
        </View>
      ) : isError && users.length === 0 ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Unable to search retailer"
          subtitle={error instanceof Error ? error.message : 'Please try again'}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon="account-search-outline"
          title="Retailer not found"
          subtitle="No active retailer is registered with this mobile number."
        />
      ) : (
        <FlatList
          data={users}
          keyExtractor={item => item.id}
          renderItem={({ item }) => <UserRow item={item} onPress={onSelect} />}
          onRefresh={() => void refetch()}
          refreshing={isFetching && users.length > 0}
          contentContainerStyle={styles.list}
          style={styles.flex}
        />
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: 0 },
  balanceCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  balanceLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  balanceValue: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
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
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  rowCopy: { flex: 1 },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  meta: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  loader: { paddingTop: Spacing['4xl'] },
  flex: { flex: 1 },
});

export const WalletTransferUsersScreen = memo(
  WalletTransferUsersScreenComponent,
);
