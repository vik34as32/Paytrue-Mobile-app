import React, { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Searchbar } from 'react-native-paper';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { LegalTheme } from '@/modules/legal/hooks/useLegalTheme';

interface PolicySearchProps {
  value: string;
  onChangeText: (text: string) => void;
  theme: LegalTheme;
  placeholder?: string;
}

const PolicySearchComponent = ({
  value,
  onChangeText,
  theme,
  placeholder = 'Search sections…',
}: PolicySearchProps) => (
  <View style={styles.wrap}>
    <Searchbar
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      icon="magnify"
      clearIcon="close"
      accessibilityLabel="Search policy content"
      style={[
        styles.bar,
        {
          backgroundColor: theme.searchBg,
          borderColor: theme.border,
        },
      ]}
      inputStyle={[styles.input, { color: theme.heading }]}
      placeholderTextColor={theme.body}
      iconColor={theme.body}
      elevation={0}
    />
  </View>
);

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  bar: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    height: 48,
  },
  input: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    minHeight: 0,
    alignSelf: 'center',
  },
});

export const PolicySearch = memo(PolicySearchComponent);
