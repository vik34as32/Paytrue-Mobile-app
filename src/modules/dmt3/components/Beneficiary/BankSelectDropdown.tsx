import React, { memo, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Layout, Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { BankOption } from '@/modules/dmt3/types';

interface BankSelectDropdownProps {
  banks: BankOption[];
  loading?: boolean;
  selectedId?: string;
  selectedName?: string;
  error?: string;
  disabled?: boolean;
  onSelect: (bank: BankOption) => void;
}

const BankRow = memo(
  ({
    bank,
    selected,
    onPress,
  }: {
    bank: BankOption;
    selected: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      style={[styles.row, selected ? styles.rowSelected : null]}
      android_ripple={{ color: 'rgba(247,95,12,0.08)' }}>
      <BankLogoBadge
        ifsc={bank.ifscGlobal || bank.ifscPrefix}
        bankName={bank.name}
        size={36}
      />
      <Text style={styles.rowName} numberOfLines={2}>
        {bank.name}
      </Text>
      {selected ? (
        <MaterialCommunityIcons
          name="check"
          size={20}
          color={Colors.primary}
        />
      ) : null}
    </Pressable>
  ),
);

const BankSelectDropdownComponent = ({
  banks,
  loading,
  selectedId,
  selectedName,
  error,
  disabled,
  onSelect,
}: BankSelectDropdownProps) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = useMemo(
    () => banks.find(bank => bank.id === selectedId) || null,
    [banks, selectedId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return banks;
    }
    return banks.filter(bank => {
      const name = bank.name.toLowerCase();
      const prefix = (bank.ifscPrefix || '').toLowerCase();
      const ifsc = (bank.ifscGlobal || '').toLowerCase();
      return name.includes(q) || prefix.includes(q) || ifsc.includes(q);
    });
  }, [banks, query]);

  const displayName = selected?.name || selectedName || '';

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Bank</Text>
      <Pressable
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={[
          styles.trigger,
          error ? styles.triggerError : null,
          disabled ? styles.triggerDisabled : null,
        ]}>
        {displayName ? (
          <View style={styles.triggerValue}>
            <BankLogoBadge
              ifsc={selected?.ifscGlobal || selected?.ifscPrefix}
              bankName={displayName}
              size={28}
            />
            <Text style={styles.triggerText} numberOfLines={1}>
              {displayName}
            </Text>
          </View>
        ) : (
          <Text style={styles.triggerPlaceholder}>Search and select bank</Text>
        )}
        {loading ? (
          <ActivityIndicator size="small" color={Colors.primary} />
        ) : (
          <MaterialCommunityIcons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={22}
            color={Colors.body}
          />
        )}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal
        visible={open}
        animationType="slide"
        onRequestClose={close}
        presentationStyle="pageSheet">
        <SafeAreaView style={styles.sheet} edges={['top', 'bottom']}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Select bank</Text>
            <Pressable onPress={close} hitSlop={12}>
              <MaterialCommunityIcons
                name="close"
                size={24}
                color={Colors.heading}
              />
            </Pressable>
          </View>
          <View style={styles.searchWrap}>
            <MaterialCommunityIcons
              name="magnify"
              size={20}
              color={Colors.tabInactive}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search bank name..."
              placeholderTextColor={Colors.tabInactive}
              style={styles.searchInput}
              autoCorrect={false}
              autoCapitalize="none"
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <MaterialCommunityIcons
                  name="close-circle"
                  size={18}
                  color={Colors.tabInactive}
                />
              </Pressable>
            ) : null}
          </View>
          {loading && banks.length === 0 ? (
            <View style={styles.empty}>
              <ActivityIndicator color={Colors.primary} />
              <Text style={styles.emptyText}>Loading banks…</Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={item => item.id}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={24}
              windowSize={10}
              renderItem={({ item }) => (
                <BankRow
                  bank={item}
                  selected={item.id === selectedId}
                  onPress={() => {
                    onSelect(item);
                    close();
                  }}
                />
              )}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>No banks match your search</Text>
                </View>
              }
            />
          )}
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  trigger: {
    minHeight: Layout.inputHeight,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  triggerError: {
    borderColor: Colors.danger,
  },
  triggerDisabled: {
    backgroundColor: Colors.inputBackground,
  },
  triggerValue: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  triggerText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  triggerPlaceholder: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.tabInactive,
  },
  error: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
  sheet: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  sheetTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  searchWrap: {
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    minHeight: Layout.inputHeight,
    borderWidth: 1.5,
    borderColor: Colors.dmtPrimary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
    paddingVertical: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  rowSelected: {
    backgroundColor: Colors.softBlue,
  },
  rowName: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  empty: {
    padding: Spacing['4xl'],
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const BankSelectDropdown = memo(BankSelectDropdownComponent);
