import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { formatWallet } from '@/utils/profile';

interface WalletInfoProps {
  walletBalance: number;
  commissionBalance: number;
}

const WalletInfoComponent = ({
  walletBalance,
  commissionBalance,
}: WalletInfoProps) => (
  <View style={styles.row}>
    <View style={[styles.card, styles.main]}>
      <Text style={styles.label}>Wallet</Text>
      <Text style={styles.value}>{formatWallet(walletBalance)}</Text>
    </View>
    <View style={[styles.card, styles.commission]}>
      <Text style={[styles.label, styles.labelCommission]}>Commission</Text>
      <Text style={[styles.value, styles.valueCommission]}>
        {formatWallet(commissionBalance)}
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Spacing.sm },
  card: {
    flex: 1,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  main: {
    backgroundColor: Colors.softBlue,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
  },
  commission: {
    backgroundColor: Colors.secureBg,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.primary,
    marginBottom: Spacing.xs,
  },
  labelCommission: { color: Colors.successDark },
  value: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  valueCommission: { color: Colors.successDark },
});

export const WalletInfo = memo(WalletInfoComponent);
