import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  bankInitialsFromName,
  bankShortFromIfsc,
  resolveBankLogo,
} from '@/utils/bankLogos';

interface BankLogoBadgeProps {
  ifsc?: string | null;
  bankName?: string | null;
  size?: number;
}

const BankLogoBadgeComponent = ({
  ifsc,
  bankName,
  size = 40,
}: BankLogoBadgeProps) => {
  const Logo = resolveBankLogo(ifsc, bankName);
  if (Logo) {
    return (
      <View style={[styles.wrap, { width: size, height: size, borderRadius: size / 4 }]}>
        <Logo width={size * 0.72} height={size * 0.72} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.wrap,
        styles.fallback,
        { width: size, height: size, borderRadius: size / 4 },
      ]}>
      <Text style={[styles.fallbackText, { fontSize: Math.max(9, size * 0.22) }]}>
        {(bankName ? bankInitialsFromName(bankName) : bankShortFromIfsc(ifsc)).slice(
          0,
          4,
        )}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fallback: {
    backgroundColor: Colors.softBlue,
  },
  fallbackText: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xs,
    color: Colors.primary,
  },
});

export const BankLogoBadge = memo(BankLogoBadgeComponent);
