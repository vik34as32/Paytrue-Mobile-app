import React, { memo, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { toIsoDate } from '@/modules/commissionWallet/utils/format';

interface HistoryFiltersProps {
  search: string;
  fromDate: string;
  toDate: string;
  onSearchChange: (value: string) => void;
  onApplyDates: (fromDate: string, toDate: string) => void;
  onClearDates: () => void;
}

const HistoryFiltersComponent = ({
  search,
  fromDate,
  toDate,
  onSearchChange,
  onApplyDates,
  onClearDates,
}: HistoryFiltersProps) => {
  const [picking, setPicking] = useState<'from' | 'to' | null>(null);

  return (
    <View style={styles.wrap}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons
          name="magnify"
          size={20}
          color={Colors.tabInactive}
        />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder="Search transaction ID"
          placeholderTextColor={Colors.tabInactive}
          style={styles.searchInput}
          autoCapitalize="characters"
          returnKeyType="search"
        />
        {search ? (
          <Pressable onPress={() => onSearchChange('')} hitSlop={8}>
            <MaterialCommunityIcons
              name="close-circle"
              size={18}
              color={Colors.tabInactive}
            />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.dateRow}>
        <Pressable style={styles.dateChip} onPress={() => setPicking('from')}>
          <MaterialCommunityIcons
            name="calendar"
            size={16}
            color={Colors.primary}
          />
          <Text style={styles.dateText}>{fromDate || 'From date'}</Text>
        </Pressable>
        <Pressable style={styles.dateChip} onPress={() => setPicking('to')}>
          <MaterialCommunityIcons
            name="calendar"
            size={16}
            color={Colors.primary}
          />
          <Text style={styles.dateText}>{toDate || 'To date'}</Text>
        </Pressable>
        {fromDate || toDate ? (
          <Pressable style={styles.clearBtn} onPress={onClearDates} hitSlop={8}>
            <MaterialCommunityIcons
              name="filter-off-outline"
              size={18}
              color={Colors.danger}
            />
          </Pressable>
        ) : null}
      </View>

      {picking ? (
        <DateTimePicker
          value={
            picking === 'from' && fromDate
              ? new Date(`${fromDate}T00:00:00`)
              : picking === 'to' && toDate
                ? new Date(`${toDate}T00:00:00`)
                : new Date()
          }
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          onChange={(_, date) => {
            setPicking(Platform.OS === 'ios' ? picking : null);
            if (!date) {
              return;
            }
            const iso = toIsoDate(date);
            if (picking === 'from') {
              onApplyDates(iso, toDate);
            } else {
              onApplyDates(fromDate, iso);
            }
          }}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  searchBox: {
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
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dateChip: {
    flex: 1,
    minHeight: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const HistoryFilters = memo(HistoryFiltersComponent);
