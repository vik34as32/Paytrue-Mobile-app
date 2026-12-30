import React, { memo, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AmountInput } from '@/modules/dmt/components/AmountInput';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { TransferCard } from '@/modules/dmt/components/TransferCard';
import { TransferModeSelector } from '@/modules/dmt/components/TransferModeSelector';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import type { Beneficiary } from '@/modules/dmt/types';
import {
  transferMoneySchema,
  type TransferMoneyForm,
} from '@/modules/dmt/validations';

type Props = NativeStackScreenProps<DmtStackParamList, 'TransferMoney'>;

const TransferMoneyScreenComponent = ({ navigation, route }: Props) => {
  const [loading, setLoading] = useState(false);
  const selectedBeneficiary = useDmtStore(state => state.selectedBeneficiary);
  const remitter = useDmtStore(state => state.remitter);
  const setSelectedBeneficiary = useDmtStore(
    state => state.setSelectedBeneficiary,
  );
  const walletBalance = useDmtStore(state => state.walletBalance);
  const transferMode = useDmtStore(state => state.transferMode);
  const setTransferDraft = useDmtStore(state => state.setTransferDraft);
  const setCharges = useDmtStore(state => state.setCharges);
  const showToast = useDmtStore(state => state.showToast);

  // Hydrate from navigation params (preserve verification from store when present)
  useEffect(() => {
    const params = route.params;
    if (!params?.beneficiaryId) {
      return;
    }
    if (selectedBeneficiary?.id === params.beneficiaryId) {
      if (!selectedBeneficiary.verified) {
        showToast('Please verify beneficiary before making payment.');
        navigation.goBack();
      }
      return;
    }
    const fromParams: Beneficiary = {
      id: params.beneficiaryId,
      name: params.beneficiaryName,
      bankName: params.bankName,
      accountNumber: params.accountNumber,
      accountMasked:
        params.accountNumber.length > 4
          ? `${'X'.repeat(Math.max(params.accountNumber.length - 4, 4))}${params.accountNumber.slice(-4)}`
          : params.accountNumber,
      ifsc: params.ifsc,
      accountType: 'SAVINGS',
      status: 'PENDING',
      verified: false,
    };
    setSelectedBeneficiary(fromParams);
    showToast('Please verify beneficiary before making payment.');
    navigation.goBack();
  }, [
    navigation,
    route.params,
    selectedBeneficiary,
    setSelectedBeneficiary,
    showToast,
  ]);

  const beneficiary = useMemo(() => {
    if (selectedBeneficiary?.verified) {
      return selectedBeneficiary;
    }
    return null;
  }, [selectedBeneficiary]);

  const senderMobile = route.params?.senderMobile || remitter?.mobile || '';

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TransferMoneyForm>({
    resolver: zodResolver(transferMoneySchema),
    defaultValues: {
      mode: transferMode,
      amount: '',
      remarks: '',
    },
  });

  const mode = watch('mode');

  const onContinue = handleSubmit(async values => {
    if (!selectedBeneficiary?.verified) {
      showToast('Please verify beneficiary before making payment.');
      navigation.goBack();
      return;
    }
    const amount = Number(values.amount);
    if (amount > walletBalance) {
      showToast('Insufficient wallet balance');
      return;
    }

    setLoading(true);
    try {
      const charges = await dmtService.calculateCharges(amount, values.mode);
      setTransferDraft({
        mode: values.mode,
        amount: values.amount,
        remarks: values.remarks ?? '',
      });
      setCharges(charges);
      navigation.navigate('ConfirmTransfer');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Unable to continue');
    } finally {
      setLoading(false);
    }
  });

  return (
    <DmtScreen
      title="Transfer Money"
      subtitle={
        senderMobile
          ? `Sender · +91 ${senderMobile}`
          : 'Enter amount and transfer mode'
      }
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title="Continue"
          loading={loading}
          disabled={!beneficiary?.verified}
          onPress={onContinue}
        />
      }>
      {beneficiary ? <TransferCard beneficiary={beneficiary} /> : null}

      <Text style={styles.label}>Transfer Mode</Text>
      <Controller
        control={control}
        name="mode"
        render={({ field: { value, onChange } }) => (
          <TransferModeSelector
            value={value}
            onChange={next => {
              onChange(next);
              setValue('mode', next);
            }}
          />
        )}
      />

      <View style={styles.formWrap}>
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <AmountInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.amount?.message}
              walletBalance={walletBalance}
            />
          )}
        />
        <Controller
          control={control}
          name="remarks"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Remarks"
              placeholder="Optional remarks"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.remarks?.message}
            />
          )}
        />
        <Text style={styles.modeHint}>Selected mode: {mode}</Text>
      </View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  formWrap: {
    marginTop: Spacing.xl,
  },
  modeHint: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const TransferMoneyScreen = memo(TransferMoneyScreenComponent);
