import React, { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { GradientButton } from '@/modules/dmt3/components/GradientButton';

interface ReceiptActionButtonsProps {
  onNewTransaction: () => void;
  onViewReceipt: () => void;
}

const ReceiptActionButtonsComponent = ({
  onNewTransaction,
  onViewReceipt,
}: ReceiptActionButtonsProps) => (
  <Animated.View entering={FadeInUp.delay(420).duration(380)} style={styles.wrap}>
    <GradientButton
      title="Go to New Transaction"
      variant="success"
      onPress={onNewTransaction}
    />
    <Pressable style={styles.secondary} onPress={onViewReceipt}>
      <Text style={styles.secondaryText}>View Receipt</Text>
    </Pressable>
  </Animated.View>
);

const styles = StyleSheet.create({
  wrap: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
  },
  secondary: {
    height: 52,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.dmtPrimary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  secondaryText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.dmtPrimary,
  },
});

export const ReceiptActionButtons = memo(ReceiptActionButtonsComponent);
