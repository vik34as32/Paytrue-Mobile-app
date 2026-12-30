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
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import { pickReferenceKey } from '@/modules/dmt2/utils/mappers';
import {
  customerRegistrationSchema,
  type CustomerRegistrationForm,
} from '@/modules/dmt2/validations';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'CustomerRegistration'>;

const CustomerRegistrationScreenComponent = ({ navigation, route }: Props) => {
  const [loading, setLoading] = useState(false);
  const setPendingRegistration = useDmt2Store(
    state => state.setPendingRegistration,
  );
  const setOtpContext = useDmt2Store(state => state.setOtpContext);
  const setReferenceKey = useDmt2Store(state => state.setReferenceKey);
  const setWorkflowStep = useDmt2Store(state => state.setWorkflowStep);
  const showToast = useDmt2Store(state => state.showToast);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerRegistrationForm>({
    resolver: zodResolver(customerRegistrationSchema),
    defaultValues: {
      mobile: route.params?.mobile ?? '',
      name: '',
      email: '',
    },
  });

  const onContinue = handleSubmit(async values => {
    setLoading(true);
    setWorkflowStep('register');
    try {
      const result = await dmt2Service.registerRemitter({
        mobile: values.mobile,
        name: values.name || undefined,
        email: values.email || undefined,
      });
      setPendingRegistration(
        values.mobile,
        values.name || '',
        values.email || '',
      );
      const ref = pickReferenceKey(result);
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
          Enter mobile and optional name/email to create a new DMT2 customer.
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
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              error={errors.mobile?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Name (optional)"
              placeholder="Remitter full name"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.name?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Email (optional)"
              placeholder="email@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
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

export const CustomerRegistrationScreen = memo(
  CustomerRegistrationScreenComponent,
);
