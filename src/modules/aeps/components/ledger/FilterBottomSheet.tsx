import React, { memo, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type {
  AepsLedgerFilters,
  AepsLedgerServiceFilter,
  AepsLedgerStatusFilter,
} from '@/modules/aeps/types/ledger.types';
import { DEFAULT_AEPS_LEDGER_FILTERS } from '@/modules/aeps/types/ledger.types';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

interface FilterBottomSheetProps {
  visible: boolean;
  value: AepsLedgerFilters;
  onClose: () => void;
  onApply: (next: AepsLedgerFilters) => void;
}

const SERVICES: { id: AepsLedgerServiceFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'CASH_WITHDRAWAL', label: 'Cash Withdrawal' },
  { id: 'CASH_DEPOSIT', label: 'Cash Deposit' },
  { id: 'BALANCE_ENQUIRY', label: 'Balance Enquiry' },
  { id: 'MINI_STATEMENT', label: 'Mini Statement' },
  { id: 'AADHAAR_PAY', label: 'Aadhaar Pay' },
];

const STATUSES: { id: AepsLedgerStatusFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'SUCCESS', label: 'Success' },
  { id: 'FAILED', label: 'Failed' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'INITIATED', label: 'Initiated' },
];

const Chip = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active && styles.chipActive]}>
    <Text style={[styles.chipText, active && styles.chipTextActive]}>
      {label}
    </Text>
  </Pressable>
);

const FilterBottomSheetComponent = ({
  visible,
  value,
  onClose,
  onApply,
}: FilterBottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState<AepsLedgerFilters>(value);

  useEffect(() => {
    if (visible) {
      setDraft(value);
    }
  }, [value, visible]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, Spacing.lg) },
        ]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <MaterialCommunityIcons
              name="close"
              size={22}
              color={Colors.heading}
            />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.body}>
          <Text style={styles.label}>Reference ID</Text>
          <TextInput
            value={draft.referenceId}
            onChangeText={referenceId => setDraft(prev => ({ ...prev, referenceId }))}
            placeholder="AEPS-20260731-000001245"
            placeholderTextColor={Colors.tabInactive}
            style={styles.input}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>Transaction Type</Text>
          <View style={styles.chipWrap}>
            {SERVICES.map(item => (
              <Chip
                key={item.id}
                label={item.label}
                active={draft.serviceType === item.id}
                onPress={() =>
                  setDraft(prev => ({ ...prev, serviceType: item.id }))
                }
              />
            ))}
          </View>

          <Text style={styles.label}>Status</Text>
          <View style={styles.chipWrap}>
            {STATUSES.map(item => (
              <Chip
                key={item.id}
                label={item.label}
                active={draft.status === item.id}
                onPress={() => setDraft(prev => ({ ...prev, status: item.id }))}
              />
            ))}
          </View>

          <Text style={styles.label}>Date Range</Text>
          <View style={styles.dateRow}>
            <TextInput
              value={draft.dateFrom}
              onChangeText={dateFrom => setDraft(prev => ({ ...prev, dateFrom }))}
              placeholder="From YYYY-MM-DD"
              placeholderTextColor={Colors.tabInactive}
              style={[styles.input, styles.dateInput]}
            />
            <TextInput
              value={draft.dateTo}
              onChangeText={dateTo => setDraft(prev => ({ ...prev, dateTo }))}
              placeholder="To YYYY-MM-DD"
              placeholderTextColor={Colors.tabInactive}
              style={[styles.input, styles.dateInput]}
            />
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <Pressable
            style={styles.resetBtn}
            onPress={() => setDraft(DEFAULT_AEPS_LEDGER_FILTERS)}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
          <GradientButton
            title="Apply"
            onPress={() => {
              onApply(draft);
              onClose();
            }}
            style={styles.applyBtn}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15,23,42,0.45)',
  },
  sheet: {
    marginTop: 'auto',
    maxHeight: '86%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    ...Shadow.soft,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
  },
  body: { paddingBottom: Spacing.lg },
  label: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
    backgroundColor: '#F8F9FB',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
  },
  chipActive: {
    backgroundColor: '#FFF4ED',
    borderColor: Colors.primary,
  },
  chipText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  chipTextActive: {
    color: Colors.primary,
    fontFamily: FontFamily.semiBold,
  },
  dateRow: { flexDirection: 'row', gap: Spacing.sm },
  dateInput: { flex: 1 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingTop: Spacing.sm,
  },
  resetBtn: {
    height: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.body,
  },
  applyBtn: { flex: 1 },
});

export const FilterBottomSheet = memo(FilterBottomSheetComponent);
