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
import { BankVerificationCard } from '@/modules/dmt/components/BankVerificationCard';
import { AddBeneficiaryForm } from '@/modules/dmt/components/Beneficiary/AddBeneficiaryForm';
import { SelectableBeneficiaryCard } from '@/modules/dmt/components/Beneficiary/SelectableBeneficiaryCard';
import { VerifyOtpBottomSheet } from '@/modules/dmt/components/Beneficiary/VerifyOtpBottomSheet';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import {
  useBeneficiaries,
  useInvalidateDmtBeneficiaries,
} from '@/modules/dmt/hooks/useBeneficiaries';
import { useIfscLookup } from '@/modules/dmt/hooks/useIfscLookup';
import { useVerifyBank } from '@/modules/dmt/hooks/useVerifyBank';
import { useVerifyBeneficiary } from '@/modules/dmt/hooks/useVerifyBeneficiary';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import type { BankVerificationResult, Beneficiary } from '@/modules/dmt/types';
import { pickReferenceKey } from '@/modules/dmt/utils/mappers';
import {
  addBeneficiarySchema,
  type AddBeneficiaryForm as AddBeneficiaryFormValues,
} from '@/modules/dmt/validations';
import { normalizeIfsc } from '@/services/ifsc.api';

type Props = NativeStackScreenProps<DmtStackParamList, 'AddBeneficiary'>;
type Mode = 'list' | 'selected' | 'add';

