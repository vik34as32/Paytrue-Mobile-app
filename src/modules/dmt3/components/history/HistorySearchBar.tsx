import React, { memo } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FontFamily } from '@/constants/typography';
import { Radius, Spacing } from '@/constants/spacing';

interface HistorySearchBarProps {
  value: string;
  onChangeText: (value: string) => void;
}

const HistorySearchBarComponent = ({
  value,
  onChangeText,
}: HistorySearchBarProps) => (
  <View style={styles.wrap}>
    <MaterialCommunityIcons name="magnify" size={20} color="#94A3B8" />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder="Search name, reference, txn id"
      placeholderTextColor="#94A3B8"
      style={styles.input}
      autoCorrect={false}
      autoCapitalize="none"
      returnKeyType="search"
      clearButtonMode="while-editing"
    />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: 15,
    color: '#111827',
    paddingVertical: Spacing.sm,
  },
});

export const HistorySearchBar = memo(HistorySearchBarComponent);
