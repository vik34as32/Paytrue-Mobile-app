import React, { memo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import { prefetchDmt3Beneficiaries, seedDmt3Beneficiaries } from '@/modules/dmt3/hooks/useBeneficiaries';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import { DMT3_STEPS, stepIndex, type Beneficiary } from '@/modules/dmt3/types';
import { pickRemitterId } from '@/modules/dmt3/utils/remitterFlow';
import {
  rmtSearchSchema,
  type RmtSearchForm,
} from '@/modules/dmt3/validations';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'RmtSearch'>;

const RmtSearchScreenComponent = ({ navigation }: Props) => {
  const [searching, setSearching] = useState(false);
  const [loadingBeneficiaries, setLoadingBeneficiaries] = useState(false);
  const queryClient = useQueryClient();
  const setRemitter = useDmt3Store(state => state.setRemitter);
  const setBeneficiaries = useDmt3Store(state => state.setBeneficiaries);
  const setSelectedBeneficiary = useDmt3Store(
    state => state.setSelectedBeneficiary,
  );
  const setReferenceKey = useDmt3Store(state => state.setReferenceKey);
  const setWorkflowStep = useDmt3Store(state => state.setWorkflowStep);
  const setPendingRegistration = useDmt3Store(
    state => state.setPendingRegistration,
  );
  const showToast = useDmt3Store(state => state.showToast);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RmtSearchForm>({
    resolver: zodResolver(rmtSearchSchema),
    defaultValues: { mobile: '' },
  });

  const openBeneficiaries = async (
    mobile: string,
    remitterId?: string,
    fromSearch?: { list: Beneficiary[]; included: boolean },
  ) => {
    setWorkflowStep('beneficiary');
    if (fromSearch?.included) {
      seedDmt3Beneficiaries(queryClient, mobile, fromSearch.list);
      if (fromSearch.list.length) {
        showToast(
          `${fromSearch.list.length} beneficiary account${fromSearch.list.length === 1 ? '' : 's'} loaded`,
        );
      }
      navigation.navigate('BeneficiaryList');
      return;
    }
    setLoadingBeneficiaries(true);
    try {
      const list = await prefetchDmt3Beneficiaries(
        queryClient,
        mobile,
        remitterId,
      );
      if (list.length) {
        showToast(
          `${list.length} beneficiary account${list.length === 1 ? '' : 's'} loaded`,
        );
      }
    } catch (err) {
      setBeneficiaries([]);
      showToast(
        err instanceof Error ? err.message : 'Unable to load beneficiaries',
      );
    } finally {
      setLoadingBeneficiaries(false);
    }
    navigation.navigate('BeneficiaryList');
  };

  const ensureRemitter = (
    mobile: string,
    lookup: Awaited<ReturnType<typeof dmt3Service.lookupRemitter>>,
    status: string,
  ) => {
    if (lookup.remitter) {
      setRemitter({
        ...lookup.remitter,
        mobile: lookup.remitter.mobile || mobile,
        referenceKey: lookup.referenceKey || lookup.remitter.referenceKey,
      });
      return;
    }
    setRemitter({
      customerId: mobile,
      name: 'Remitter',
      mobile,
      aadhaarMasked: '',
      status,
      referenceKey: lookup.referenceKey,
    });
  };

  const onSearch = handleSubmit(async values => {
    const searchedMobile = values.mobile;
    setSearching(true);
    setWorkflowStep('search');
    setSelectedBeneficiary(null);
    try {
      const lookup = await dmt3Service.lookupRemitter(searchedMobile);
      setReferenceKey(lookup.referenceKey);

      if (lookup.needsRegistration || lookup.route === 'REGISTER') {
        setBeneficiaries([]);
        setRemitter(null);
        setPendingRegistration(searchedMobile);
        showToast('Registration required');
        navigation.navigate('CustomerRegistration', {
          mobile: searchedMobile,
        });
        return;
      }

      if (lookup.needsOtp || lookup.route === 'VERIFY_OTP') {
        const otpMobile = lookup.remitter?.mobile || searchedMobile;
        setPendingRegistration(otpMobile);
        setReferenceKey(lookup.referenceKey);
        try {
          await dmt3Service.resendRemitterOtp(otpMobile);
        } catch {
          // OTP may already be active
        }
        showToast('OTP verification pending');
        navigation.navigate('VerifyOtp');
        return;
      }

      const mobile = lookup.remitter?.mobile || searchedMobile;
      ensureRemitter(
        mobile,
        lookup,
        lookup.remitter?.status || 'ACTIVE',
      );
      showToast('Remitter ready');
      await openBeneficiaries(mobile, pickRemitterId(lookup.remitter), {
        list: lookup.beneficiaries,
        included: lookup.beneficiariesFromSearch,
      });
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Remitter lookup failed',
      );
    } finally {
      setSearching(false);
    }
  });

  const busy = searching || loadingBeneficiaries;
  const buttonTitle = loadingBeneficiaries
    ? 'Loading beneficiaries...'
    : searching
      ? 'Searching...'
      : 'Continue';

  return (
    <DmtScreen
      title="Search Remitter"
      subtitle="Enter customer mobile number"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton
          title={buttonTitle}
          loading={busy}
          onPress={onSearch}
        />
      }>
      <ProgressStepper
        steps={[...DMT3_STEPS]}
        currentStep={stepIndex('search')}
      />
      <DmtCard>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="cellphone-check"
            size={28}
            color={Colors.primary}
          />
        </View>
        <Text style={styles.heading}>Find Remitter</Text>
        <Text style={styles.copy}>
          Enter remitter mobile. If already registered, existing beneficiaries
          load automatically.
        </Text>
        <Controller
          control={control}
          name="mobile"
          render={({ field: { onChange, onBlur, value } }) => (
            <FormField
              label="Mobile Number"
              placeholder="Enter 10-digit mobile"
              keyboardType="phone-pad"
              maxLength={10}
              value={value}
              onChangeText={text => onChange(text.replace(/\D/g, ''))}
              onBlur={onBlur}
              error={errors.mobile?.message}
            />
          )}
        />
      </DmtCard>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.softBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  heading: {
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

export const RmtSearchScreen = memo(RmtSearchScreenComponent);
