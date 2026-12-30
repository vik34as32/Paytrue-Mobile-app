import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { TransferMode } from '@/modules/dmt3/types';

interface TransferModeSelectorProps {
  value: TransferMode;
  onChange: (mode: TransferMode) => void;
}

const MODES: Array<{ key: TransferMode; label: string; hint: string }> = [
  { key: 'IMPS', label: 'IMPS', hint: 'Instant' },
  { key: 'NEFT', label: 'NEFT', hint: 'Same day' },
];

const TransferModeSelectorComponent = ({
  value,
  onChange,
}: TransferModeSelectorProps) => (
  <View style={styles.row}>
    {MODES.map(mode => {
      const active = mode.key === value;
      return (
        <Pressable
          key={mode.key}
          onPress={() => onChange(mode.key)}
          style={[styles.card, active && styles.cardActive]}>
          <Text style={[styles.label, active && styles.labelActive]}>{mode.label}</Text>
          <Text style={[styles.hint, active && styles.hintActive]}>{mode.hint}</Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  card: {
    flex: 1,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  cardActive: {
    borderColor: Colors.dmtPrimary,
    backgroundColor: Colors.softBlue,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  labelActive: {
    color: Colors.dmtPrimary,
  },
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
  },
  hintActive: {
    color: Colors.dmtPrimary,
  },
});

export const TransferModeSelector = memo(TransferModeSelectorComponent);
