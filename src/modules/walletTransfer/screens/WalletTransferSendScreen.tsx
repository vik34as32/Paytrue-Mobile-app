import React, { memo, useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { VerifyMpinBottomSheet } from '@/modules/mpin';
import {
  useMainWalletBalance,
  useSendWalletTransfer,
} from '@/modules/walletTransfer/hooks/useWalletTransfer';
import type { WalletTransferStackParamList } from '@/modules/walletTransfer/navigation/types';
import { formatINR } from '@/utils/currency';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<
  WalletTransferStackParamList,
  'WalletTransferSend'
>;

const makeIdempotencyKey = () =>
  `W2W-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const WalletTransferSendScreenComponent = ({ navigation, route }: Props) => {
  const { receiver } = route.params;
  const balance = useMainWalletBalance();
  const send = useSendWalletTransfer();
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [mpinVisible, setMpinVisible] = useState(false);
  const idempotencyKey = useRef(makeIdempotencyKey());

  const parsedAmount = Number(amount.replace(/,/g, ''));

  const onContinue = useCallback(() => {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      showToast('Enter a valid amount', 'error');
      return;
    }
    if (parsedAmount > 10000000) {
      showToast('Amount exceeds the allowed limit', 'error');
      return;
    }
    if (parsedAmount > balance) {
      showToast('Insufficient wallet balance', 'error');
      return;
    }
    setMpinVisible(true);
  }, [balance, parsedAmount]);

  const onVerified = useCallback(
    async (mpin: string) => {
      setMpinVisible(false);
      try {
        const result = await send.mutateAsync({
          receiverId: receiver.id,
          amount: parsedAmount,
          remarks: remarks.trim() || 'Balance transfer',
          mpin,
          idempotencyKey: idempotencyKey.current,
        });
        navigation.replace('WalletTransferSuccess', {
          transactionId: result.transactionId,
          amount: result.amount,
          receiverName: receiver.name,
          duplicate: result.duplicate,
        });
      } catch (error) {
        idempotencyKey.current = makeIdempotencyKey();
        showToast(getErrorMessage(error, 'Transfer failed'), 'error');
      }
    },
    [navigation, parsedAmount, receiver.id, receiver.name, remarks, send],
  );

  return (
    <DmtScreen
      title="Send money"
      subtitle={`To ${receiver.name}`}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Continue"
          loading={send.isPending}
          onPress={onContinue}
        />
      }>
      <View style={[styles.receiver, Shadow.soft]}>
        <Text style={styles.receiverName}>{receiver.name}</Text>
        <Text style={styles.receiverMeta}>Mobile: {receiver.mobile || '—'}</Text>
        <Text style={styles.receiverMeta}>
          Role: {receiver.role || 'RETAILER'}
          {'  ·  '}
          Status: {receiver.status || 'ACTIVE'}
        </Text>
      </View>

      <DmtCard>
        <Text style={styles.available}>Available {formatINR(balance)}</Text>
        <FormField
          label="Amount"
          placeholder="Enter amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={text => setAmount(text.replace(/[^\d.]/g, ''))}
        />
        <FormField
          label="Remarks"
          placeholder="Optional"
          value={remarks}
          onChangeText={setRemarks}
          maxLength={500}
        />
      </DmtCard>

      <VerifyMpinBottomSheet
        visible={mpinVisible}
        title="Verify MPIN"
        subtitle="Enter your MPIN to authorize this wallet transfer"
        onClose={() => setMpinVisible(false)}
        onVerified={mpin => void onVerified(mpin)}
      />
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  receiver: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  receiverName: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  receiverMeta: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  available: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.md,
  },
});

export const WalletTransferSendScreen = memo(WalletTransferSendScreenComponent);
