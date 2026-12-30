import React, { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Beneficiary } from '@/modules/dmt3/types';

interface SelectableBeneficiaryCardProps {
  item: Beneficiary;
  selected?: boolean;
  onPress: () => void;
}

/**
 * Web-style selectable beneficiary card for Add Beneficiary screen.
 * verificationDt != null → ✅ VERIFIED (via item.verified mapper).
 */
const SelectableBeneficiaryCardComponent = ({
  item,
  selected,
  onPress,
}: SelectableBeneficiaryCardProps) => (
  <Pressable
    onPress={onPress}
    android_ripple={{ color: 'rgba(30,77,255,0.08)' }}
    style={({ pressed }) => [
      styles.card,
      selected ? styles.selected : null,
      pressed ? styles.pressed : null,
    ]}>
    <View style={styles.top}>
      <BankLogoBadge ifsc={item.ifsc} bankName={item.bankName} size={44} />
      <View style={styles.copy}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.bank} numberOfLines={1}>
          {item.bankName || 'Bank'}
        </Text>
      </View>
      <View
        style={[
          styles.badge,
          item.verified ? styles.badgeOk : styles.badgeDanger,
        ]}>
        <MaterialCommunityIcons
          name={item.verified ? 'check-decagram' : 'alert-circle-outline'}
          size={14}
          color={item.verified ? Colors.success : Colors.danger}
        />
        <Text
          style={[
            styles.badgeText,
            { color: item.verified ? Colors.success : Colors.danger },
          ]}>
          {item.verified ? 'VERIFIED' : 'NOT VERIFIED'}
        </Text>
      </View>
    </View>

    <View style={styles.meta}>
      <Row label="Account" value={item.accountMasked || '————'} />
      <Row label="IFSC" value={item.ifsc || '—'} />
      <Row
        label="Mobile"
        value={item.mobile ? `+91 ${item.mobile}` : '—'}
      />
    </View>
  </Pressable>
);

const Row = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadow.soft,
  },
  selected: {
    borderColor: Colors.dmtPrimary,
    backgroundColor: '#F5F8FF',
  },
  pressed: {
    opacity: 0.96,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  copy: { flex: 1, minWidth: 0 },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  bank: {
    marginTop: 2,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeOk: { backgroundColor: Colors.secureBg },
  badgeDanger: { backgroundColor: '#FEF2F2' },
  badgeText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 10,
  },
  meta: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  value: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
});

export const SelectableBeneficiaryCard = memo(
  SelectableBeneficiaryCardComponent,
);
