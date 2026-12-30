import React, { memo, useCallback, useEffect, useMemo } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  BankDetailsCard,
  ReceiptActionButtons,
  SuccessAnimation,
  TransactionDetailsCard,
} from '@/modules/dmt3/components/success';
import { GradientButton } from '@/modules/dmt3/components/GradientButton';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { mapDmt3SuccessView } from '@/modules/dmt3/utils/mapDmt3Success';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'Dmt3Success'>;

const Dmt3SuccessScreenComponent = ({ navigation, route }: Props) => {
  const { width } = useWindowDimensions();
  const receipt = useDmt3Store(state => state.receipt);
  const beneficiary = useDmt3Store(state => state.selectedBeneficiary);
  const resetTransferFlow = useDmt3Store(state => state.resetTransferFlow);

  const details = useMemo(
    () =>
      mapDmt3SuccessView({
        transaction: route.params?.transaction,
        receipt,
        beneficiary,
      }),
    [beneficiary, receipt, route.params?.transaction],
  );

  const amountSize = Math.min(40, Math.max(28, width * 0.09));

  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  const goNewTransaction = useCallback(() => {
    const hasRemitter = Boolean(useDmt3Store.getState().remitter?.mobile);
    resetTransferFlow();
    if (hasRemitter) {
      navigation.reset({
        index: 1,
        routes: [{ name: 'Dmt3Home' }, { name: 'BeneficiaryList' }],
      });
      return;
    }
    navigation.reset({
      index: 1,
      routes: [{ name: 'Dmt3Home' }, { name: 'RmtSearch' }],
    });
  }, [navigation, resetTransferFlow]);

  const goViewReceipt = useCallback(() => {
    navigation.navigate('SuccessReceipt');
  }, [navigation]);

  if (!details) {
    return (
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Receipt unavailable</Text>
          <Text style={styles.missingCopy}>
            Success details were not found for this transfer.
          </Text>
          <GradientButton title="Go to New Transaction" onPress={goNewTransaction} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.aepsNavy} />
      <LinearGradient
        colors={[Colors.aepsNavy, '#0F2A4A']}
        style={styles.heroBand}>
        <SuccessAnimation />
        <Animated.Text
          entering={FadeIn.delay(160).duration(320)}
          style={styles.title}>
          Transaction Successful
        </Animated.Text>
        <Animated.Text
          entering={FadeIn.delay(220).duration(320)}
          style={styles.subtitle}>
          {details.message}
        </Animated.Text>
        <Animated.Text
          entering={FadeIn.delay(280).duration(360)}
          style={[styles.amount, { fontSize: amountSize, lineHeight: amountSize + 6 }]}>
          {formatINR(details.amount)}
        </Animated.Text>
        <Animated.Text
          entering={FadeInDown.delay(320).duration(320)}
          style={styles.credited}>
          {`Balance transferred to ${details.bankName || 'beneficiary bank'} via ${details.mode}`}
        </Animated.Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces>
        <BankDetailsCard details={details} />
        <TransactionDetailsCard details={details} />

        {details.closingBalance != null ? (
          <View style={styles.walletNote}>
            <Text style={styles.walletTitle}>Wallet updated</Text>
            <Text style={styles.walletCopy}>
              {`₹${details.totalDebit.toLocaleString('en-IN')} debited. Available balance ${formatINR(details.closingBalance)}.`}
            </Text>
          </View>
        ) : null}

        <ReceiptActionButtons
          onNewTransaction={goNewTransaction}
          onViewReceipt={goViewReceipt}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  heroBand: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing['2xl'],
    alignItems: 'center',
  },
  content: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing['5xl'],
    gap: Spacing.md,
    marginTop: -Spacing.md,
  },
  title: {
    marginTop: Spacing.md,
    textAlign: 'center',
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.white,
  },
  subtitle: {
    marginTop: Spacing.sm,
    textAlign: 'center',
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 20,
    paddingHorizontal: Spacing.sm,
  },
  amount: {
    textAlign: 'center',
    fontFamily: FontFamily.bold,
    color: Colors.white,
    marginTop: Spacing.md,
  },
  credited: {
    marginTop: Spacing.sm,
    textAlign: 'center',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: '#A7F3D0',
    lineHeight: 20,
  },
  walletNote: {
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: Spacing.lg,
    ...Shadow.soft,
  },
  walletTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.successDark,
  },
  walletCopy: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.heading,
    lineHeight: 20,
  },
  missing: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing['2xl'],
    gap: Spacing.md,
  },
  missingTitle: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize['2xl'],
    color: Colors.heading,
    textAlign: 'center',
  },
  missingCopy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
});

export const Dmt3SuccessScreen = memo(Dmt3SuccessScreenComponent);
