import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { CircularCountdown } from '@/modules/aeps/components/upiatm/CircularCountdown';
import { formatUpiAtmTimer } from '@/modules/aeps/utils/upiAtmStatus';

interface CountdownTimerProps {
  remaining: number;
  total: number;
  variant?: 'circular' | 'banner';
}

/**
 * Reusable UPI ATM countdown — circular ring or compact banner.
 */
const CountdownTimerComponent = ({
  remaining,
  total,
  variant = 'circular',
}: CountdownTimerProps) => {
  if (variant === 'banner') {
    const expired = remaining <= 0;
    return (
      <View style={[styles.banner, expired && styles.bannerExpired]}>
        <MaterialCommunityIcons
          name={expired ? 'timer-off-outline' : 'timer-outline'}
          size={18}
          color={expired ? Colors.danger : Colors.dmtPrimary}
        />
        <Text style={[styles.bannerText, expired && styles.bannerTextExpired]}>
          {expired
            ? 'QR Expired'
            : `Expires in ${formatUpiAtmTimer(remaining)}`}
        </Text>
      </View>
    );
  }

  return <CircularCountdown remaining={remaining} total={total} size={104} />;
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: '#EFF6FF',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  bannerExpired: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  bannerText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.dmtPrimary,
  },
  bannerTextExpired: {
    color: Colors.danger,
  },
});

export const CountdownTimer = memo(CountdownTimerComponent);
