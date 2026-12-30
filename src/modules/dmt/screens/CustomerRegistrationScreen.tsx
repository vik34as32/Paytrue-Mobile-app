import React, { memo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import {
  customerRegistrationSchema,
  type CustomerRegistrationForm,
} from '@/modules/dmt/validations';

type Props = NativeStackScreenProps<DmtStackParamList, 'CustomerRegistration'>;

const CustomerRegistrationScreenComponent = ({ navigation, route }: Props) => {
  const [loading, setLoading] = useState(false);
  const referenceKey = useDmtStore(state => state.referenceKey);
  const setPendingRegistration = useDmtStore(state => state.setPendingRegistration);
  const setOtpContext = useDmtStore(state => state.setOtpContext);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const showToast = useDmtStore(state => state.showToast);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerRegistrationForm>({
    resolver: zodResolver(customerRegistrationSchema),
    defaultValues: {
      mobile: route.params?.mobile ?? '',
      aadhaar: '',
    },
  });

  const onContinue = handleSubmit(async values => {
    setLoading(true);
    try {
      const result = await dmtService.registerRemitter({
        mobile: values.mobile,
        aadhaar: values.aadhaar,
        referenceKey: referenceKey || undefined,
      });
      setPendingRegistration(values.mobile, values.aadhaar);
      const ref =
        (typeof result.referenceKey === 'string' && result.referenceKey) ||
        (typeof result.otpReference === 'string' && result.otpReference) ||
        referenceKey ||
        '';
      if (ref) {
        setOtpContext('registration', ref);
        setReferenceKey(ref);
      }
      showToast('OTP sent successfully');
      navigation.navigate('VerifyOtp');
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  });

  return (
    <DmtScreen
      title="Customer Registration"
      subtitle="Register new remitter"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton title="Continue" loading={loading} onPress={onContinue} />
      }>
      <ProgressStepper steps={['Details', 'OTP', 'Done']} currentStep={0} />
      <DmtCard>
        <Text style={styles.title}>New Remitter</Text>
        <Text style={styles.copy}>
          Enter mobile and Aadhaar number to create a new DMT customer.
        </Text>
        <Controller
          control={control}
          name="mobile"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Mobile Number"
              placeholder="10-digit mobile number"
              keyboardType="phone-pad"
              maxLength={10}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.mobile?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="aadhaar"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Aadhaar Number"
              placeholder="12-digit Aadhaar number"
              keyboardType="number-pad"
              maxLength={12}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.aadhaar?.message}
            />
          )}
        />
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.xl,
    color: Colors.heading,
    marginBottom: Spacing.xs,
  },
  copy: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.body,
    marginBottom: Spacing.lg,
    lineHeight: 21,
  },
});

export const CustomerRegistrationScreen = memo(CustomerRegistrationScreenComponent);