const AddBeneficiaryScreenComponent = ({ navigation }: Props) => {
  const [mode, setMode] = useState<Mode>('list');
  const [selected, setSelected] = useState<Beneficiary | null>(null);
  const [adding, setAdding] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verified, setVerified] = useState<BankVerificationResult | null>(null);
  const [otpVisible, setOtpVisible] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState('');
  const [pendingRef, setPendingRef] = useState('');

  const remitter = useDmtStore(state => state.remitter);
  const setBankVerification = useDmtStore(state => state.setBankVerification);
  const setPendingBeneficiaryId = useDmtStore(
    state => state.setPendingBeneficiaryId,
  );
  const setOtpContext = useDmtStore(state => state.setOtpContext);
  const setReferenceKey = useDmtStore(state => state.setReferenceKey);
  const setBeneficiaries = useDmtStore(state => state.setBeneficiaries);
  const setSelectedBeneficiary = useDmtStore(
    state => state.setSelectedBeneficiary,
  );
  const setTransferDraft = useDmtStore(state => state.setTransferDraft);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);

  const mobile = remitter?.mobile || '';
  const {
    data: beneficiaries = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useBeneficiaries(mobile, Boolean(mobile));

  const verifyBank = useVerifyBank();
  const verifyBeneficiary = useVerifyBeneficiary();
  const invalidateBeneficiaries = useInvalidateDmtBeneficiaries();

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
      mobile: '',
      bankName: '',
      branch: '',
    },
  });

  const ifscValue = watch('ifsc');
  const accountNumber = watch('accountNumber');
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

  // Reset bank verification when account/IFSC changes in add mode
  useEffect(() => {
    if (mode !== 'add') {
      return;
    }
    setVerified(null);
    setVerifyError(null);
    setBankVerification(null);
  }, [accountNumber, ifscValue, mode, setBankVerification]);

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
        mobile: item.mobile || '',
        bankName: item.bankName,
        branch: '',
      });
      setVerified(null);
      setVerifyError(null);
    },
    [reset],
  );

  const openAddForm = useCallback(() => {
    setSelected(null);
    setMode('add');
    setVerified(null);
    setVerifyError(null);
    reset({
      accountHolderName: '',
      bankId: 'manual',
      accountNumber: '',
      confirmAccountNumber: '',
      ifsc: '',
      mobile: remitter?.mobile || '',
      bankName: '',
      branch: '',
    });
  }, [remitter?.mobile, reset]);

  const backToList = useCallback(() => {
    setMode('list');
    setSelected(null);
    setVerified(null);
    setVerifyError(null);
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

  const onVerifyBank = handleSubmit(async values => {
    if (ifscLoading) {
      showToast('Please wait while we verify IFSC');
      return;
    }
    if (ifscError || !ifscDetails?.bank) {
      showToast('Invalid IFSC Code');
      return;
    }

    setVerifyError(null);
    try {
      const { result } = await verifyBank.mutateAsync({
        accountNumber: values.accountNumber,
        ifsc: normalizeIfsc(values.ifsc),
        accountHolderName: values.accountHolderName,
      });
      const withBank: BankVerificationResult = {
        ...result,
        bankName: result.bankName || ifscDetails.bank,
      };
      setVerified(withBank);
      setBankVerification(withBank);
      if (withBank.accountHolder) {
        setValue('accountHolderName', withBank.accountHolder, {
          shouldValidate: true,
        });
      }
      setValue('bankName', withBank.bankName || ifscDetails.bank);
      setValue('branch', ifscDetails.branch);
      showToast('Bank account verified');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Bank verification failed';
      setVerifyError(message);
      setVerified(null);
      setBankVerification(null);
      showToast(message);
    }
  });

  const onAddBeneficiary = useCallback(async () => {
    if (!remitter?.mobile) {
      showToast('Remitter missing');
      return;
    }
    if (!verified) {
      showToast('Verify bank account first');
      return;
    }

    const values = getValues();
    setAdding(true);
    try {
      // Existing Fastify endpoint — do not invent POST /beneficiaries
      const added = await dmtService.addBeneficiary({
        senderMobile: remitter.mobile,
        name: values.accountHolderName,
        accountNumber: values.accountNumber,
        ifscCode: normalizeIfsc(values.ifsc),
        mobile: values.mobile || remitter.mobile,
      });

      const beneficiaryId = String(
        (added as Record<string, unknown>).beneficiaryId ||
          (added as Record<string, unknown>).id ||
          '',
      );
      const ref = pickReferenceKey(added);

      if (beneficiaryId && ref) {
        setPendingId(beneficiaryId);
        setPendingRef(ref);
        setPendingBeneficiaryId(beneficiaryId);
        setOtpContext('beneficiary', ref);
        setReferenceKey(ref);
        setOtpError(null);
        setOtpVisible(true);
        showToast('OTP sent for beneficiary verification');
        return;
      }

      showToast('Beneficiary added successfully');
      await invalidateBeneficiaries(remitter.mobile);
      const list = await dmtService.listBeneficiaries(remitter.mobile);
      setBeneficiaries(list);
      setMode('list');
      setSelected(null);
      setVerified(null);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to add beneficiary',
      );
    } finally {
      setAdding(false);
    }
  }, [
    getValues,
    invalidateBeneficiaries,
    remitter?.mobile,
    setBeneficiaries,
    setOtpContext,
    setPendingBeneficiaryId,
    setReferenceKey,
    showToast,
    verified,
  ]);

  const onVerifyOtp = useCallback(
    async (otp: string) => {
      if (otp.length !== 6) {
        setOtpError('Enter the complete 6-digit OTP');
        return;
      }
      if (!pendingId || !pendingRef) {
        setOtpError('Beneficiary reference missing');
        return;
      }

      setOtpError(null);
      try {
        await verifyBeneficiary.mutateAsync({
          beneficiaryId: pendingId,
          otp,
          referenceKey: pendingRef,
          senderMobile: remitter?.mobile,
        });
        setOtpVisible(false);
        showToast('Beneficiary Verified Successfully');
        if (remitter?.mobile) {
          await invalidateBeneficiaries(remitter.mobile);
          const list = await dmtService.listBeneficiaries(remitter.mobile);
          setBeneficiaries(list);
        }
        setMode('list');
        setSelected(null);
        setVerified(null);
      } catch (err) {
        setOtpError(err instanceof Error ? err.message : 'Invalid OTP');
      }
    },
    [
      invalidateBeneficiaries,
      pendingId,
      pendingRef,
      remitter?.mobile,
      setBeneficiaries,
      showToast,
      verifyBeneficiary,
    ],
  );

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
        {verified ? (
          <GradientButton
            title="Add Beneficiary"
            loading={adding}
            onPress={() => void onAddBeneficiary()}
          />
        ) : (
          <GradientButton
            title="Verify Bank"
            loading={verifyBank.isPending}
            onPress={onVerifyBank}
          />
        )}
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
              <GradientButton
                title="Retry"
                onPress={() => void refetch()}
              />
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
              branch={mode === 'add' ? ifscDetails?.branch || watch('branch') : ''}
              ifscLoading={mode === 'add' ? ifscLoading : false}
              ifscError={mode === 'add' ? ifscError : null}
              fieldsLocked={mode === 'selected' || Boolean(verified)}
            />
          </DmtCard>

          {mode === 'add' ? (
            <BankVerificationCard
              result={verified}
              loading={verifyBank.isPending}
              error={verifyError}
            />
          ) : null}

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

      <VerifyOtpBottomSheet
        visible={otpVisible}
        title="Verify Beneficiary"
        subtitle={`OTP sent to remitter ${
          remitter?.mobile ? `+91 ${remitter.mobile}` : ''
        }`}
        loading={verifyBeneficiary.isPending}
        error={otpError}
        onClose={() => setOtpVisible(false)}
        onVerify={onVerifyOtp}
        autoFocusResetKey={pendingRef}
      />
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
