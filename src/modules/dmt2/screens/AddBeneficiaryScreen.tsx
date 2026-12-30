import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { useForm } from 'react-hook-form';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { AddBeneficiaryForm } from '@/modules/dmt2/components/Beneficiary/AddBeneficiaryForm';
import { SelectableBeneficiaryCard } from '@/modules/dmt/components/Beneficiary/SelectableBeneficiaryCard';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import {
  useBeneficiaries,
  useInvalidateDmt2Beneficiaries,
} from '@/modules/dmt2/hooks/useBeneficiaries';
import { useIfscLookup } from '@/modules/dmt2/hooks/useIfscLookup';
import { useVerifyBeneficiary } from '@/modules/dmt2/hooks/useVerifyBeneficiary';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { dmt2Service } from '@/modules/dmt2/services/dmt2.service';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import type { Beneficiary } from '@/modules/dmt2/types';
import {
  addBeneficiarySchema,
  type AddBeneficiaryForm as AddBeneficiaryFormValues,
} from '@/modules/dmt2/validations';
import { normalizeIfsc } from '@/services/ifsc.api';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'AddBeneficiary'>;
type Mode = 'list' | 'selected' | 'add';

const AddBeneficiaryScreenComponent = ({ navigation }: Props) => {
  const [mode, setMode] = useState<Mode>('list');
  const [selected, setSelected] = useState<Beneficiary | null>(null);
  const [adding, setAdding] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const remitter = useDmt2Store(state => state.remitter);
  const setBeneficiaries = useDmt2Store(state => state.setBeneficiaries);
  const setSelectedBeneficiary = useDmt2Store(
    state => state.setSelectedBeneficiary,
  );
  const setTransferDraft = useDmt2Store(state => state.setTransferDraft);
  const setWorkflowStep = useDmt2Store(state => state.setWorkflowStep);
  const showToast = useDmt2Store(state => state.showToast);

  const mobile = remitter?.mobile || '';
  const {
    data: beneficiaries = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useBeneficiaries(mobile, Boolean(mobile));

  const verifyBeneficiary = useVerifyBeneficiary();
  const invalidateBeneficiaries = useInvalidateDmt2Beneficiaries();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    getValues,
    reset,
    formState: { errors },
  } = useForm<AddBeneficiaryFormValues>({
    resolver: zodResolver(addBeneficiarySchema),
    defaultValues: {
      accountHolderName: '',
      bankId: 'manual',
      accountNumber: '',
      confirmAccountNumber: '',
      ifsc: '',
      accountType: 'SAVING',
      mobile: '',
      email: '',
      bankName: '',
      branch: '',
    },
  });

  const ifscValue = watch('ifsc');
  const {
    details: ifscDetails,
    loading: ifscLoading,
    error: ifscError,
  } = useIfscLookup(mode === 'add' ? ifscValue : '');

  useFocusEffect(
    useCallback(() => {
      if (mobile) {
        void refetch();
      }
    }, [mobile, refetch]),
  );

  useEffect(() => {
    if (ifscDetails) {
      setValue('bankName', ifscDetails.bank, { shouldValidate: false });
      setValue('branch', ifscDetails.branch, { shouldValidate: false });
    }
  }, [ifscDetails, setValue]);

  const onSelectExisting = useCallback(
    (item: Beneficiary) => {
      setSelected(item);
      setMode('selected');
      reset({
        accountHolderName: item.name,
        bankId: 'manual',
        accountNumber: item.accountNumber,
        confirmAccountNumber: item.accountNumber,
        ifsc: item.ifsc,
        accountType: 'SAVING',
        mobile: item.mobile || '',
        email: '',
        bankName: item.bankName,
        branch: '',
      });
    },
    [reset],
  );

  const openAddForm = useCallback(() => {
    setSelected(null);
    setMode('add');
    reset({
      accountHolderName: '',
      bankId: 'manual',
      accountNumber: '',
      confirmAccountNumber: '',
      ifsc: '',
      accountType: 'SAVING',
      mobile: remitter?.mobile || '',
      email: '',
      bankName: '',
      branch: '',
    });
  }, [remitter?.mobile, reset]);

  const backToList = useCallback(() => {
    setMode('list');
    setSelected(null);
    void refetch();
  }, [refetch]);

  const proceedToTransfer = useCallback(() => {
    if (!selected || !mobile) {
      showToast('Select a beneficiary');
      return;
    }
    if (!selected.verified) {
      showToast('Please verify beneficiary before making payment.');
      return;
    }
    setSelectedBeneficiary(selected);
    setTransferDraft({ mode: 'IMPS', amount: '', remarks: '' });
    setWorkflowStep('transfer');
    navigation.navigate('TransferMoney', {
      beneficiaryId: selected.id,
      beneficiaryName: selected.name,
      accountNumber: selected.accountNumber,
      bankName: selected.bankName,
      ifsc: selected.ifsc,
      senderMobile: mobile,
    });
  }, [
    mobile,
    navigation,
    selected,
    setSelectedBeneficiary,
    setTransferDraft,
    setWorkflowStep,
    showToast,
  ]);

  const onVerifySelected = useCallback(async () => {
    if (!selected?.id || !mobile) {
      return;
    }
    setVerifying(true);
    try {
      await verifyBeneficiary.mutateAsync({
        beneficiaryId: selected.id,
        remitterMobile: mobile,
      });
      await invalidateBeneficiaries(mobile);
      const list = await dmt2Service.listBeneficiaries(mobile);
      setBeneficiaries(list);
      const updated = list.find(item => item.id === selected.id);
      if (updated) {
        setSelected(updated);
      }
      showToast(
        updated?.verified
          ? 'Beneficiary verified successfully'
          : 'Verification submitted',
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to verify beneficiary',
      );
    } finally {
      setVerifying(false);
    }
  }, [
    invalidateBeneficiaries,
    mobile,
    selected?.id,
    setBeneficiaries,
    showToast,
    verifyBeneficiary,
  ]);

  const onAddBeneficiary = handleSubmit(async values => {
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    if (ifscLoading) {
      showToast('Please wait while we verify IFSC');
      return;
    }
    if (ifscError || !ifscDetails?.bank) {
      showToast('Invalid IFSC Code');
      return;
    }

    setAdding(true);
    try {
      const added = await dmt2Service.addBeneficiary({
        remitterMobile: remitter.mobile,
        remitterId: remitter.customerId || undefined,
        name: values.accountHolderName,
        accountNumber: values.accountNumber,
        ifscCode: normalizeIfsc(values.ifsc),
        accountType: values.accountType,
        mobile: values.mobile || remitter.mobile,
        email: values.email || undefined,
      });

      const beneficiaryId = String(
        (added as Record<string, unknown>).beneficiaryId ||
          (added as Record<string, unknown>).id ||
          '',
      );

      if (beneficiaryId) {
        try {
          await dmt2Service.verifyBeneficiary({ beneficiaryId });
        } catch {
          // verify may be async / optional after add
        }
      }

      showToast('Beneficiary added successfully');
      await invalidateBeneficiaries(remitter.mobile);
      const list = await dmt2Service.listBeneficiaries(remitter.mobile);
      setBeneficiaries(list);
      setMode('list');
      setSelected(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to add beneficiary',
      );
    } finally {
      setAdding(false);
    }
  });

  const errorMessage =
    error instanceof Error
      ? error.message
      : isError
        ? 'Unable to load beneficiaries'
        : null;

  const listHeader = useMemo(
    () => (
      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Existing Beneficiaries</Text>
        <Text style={styles.sectionSub}>
          Tap a card to proceed to transfer, or add a new beneficiary.
        </Text>
        <Pressable
          style={styles.addNewBtn}
          onPress={openAddForm}
          android_ripple={{ color: 'rgba(247,95,12,0.12)' }}>
          <MaterialCommunityIcons
            name="plus-circle"
            size={20}
            color={Colors.primary}
          />
          <Text style={styles.addNewText}>Add New Beneficiary</Text>
        </Pressable>
      </View>
    ),
    [openAddForm],
  );

  const footer =
    mode === 'selected' ? (
      <View style={styles.footerCol}>
        {!selected?.verified ? (
          <GradientButton
            title="Verify Beneficiary"
            loading={verifying}
            onPress={() => void onVerifySelected()}
          />
        ) : null}
        <GradientButton
          title="Proceed To Transfer"
          onPress={proceedToTransfer}
          disabled={!selected?.verified}
        />
        {!selected?.verified ? (
          <Text style={styles.verifyGateHint}>
            Please verify beneficiary before making payment.
          </Text>
        ) : null}
        <Pressable onPress={backToList} style={styles.linkBtn}>
          <Text style={styles.linkText}>Back to list</Text>
        </Pressable>
      </View>
    ) : mode === 'add' ? (
      <View style={styles.footerCol}>
        <GradientButton
          title="Add Beneficiary"
          loading={adding}
          onPress={onAddBeneficiary}
        />
        <Pressable onPress={backToList} style={styles.linkBtn}>
          <Text style={styles.linkText}>Back to list</Text>
        </Pressable>
      </View>
    ) : null;

  return (
    <DmtScreen
      title={
        mode === 'add'
          ? 'Add New Beneficiary'
          : mode === 'selected'
            ? 'Selected Beneficiary'
            : 'Beneficiaries'
      }
      subtitle={
        remitter
          ? `${remitter.name} · +91 ${remitter.mobile}`
          : 'Manage remitter beneficiaries'
      }
      onBack={() => {
        if (mode !== 'list') {
          backToList();
          return;
        }
        navigation.goBack();
      }}
      scrollable={false}
      contentStyle={styles.content}
      footer={footer}>
      {mode === 'list' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => void refetch()}
              tintColor={Colors.primary}
              colors={[Colors.primary]}
            />
          }>
          {listHeader}

          {isLoading && beneficiaries.length === 0 ? (
            <SkeletonLoader />
          ) : errorMessage && beneficiaries.length === 0 ? (
            <View style={styles.stateWrap}>
              <EmptyState
                icon="alert-circle-outline"
                title="Unable to load beneficiaries"
                subtitle={errorMessage}
              />
              <GradientButton title="Retry" onPress={() => void refetch()} />
            </View>
          ) : beneficiaries.length === 0 ? (
            <View style={styles.stateWrap}>
              <EmptyState
                icon="account-plus-outline"
                title="No Beneficiary Found"
                subtitle="Add your first beneficiary to start transferring money."
              />
              <GradientButton
                title="Add New Beneficiary"
                onPress={openAddForm}
              />
            </View>
          ) : (
            beneficiaries.map(item => (
              <SelectableBeneficiaryCard
                key={item.id}
                item={item}
                selected={selected?.id === item.id}
                onPress={() => onSelectExisting(item)}
              />
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <DmtCard>
            <AddBeneficiaryForm
              control={control}
              errors={errors}
              remitterMobile={remitter?.mobile}
              bankName={
                mode === 'selected'
                  ? selected?.bankName
                  : ifscDetails?.bank || watch('bankName')
              }
              branch={
                mode === 'add' ? ifscDetails?.branch || watch('branch') : ''
              }
              ifscLoading={mode === 'add' ? ifscLoading : false}
              ifscError={mode === 'add' ? ifscError : null}
              fieldsLocked={mode === 'selected'}
            />
          </DmtCard>

          {mode === 'selected' && selected ? (
            <View
              style={[
                styles.selectedNote,
                selected.verified ? styles.noteOk : styles.noteWarn,
              ]}>
              <MaterialCommunityIcons
                name={
                  selected.verified
                    ? 'check-decagram'
                    : 'alert-circle-outline'
                }
                size={18}
                color={selected.verified ? Colors.success : Colors.danger}
              />
              <Text
                style={[
                  styles.selectedNoteText,
                  {
                    color: selected.verified
                      ? Colors.success
                      : Colors.danger,
                  },
                ]}>
                {selected.verified
                  ? 'Verified beneficiary — proceed to transfer'
                  : 'Please verify beneficiary before making payment.'}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      )}
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: 0 },
  scroll: { paddingBottom: Spacing['4xl'] },
  listHeader: { marginBottom: Spacing.md },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  sectionSub: {
    marginTop: 4,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
  },
  addNewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    overflow: 'hidden',
    ...Shadow.soft,
  },
  addNewText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.primary,
  },
  stateWrap: { gap: Spacing.lg, paddingTop: Spacing.md },
  footerCol: { gap: Spacing.sm },
  verifyGateHint: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    textAlign: 'center',
  },
  linkBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
  linkText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.dmtPrimary,
  },
  selectedNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  noteOk: { backgroundColor: Colors.secureBg },
  noteWarn: { backgroundColor: '#FEF2F2' },
  selectedNoteText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
});

export const AddBeneficiaryScreen = memo(AddBeneficiaryScreenComponent);
