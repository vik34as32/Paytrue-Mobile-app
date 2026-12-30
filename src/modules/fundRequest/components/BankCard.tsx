import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { CompanyBankAccount } from '@/modules/fundRequest/types';

interface BankCardProps {
  account: CompanyBankAccount;
  selected?: boolean;
  onPress?: () => void;
  compact?: boolean;
}

const BankCardComponent = ({
  account,
  selected,
  onPress,
  compact,
}: BankCardProps) => {
  const content = (
    <>
      <View style={styles.topRow}>
        <BankLogoBadge
          ifsc={account.ifsc}
          bankName={account.bankName}
          size={compact ? 40 : 48}
        />
        <View style={styles.titleWrap}>
          <Text style={styles.bankName} numberOfLines={1}>
            {account.bankName}
          </Text>
          <Text style={styles.holder} numberOfLines={2}>
            {account.accountHolderName || '—'}
          </Text>
        </View>
        {onPress ? (
          <View
            style={[styles.radio, selected && styles.radioSelected]}
            accessibilityRole="radio"
            accessibilityState={{ selected: Boolean(selected) }}>
            {selected ? <View style={styles.radioDot} /> : null}
          </View>
        ) : selected ? (
          <MaterialCommunityIcons
            name="check-circle"
            size={22}
            color={Colors.successDark}
          />
        ) : null}
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Account Number</Text>
          <Text style={styles.metaValue} selectable>
            {account.accountNumber || '—'}
          </Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>IFSC Code</Text>
          <Text style={styles.metaValue} selectable>
            {account.ifsc || '—'}
          </Text>
        </View>
      </View>
    </>
  );

  if (!onPress) {
    return (
      <View style={[styles.card, selected && styles.selected, compact && styles.compact]}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}>
      {content}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.soft,
  },
  compact: {
    marginBottom: 0,
  },
  selected: {
    borderColor: Colors.successDark,
    backgroundColor: Colors.secureBg,
    borderWidth: 2,
  },
  pressed: {
    opacity: 0.94,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  titleWrap: {
    flex: 1,
  },
  bankName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  holder: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 2,
    lineHeight: 18,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  radioSelected: {
    borderColor: Colors.successDark,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.successDark,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  metaItem: {
    minWidth: '42%',
    flexGrow: 1,
  },
  metaLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.tabInactive,
    marginBottom: 2,
  },
  metaValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    letterSpacing: 0.3,
  },
});

export const BankCard = memo(BankCardComponent);
