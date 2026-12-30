import React, { memo, useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, {
  FadeInDown,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { TransactionReceipt } from '@/modules/aeps/components/upiatm/TransactionReceipt';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { playUpiAtmFailedFeedback } from '@/modules/aeps/utils/upiAtmFeedback';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmFailed'>;

const UpiAtmFailedScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(0.6);

  const mobile = useUpiAtmStore(state => state.mobile);
  const amount = useUpiAtmStore(state => state.amount);
  const txnId = useUpiAtmStore(state => state.txnId);
  const referenceId = useUpiAtmStore(state => state.referenceId);
  const status = useUpiAtmStore(state => state.status);
  const outcome = useUpiAtmStore(state => state.outcome);
  const failureReason = useUpiAtmStore(state => state.failureReason);
  const responseMessage = useUpiAtmStore(state => state.responseMessage);
  const remarks = useUpiAtmStore(state => state.remarks);
  const reset = useUpiAtmStore(state => state.reset);
  const clearQr = useUpiAtmStore(state => state.clearQr);
  const hideQrImage = useUpiAtmStore(state => state.hideQrImage);

  const isExpired =
    outcome === 'EXPIRED' ||
    status.trim().toUpperCase() === 'EXPIRED' ||
    status.trim().toUpperCase() === 'TIMEOUT';

  useEffect(() => {
    hideQrImage();
    playUpiAtmFailedFeedback();
    scale.value = withSequence(
      withTiming(1.15, { duration: 280 }),
      withTiming(1, { duration: 220 }),
    );
  }, [hideQrImage, scale]);

  const crossStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const reason = isExpired
    ? failureReason ||
      responseMessage ||
      remarks ||
      'QR code expire ho gaya hai. Naya QR generate karke dobara try karein.'
    : failureReason ||
      responseMessage ||
      remarks ||
      'Transaction failed. Please try again.';

  const onRetry = () => {
    clearQr();
    navigation.replace('UpiAtmConfirm');
  };

  const onDone = () => {
    reset();
    if (navigation.canGoBack()) {
      navigation.popToTop();
      return;
    }
    navigation.getParent()?.goBack();
  };

  const headerColors = isExpired
    ? (['#F59E0B', '#D97706'] as [string, string])
    : (['#EF4444', '#B91C1C'] as [string, string]);

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + Spacing.md }]}>
      <LinearGradient
        colors={headerColors}
        style={[styles.header, { paddingTop: insets.top + Spacing.xl }]}>
        <Animated.View
          entering={ZoomIn.duration(420)}
          style={[styles.cross, crossStyle]}>
          <MaterialCommunityIcons
            name={isExpired ? 'timer-sand' : 'close'}
            size={44}
            color={isExpired ? '#D97706' : Colors.danger}
          />
        </Animated.View>
        <Text style={styles.title}>
          {isExpired ? 'QR Code Expired' : 'Transaction Failed'}
        </Text>
        <Text style={styles.amount}>{formatINR(amount)}</Text>
        <Text style={styles.sub}>
          {isExpired
            ? 'Aapka QR code expire ho chuka hai'
            : 'Payment complete nahi ho payi'}
        </Text>
      </LinearGradient>

      <Animated.View
        entering={FadeInDown.delay(100).duration(400)}
        style={styles.body}>
        <TransactionReceipt
          title="Receipt"
          status={isExpired ? 'EXPIRED' : status || 'FAILED'}
          statusLabel={isExpired ? 'Expired' : 'Failed'}
          rows={[
            {
              label: 'Status',
              value: isExpired ? 'EXPIRED' : status || 'FAILED',
            },
            { label: 'Message', value: reason },
            { label: 'Amount', value: formatINR(amount), emphasize: true },
            { label: 'Mobile Number', value: mobile || '—' },
            { label: 'Transaction ID', value: txnId || '—' },
            { label: 'Reference', value: referenceId || '—' },
          ]}
        />

        <View style={styles.actions}>
          <GradientButton
            title={isExpired ? 'Generate New QR' : 'Retry Payment'}
            onPress={onRetry}
          />
          <Pressable style={styles.doneBtn} onPress={onDone}>
            <Text style={styles.doneText}>Done</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  header: {
    paddingBottom: Spacing['2xl'],
    alignItems: 'center',
    borderBottomLeftRadius: Radius['3xl'],
    borderBottomRightRadius: Radius['3xl'],
  },
  cross: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
    ...Shadow.soft,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.white,
  },
  amount: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.bold,
    fontSize: 32,
    color: Colors.white,
  },
  sub: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },
  body: {
    flex: 1,
    padding: Spacing.lg,
  },
  actions: {
    marginTop: Spacing.xl,
    gap: Spacing.md,
  },
  doneBtn: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.body,
  },
});

export const UpiAtmFailedScreen = memo(UpiAtmFailedScreenComponent);
