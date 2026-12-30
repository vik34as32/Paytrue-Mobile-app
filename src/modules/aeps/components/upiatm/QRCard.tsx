import React, { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { CountdownTimer } from '@/modules/aeps/components/upiatm/CountdownTimer';

interface QRCardProps {
  qrUri: string;
  remaining: number;
  total: number;
  expired?: boolean;
  amountLabel?: string;
}

const QRCardComponent = ({
  qrUri,
  remaining,
  total,
  expired = false,
  amountLabel,
}: QRCardProps) => (
  <View style={styles.card}>
    <CountdownTimer remaining={remaining} total={total} />
    {amountLabel ? <Text style={styles.amount}>{amountLabel}</Text> : null}
    <View style={[styles.qrWrap, expired && styles.qrDimmed]}>
      <Image
        source={{ uri: qrUri }}
        style={styles.qrImage}
        resizeMode="contain"
        accessibilityLabel="UPI ATM QR code"
      />
    </View>
    {expired ? (
      <Text style={styles.expiredHint}>This QR code has expired</Text>
    ) : (
      <Text style={styles.hint}>Scan this QR at a UPI ATM</Text>
    )}
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius['3xl'],
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  amount: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.aepsNavy,
  },
  qrWrap: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.soft,
  },
  qrImage: {
    width: 240,
    height: 240,
  },
  qrDimmed: {
    opacity: 0.32,
  },
  hint: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  expiredHint: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.danger,
  },
});

export const QRCard = memo(QRCardComponent);
