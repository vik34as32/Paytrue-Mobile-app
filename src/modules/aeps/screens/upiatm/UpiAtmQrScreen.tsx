import React, { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { QRCard } from '@/modules/aeps/components/upiatm/QRCard';
import { useUpiAtmPaymentPoll } from '@/modules/aeps/hooks/useUpiAtmPaymentPoll';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { toQrImageUri } from '@/modules/aeps/services/upiAtm.service';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import { isUpiAtmTerminal } from '@/modules/aeps/types/upiAtm.types';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<AepsStackParamList, 'UpiAtmQr'>;

const STEPS = [
  'Go to any UPI ATM',
  'Select UPI Cash Withdrawal',
  'Scan QR',
  'Enter Amount',
  'Collect Cash',
];

const isWaitingStatus = (status: string) => {
  const s = status.trim().toUpperCase();
  return (
    !s ||
    s === 'PENDING' ||
    s === 'CREATED' ||
    s === 'INIT' ||
    s === 'INITIALIZED' ||
    s === 'QR_GENERATED'
  );
};

const UpiAtmQrScreenComponent = ({ navigation }: Props) => {
  const mobile = useUpiAtmStore(state => state.mobile);
  const amount = useUpiAtmStore(state => state.amount);
  const qrImage = useUpiAtmStore(state => state.qrImage);
  const txnId = useUpiAtmStore(state => state.txnId);
  const displayExpirySec = useUpiAtmStore(state => state.displayExpirySec);
  const outcome = useUpiAtmStore(state => state.outcome);
  const status = useUpiAtmStore(state => state.status);
  const hideQrImage = useUpiAtmStore(state => state.hideQrImage);
  const markExpired = useUpiAtmStore(state => state.markExpired);
  const reset = useUpiAtmStore(state => state.reset);

  const movedToProcessing = useRef(false);
  const leftQr = useRef(false);

  const leaveQr = useCallback(
    (target: 'UpiAtmSuccess' | 'UpiAtmFailed' | 'UpiAtmProcessing') => {
      if (leftQr.current) {
        return;
      }
      leftQr.current = true;
      hideQrImage();
      navigation.replace(target);
    },
    [hideQrImage, navigation],
  );

  const onTerminal = useCallback(
    (next: 'SUCCESS' | 'FAILED' | 'EXPIRED') => {
      if (next === 'SUCCESS') {
        leaveQr('UpiAtmSuccess');
        return;
      }
      // FAILED + EXPIRED → receipt (never stay on QR page)
      leaveQr('UpiAtmFailed');
    },
    [leaveQr],
  );

  const { remaining, expired } = useUpiAtmPaymentPoll({
    enabled: Boolean(qrImage) && !outcome && !leftQr.current,
    onTerminal,
  });

  // Outcome already set → leave QR immediately
  useEffect(() => {
    if (!outcome) {
      return;
    }
    leaveQr(outcome === 'SUCCESS' ? 'UpiAtmSuccess' : 'UpiAtmFailed');
  }, [leaveQr, outcome]);

  // Countdown hit 00:00 → force expired receipt (do not keep QR UI)
  useEffect(() => {
    if (!expired || leftQr.current) {
      return;
    }
    const store = useUpiAtmStore.getState();
    if (!store.outcome) {
      markExpired();
    }
    leaveQr(
      store.outcome === 'SUCCESS' ? 'UpiAtmSuccess' : 'UpiAtmFailed',
    );
  }, [expired, leaveQr, markExpired]);

  // ATM scan / in-progress → processing screen
  useEffect(() => {
    if (
      movedToProcessing.current ||
      leftQr.current ||
      !qrImage ||
      outcome ||
      expired ||
      !status ||
      isWaitingStatus(status) ||
      isUpiAtmTerminal(status)
    ) {
      return;
    }
    movedToProcessing.current = true;
    leaveQr('UpiAtmProcessing');
  }, [expired, leaveQr, outcome, qrImage, status]);

  const qrUri = useMemo(() => toQrImageUri(qrImage), [qrImage]);

  const onShareQr = useCallback(async () => {
    try {
      await Share.share({
        message: [
          'PayTrue UPI ATM QR',
          `Amount: ${formatINR(amount)}`,
          `Mobile: ${mobile || '—'}`,
          `Txn ID: ${txnId || '—'}`,
          'Scan this QR at a UPI ATM to withdraw cash.',
        ].join('\n'),
        url:
          qrUri.startsWith('http') || qrUri.startsWith('file')
            ? qrUri
            : undefined,
        title: 'Share UPI ATM QR',
      });
    } catch {
      // dismissed
    }
  }, [amount, mobile, qrUri, txnId]);

  const onCancel = () => {
    Alert.alert(
      'Cancel transaction?',
      'This will discard the current QR and stop status checks.',
      [
        { text: 'Keep QR', style: 'cancel' },
        {
          text: 'Cancel Transaction',
          style: 'destructive',
          onPress: () => {
            reset();
            navigation.navigate('AepsDashboard');
          },
        },
      ],
    );
  };

  // Leaving QR / no image — never show expired QR card
  if (!qrImage || expired || outcome || leftQr.current) {
    return (
      <DmtScreen title="UPI ATM Payment" onBack={() => navigation.goBack()}>
        <View style={styles.leaving}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.empty}>
            {expired || outcome === 'EXPIRED'
              ? 'QR expired. Opening receipt…'
              : outcome === 'SUCCESS'
                ? 'Payment successful. Opening receipt…'
                : outcome === 'FAILED'
                  ? 'Payment failed. Opening receipt…'
                  : 'Opening payment result…'}
          </Text>
        </View>
      </DmtScreen>
    );
  }

  return (
    <DmtScreen
      title="UPI ATM QR"
      subtitle="Scan at ATM to withdraw cash"
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerCol}>
          <GradientButton
            title="Share QR"
            onPress={() => {
              void onShareQr();
            }}
          />
          <Pressable style={styles.cancelBtn} onPress={onCancel}>
            <MaterialCommunityIcons
              name="close-circle-outline"
              size={18}
              color={Colors.danger}
            />
            <Text style={styles.cancelText}>Cancel Transaction</Text>
          </Pressable>
        </View>
      }>
      <Animated.View entering={FadeIn.duration(320)} style={styles.banner}>
        <MaterialCommunityIcons
          name="check-decagram"
          size={20}
          color={Colors.successDark}
        />
        <View style={styles.bannerCopy}>
          <Text style={styles.bannerTitle}>QR Generated Successfully</Text>
          <Text style={styles.bannerSub}>
            Status is checked automatically every 3 seconds.
          </Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInUp.duration(360)}>
        <QRCard
          qrUri={qrUri}
          remaining={remaining}
          total={displayExpirySec || remaining || 1}
          expired={false}
          amountLabel={formatINR(amount)}
        />
      </Animated.View>

      <Animated.View
        entering={FadeInUp.delay(80).duration(360)}
        style={styles.stepsCard}>
        <Text style={styles.stepsTitle}>Instructions</Text>
        {STEPS.map((step, index) => (
          <View key={step} style={styles.stepRow}>
            <View style={styles.stepBadge}>
              <Text style={styles.stepNum}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
        <Pressable
          onPress={() => navigation.navigate('UpiAtmGuide')}
          style={styles.guideLink}>
          <Text style={styles.guideLinkText}>View detailed guide</Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={Colors.dmtPrimary}
          />
        </Pressable>
      </Animated.View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  leaving: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing['3xl'],
    gap: Spacing.md,
  },
  empty: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    lineHeight: 22,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bannerCopy: { flex: 1 },
  bannerTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.successDark,
  },
  bannerSub: {
    marginTop: 2,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 18,
  },
  stepsCard: {
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius['2xl'],
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  stepsTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.aepsNavy,
    marginBottom: Spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  stepBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.dmtPrimary,
  },
  stepText: {
    flex: 1,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  guideLink: {
    marginTop: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  guideLinkText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.dmtPrimary,
  },
  footerCol: {
    gap: Spacing.md,
  },
  cancelBtn: {
    height: 48,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
  },
  cancelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.danger,
  },
});

export const UpiAtmQrScreen = memo(UpiAtmQrScreenComponent);
