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
import { dmtQueryKeys } from '@/lib/queryClient';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { ProgressStepper } from '@/modules/dmt/components/ProgressStepper';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import { DMT_STEPS, stepIndex } from '@/modules/dmt/types';
import {
  rmtSearchSchema,
  type RmtSearchForm,
} from '@/modules/dmt/validations';

type Props = NativeStackScreenProps<DmtStackParamList, 'RmtSearch'>;

const RmtSearchScreenComponent = ({ navigation }: Props) => {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const setRemitter = useDmtStore(state => state.setRemitter);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const setPidOptionsXml = useDmtStore(state => state.setPidOptionsXml);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const setPendingRegistration = useDmtStore(
    state => state.setPendingRegistration,
  );
  const showToast = useDmtStore(state => state.showToast);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RmtSearchForm>({
    resolver: zodResolver(rmtSearchSchema),
    defaultValues: { mobile: '' },
  });

  /**
   * Existing remitter → always open Beneficiary List.
   * Prefetch GET /beneficiaries — never force Add Beneficiary screen.
   */
  const openBeneficiaries = async (mobile: string) => {
    setWorkflowStep('beneficiary');
    try {
      const list = await dmtService.listBeneficiaries(mobile);
      setBeneficiaries(list);
      queryClient.setQueryData(dmtQueryKeys.beneficiaries(mobile), list);
      if (list.length) {
        showToast(
          `${list.length} beneficiary account${list.length === 1 ? '' : 's'} loaded`,
        );
      }
    } catch (err) {
      // Still open list so user can retry / pull-to-refresh
      showToast(
        err instanceof Error ? err.message : 'Unable to load beneficiaries',
      );
    }
    navigation.navigate('BeneficiaryList');
  };

  const openBiometric = async (mobile: string, referenceKey: string) => {
    setWorkflowStep('biometric');
    if (!referenceKey) {
      showToast('referenceKey missing from backend. Cannot start eKYC.');
      return;
    }
    try {
      const pidXml = await dmtService.getPidOptionsXml(mobile);
      setPidOptionsXml(pidXml);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : 'Unable to load PidOptions from backend',
      );
      return;
    }
    navigation.navigate('DmtBioDevice');
  };

  const ensureRemitter = (
    mobile: string,
    check: Awaited<ReturnType<typeof dmtService.checkRemitter>>,
    status: string,
  ) => {
    if (check.remitter?.mobile) {
      setRemitter({
        ...check.remitter,
        referenceKey: check.referenceKey || check.remitter.referenceKey,
      });
      return;
    }
    setRemitter({
      customerId: mobile,
      name: 'Remitter',
      mobile,
      aadhaarMasked: '',
      status,
      referenceKey: check.referenceKey,
    });
  };

  const onSearch = handleSubmit(async values => {
    setLoading(true);
    setWorkflowStep('search');
    try {
      const check = await dmtService.checkRemitter(values.mobile);
      setReferenceKey(check.referenceKey);
      setPidOptionsXml('');

      if (check.remitter?.mobile) {
        setRemitter({
          ...check.remitter,
          referenceKey: check.referenceKey || check.remitter.referenceKey,
        });
      }

      switch (check.route) {
        case 'REGISTER':
          setPendingRegistration(values.mobile, '');
          showToast('Registration required');
          navigation.navigate('CustomerRegistration', {
            mobile: values.mobile,
          });
          return;

        case 'BIOMETRIC': {
          const mobile = check.remitter?.mobile || values.mobile;
          ensureRemitter(mobile, check, 'PENDING');
          showToast('eKYC / biometric required');
          await openBiometric(mobile, check.referenceKey);
          return;
        }

        case 'BENEFICIARIES': {
          const mobile = check.remitter?.mobile || values.mobile;
          ensureRemitter(mobile, check, 'ACTIVE');
          showToast('Remitter ready');
          await openBeneficiaries(mobile);
          return;
        }

        default:
          // Fallback: if remitter payload exists, still open beneficiaries
          if (check.remitter?.mobile || check.exists) {
            const mobile = check.remitter?.mobile || values.mobile;
            ensureRemitter(mobile, check, check.remitter?.status || 'ACTIVE');
            await openBeneficiaries(mobile);
            return;
          }
          showToast(
            check.nextAction
              ? `Unhandled nextAction: ${check.nextAction}`
              : 'Unable to determine next step from backend',
          );
      }
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Remitter check failed');
    } finally {
      setLoading(false);
    }
  });

  return (
    <DmtScreen
      title="Search Remitter"
      subtitle="Enter customer mobile number"
      onBack={() => navigation.goBack()}
      footer={
        <GradientButton title="Continue" loading={loading} onPress={onSearch} />
      }>
      <ProgressStepper steps={[...DMT_STEPS]} currentStep={stepIndex('search')} />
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
          load automatically — you will not be asked to add them again.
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
