import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import type { WalletTransferStackParamList } from '@/modules/walletTransfer/navigation/types';
import { formatINR } from '@/utils/currency';

type Props = NativeStackScreenProps<
  WalletTransferStackParamList,
  'WalletTransferSuccess'
>;

const WalletTransferSuccessScreenComponent = ({ navigation, route }: Props) => {
  const { transactionId, amount, receiverName, duplicate } = route.params;

  return (
    <DmtScreen
      title="Transfer successful"
      onBack={() => navigation.popToTop()}
      footer={
        <View style={styles.footer}>
          <GradientButton
            title="New transfer"
            onPress={() => navigation.popToTop()}
          />
          <GradientButton
            title="View history"
            variant="success"
            onPress={() => navigation.replace('WalletTransferHistory')}
          />
        </View>
      }>
      <View style={styles.card}>
        <View style={styles.icon}>
          <MaterialCommunityIcons name="check" size={32} color={Colors.white} />
        </View>
        <Text style={styles.amount}>{formatINR(amount)}</Text>
        <Text style={styles.copy}>
          {duplicate ? 'Already processed. ' : ''}Sent to {receiverName}
        </Text>
        <Text style={styles.ref}>{transactionId}</Text>
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing['2xl'],
    alignItems: 'center',
  },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  amount: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize['4xl'],
    color: Colors.heading,
  },
  copy: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    textAlign: 'center',
  },
  ref: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
  },
  footer: { gap: Spacing.md },
});

export const WalletTransferSuccessScreen = memo(
  WalletTransferSuccessScreenComponent,
);
