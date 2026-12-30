import React, { memo, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { AepsStackParamList } from '@/modules/aeps/navigation/types';
import { aepsService } from '@/modules/aeps/services/aeps.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';

type Props = NativeStackScreenProps<AepsStackParamList, 'EnterAadhaar'>;

const EnterAadhaarScreenComponent = ({ navigation }: Props) => {
  const [aadhaar, setAadhaar] = useState('');
  const [mobile, setMobile] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  const banks = useAepsStore(state => state.banks);
  const selectedBankId = useAepsStore(state => state.selectedBankId);
  const selectedBankIin = useAepsStore(state => state.selectedBankIin);
  const activeService = useAepsStore(state => state.activeService);
  const setAadhaarNumber = useAepsStore(state => state.setAadhaarNumber);
  const setCustomerMobile = useAepsStore(state => state.setCustomerMobile);
  const setAmountStore = useAepsStore(state => state.setAmount);
  const setReferenceKey = useAepsStore(state => state.setReferenceKey);

  const bank = useMemo(
    () => banks.find(item => item.id === selectedBankId),
    [banks, selectedBankId],
  );

  const needsAmount =
    activeService === 'cash_withdrawal' ||
    activeService === 'cash_deposit' ||
    activeService === 'aadhaar_pay';

  const onContinue = async () => {
    if (!/^\d{12}$/.test(aadhaar)) {
      setError('Enter a valid 12-digit Aadhaar number');
      return;
    }
    if (!/^\d{10}$/.test(mobile)) {
      setError('Enter a valid 10-digit mobile number');
      return;
    }
    if (needsAmount) {
      const n = Number(amount);
      if (!Number.isFinite(n) || n < 100) {
        setError('Amount must be ₹100 or more');
        return;
      }
      if (activeService === 'cash_withdrawal' && n % 50 !== 0) {
        setError('Amount must be in multiples of ₹50');
        return;
      }
    }
    if (!selectedBankIin) {
      setError('Bank IIN missing. Reselect bank.');
      return;
    }

    setError(undefined);
    setAadhaarNumber(aadhaar);
    setCustomerMobile(mobile);
    setAmountStore(needsAmount ? amount : '');
    setReferenceKey('');

    const numericAmount = Number(amount || 0);
    const needsOtp =
      activeService === 'cash_withdrawal' &&
      numericAmount > aepsService.OTP_THRESHOLD;

    if (needsOtp) {
      setLoading(true);
      try {
        const otp = await aepsService.requestTransactionOtp({
          bankIIN: selectedBankIin,
          mobile,
          amount: numericAmount,
          aadhaar,
        });
        if (otp.referenceKey) {
          setReferenceKey(otp.referenceKey);
        }
        navigation.navigate('AepsTransactionOtp');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to send transaction OTP');
      } finally {
        setLoading(false);
      }
      return;
    }

    navigation.navigate('CaptureBio');
  };

  return (
    <DmtScreen
      title="Customer Details"
      subtitle={bank?.name}
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={
            needsAmount && Number(amount) > aepsService.OTP_THRESHOLD
              ? 'Send OTP & Continue'
              : 'Capture Fingerprint'
          }
          loading={loading}
          onPress={onContinue}
        />
      }>
      <DmtCard>
        <Text style={styles.hint}>
          Aadhaar and mobile are required by AEPS APIs. Withdrawals above ₹
          {aepsService.OTP_THRESHOLD.toLocaleString('en-IN')} require transaction OTP.
        </Text>
        <FormField
          label="Aadhaar Number"
          placeholder="12-digit Aadhaar"
          keyboardType="number-pad"
          maxLength={12}
          value={aadhaar}
          onChangeText={text => setAadhaar(text.replace(/\D/g, ''))}
        />
        <FormField
          label="Customer Mobile"
          placeholder="10-digit mobile"
          keyboardType="phone-pad"
          maxLength={10}
          value={mobile}
          onChangeText={text => setMobile(text.replace(/\D/g, ''))}
        />
        {needsAmount ? (
          <FormField
            label="Amount"
            placeholder="Enter amount"
            keyboardType="number-pad"
            value={amount}
            onChangeText={text => setAmount(text.replace(/\D/g, ''))}
          />
        ) : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  hint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.lg,
    lineHeight: 21,
  },
  error: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginTop: Spacing.sm,
  },
});

export const EnterAadhaarScreen = memo(EnterAadhaarScreenComponent);
