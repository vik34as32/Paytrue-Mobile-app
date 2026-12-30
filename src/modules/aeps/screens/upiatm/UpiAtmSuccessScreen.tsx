import React, { memo, useEffect, useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { ShareableReceipt } from '@/components/ReceiptCard';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { useShareReceipt } from '@/hooks/useShareReceipt';
import { ConfettiBurst } from '@/modules/aeps/components/upiatm/ConfettiBurst';
import { TransactionReceipt } from '@/modules/aeps/components/upiatm/TransactionReceipt';
import { useUpiAtmPostTxnRefresh } from '@/modules/aeps/hooks/useUpiAtmPostTxnRefresh';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { playUpiAtmSuccessFeedback } from '@/modules/aeps/utils/upiAtmFeedback';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { formatINR } from '@/utils/currency';
import { mapUpiAtmReceiptData } from '@/utils/mapReceiptData';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmSuccess'>;

const UpiAtmSuccessScreenComponent = ({ navigation }: Props) => {
  const insets = useSafeAreaInsets();
  const refreshAfterTxn = useUpiAtmPostTxnRefresh();
  const { receiptRef, share } = useShareReceipt();

  const mobile = useUpiAtmStore(state => state.mobile);
  const amount = useUpiAtmStore(state => state.amount);
  const txnId = useUpiAtmStore(state => state.txnId);
  const referenceId = useUpiAtmStore(state => state.referenceId);
  const rrn = useUpiAtmStore(state => state.rrn);
  const providerReference = useUpiAtmStore(state => state.providerReference);
  const completedAt = useUpiAtmStore(state => state.completedAt);
  const responseMessage = useUpiAtmStore(state => state.responseMessage);
  const reset = useUpiAtmStore(state => state.reset);
  const hideQrImage = useUpiAtmStore(state => state.hideQrImage);

  const when = completedAt ? new Date(completedAt) : new Date();
  const dateStr = when.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeStr = when.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  useEffect(() => {
    hideQrImage();
    playUpiAtmSuccessFeedback();
    refreshAfterTxn();
  }, [hideQrImage, refreshAfterTxn]);

  const receiptData = useMemo(
    () =>
      mapUpiAtmReceiptData({
        amount,
        mobile,
        txnId,
        referenceId,
        rrn,
        providerReference,
        completedAt,
        responseMessage,
      }),
    [
      amount,
      completedAt,
      mobile,
      providerReference,
      referenceId,
      responseMessage,
      rrn,
      txnId,
    ],
  );

  const receiptRows = useMemo(() => {
    const rows = [
      { label: 'Mobile Number', value: mobile || '—' },
      { label: 'Amount', value: formatINR(amount), emphasize: true },
      { label: 'Transaction ID', value: txnId || '—' },
    ];
    if (rrn) {
      rows.push({ label: 'RRN', value: rrn });
    }
    if (providerReference || referenceId) {
      rows.push({
        label: 'Bank Reference',
        value: providerReference || referenceId || '—',
      });
    }
    rows.push(
      { label: 'Date & Time', value: `${dateStr} · ${timeStr}` },
      { label: 'Status', value: 'Success' },
    );
    return rows;
  }, [
    amount,
    dateStr,
    mobile,
    providerReference,
    referenceId,
    rrn,
    timeStr,
    txnId,
  ]);

  const onDone = () => {
    reset();
    if (navigation.canGoBack()) {
      navigation.popToTop();
      return;
    }
    navigation.getParent()?.goBack();
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + Spacing.md }]}>
      <LinearGradient
        colors={[Colors.success, Colors.successDark]}
        style={[styles.header, { paddingTop: insets.top + Spacing.xl }]}>
        <View style={styles.heroAnim}>
          <ConfettiBurst />
          <Animated.View entering={ZoomIn.duration(420)} style={styles.tick}>
            <MaterialCommunityIcons
              name="check"
              size={42}
              color={Colors.success}
            />
          </Animated.View>
        </View>
        <Text style={styles.title}>Transaction Successful</Text>
        <Text style={styles.amount}>{formatINR(amount)}</Text>
        <Text style={styles.sub}>Cash withdrawn via UPI ATM</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.delay(120).duration(400)}>
          <TransactionReceipt
            title="Receipt"
            status="SUCCESS"
            statusLabel="Success"
            rows={receiptRows}
          />

          <Animated.View
            entering={FadeInUp.delay(240).duration(420)}
            style={styles.shareWrap}>
            <ShareableReceipt
              ref={receiptRef}
              data={receiptData}
              shareButtonTitle="Share Receipt"
            />
          </Animated.View>

          <View style={styles.actions}>
            <Pressable
              style={styles.outlineBtn}
              onPress={() => {
                void share();
              }}>
              <MaterialCommunityIcons
                name="download-outline"
                size={18}
                color={Colors.dmtPrimary}
              />
              <Text style={styles.outlineText}>Download / Save Image</Text>
            </Pressable>
          </View>

          <GradientButton title="Done" onPress={onDone} style={styles.done} />
        </Animated.View>
      </ScrollView>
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
    overflow: 'hidden',
  },
  heroAnim: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  tick: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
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
    fontSize: 34,
    color: Colors.white,
  },
  sub: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.85)',
  },
  body: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  shareWrap: {
    marginTop: Spacing.lg,
  },
  actions: {
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  outlineBtn: {
    height: 48,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: Colors.dmtPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.white,
  },
  outlineText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.dmtPrimary,
  },
  done: {
    marginTop: Spacing.lg,
  },
});

export const UpiAtmSuccessScreen = memo(UpiAtmSuccessScreenComponent);
