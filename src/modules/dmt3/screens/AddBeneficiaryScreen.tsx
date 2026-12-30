import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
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
import { AddBeneficiaryForm } from '@/modules/dmt3/components/Beneficiary/AddBeneficiaryForm';
import { SelectableBeneficiaryCard } from '@/modules/dmt/components/Beneficiary/SelectableBeneficiaryCard';
import { DmtCard, DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { GradientButton } from '@/modules/dmt/components/GradientButton';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import {
  useBeneficiaries,
  useInvalidateDmt3Beneficiaries,
} from '@/modules/dmt3/hooks/useBeneficiaries';
import {
  extractAccountHolderName,
  extractVerifiedBankName,
  isBankAccountVerified,
  useVerifyBank,
} from '@/modules/dmt/hooks/useVerifyBank';
import { useDmt3Banks } from '@/modules/dmt3/hooks/useDmtQueries';
import { useIfscLookup } from '@/modules/dmt3/hooks/useIfscLookup';
import { useVerifyBeneficiary } from '@/modules/dmt3/hooks/useVerifyBeneficiary';
import type { Dmt3StackParamList } from '@/modules/dmt3/navigation/types';
import { dmt3Service } from '@/modules/dmt3/services/dmt3.service';
import { useDmt3Store } from '@/modules/dmt3/store/dmt3.store';
import type { BankOption, Beneficiary } from '@/modules/dmt3/types';
import { pickRemitterId } from '@/modules/dmt3/utils/remitterFlow';
import {
  addBeneficiarySchema,
  type AddBeneficiaryForm as AddBeneficiaryFormValues,
} from '@/modules/dmt3/validations';
import { normalizeIfsc } from '@/services/ifsc.api';

type Props = NativeStackScreenProps<Dmt3StackParamList, 'AddBeneficiary'>;
type Mode = 'list' | 'selected' | 'add';

const AddBeneficiaryScreenComponent = ({ navigation }: Props) => {
  const [mode, setMode] = useState<Mode>('list');
  const [selected, setSelected] = useState<Beneficiary | null>(null);
  const [adding, setAdding] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [accountVerified, setAccountVerified] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifiedName, setVerifiedName] = useState('');
  const verifiedKeyRef = useRef('');

  const remitter = useDmt3Store(state => state.remitter);
  const setBeneficiaries = useDmt3Store(state => state.setBeneficiaries);
  const setSelectedBeneficiary = useDmt3Store(
    state => state.setSelectedBeneficiary,
  );
  const setTransferDraft = useDmt3Store(state => state.setTransferDraft);
  const setWorkflowStep = useDmt3Store(state => state.setWorkflowStep);
  const showToast = useDmt3Store(state => state.showToast);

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
  const invalidateBeneficiaries = useInvalidateDmt3Beneficiaries();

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
      bankId: '',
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

  const { data: banks = [], isLoading: banksLoading } = useDmt3Banks(
    mode === 'add',
  );
  const ifscValue = watch('ifsc');
  const selectedBankId = watch('bankId');
  const formBankName = watch('bankName');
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
    if (!ifscDetails) {
      return;
    }
    if (!formBankName) {
      setValue('bankName', ifscDetails.bank, { shouldValidate: false });
    }
  }, [ifscDetails, formBankName, setValue]);

  useEffect(() => {
    if (mode !== 'add') {
      return;
    }
    setValue('confirmAccountNumber', accountNumber || '', {
      shouldValidate: false,
    });
    const key = `${(accountNumber || '').trim()}|${normalizeIfsc(ifscValue || '')}`;
    if (verifiedKeyRef.current && verifiedKeyRef.current === key) {
      return;
    }
    verifiedKeyRef.current = '';
    setAccountVerified(false);
    setVerifyError(null);
    setVerifiedName('');
    setValue('accountHolderName', '', { shouldValidate: false });
  }, [accountNumber, ifscValue, mode, setValue]);

  const onSelectBank = useCallback(
    (bank: BankOption) => {
      setValue('bankId', bank.id, { shouldDirty: true, shouldValidate: true });
      setValue('bankName', bank.name, { shouldValidate: false });
      const ifsc = (bank.ifscGlobal || '').trim().toUpperCase();
      if (ifsc.length >= 11) {
        setValue('ifsc', ifsc.slice(0, 11), {
          shouldDirty: true,
          shouldValidate: true,
        });
      } else if (bank.ifscPrefix) {
        setValue('ifsc', bank.ifscPrefix, { shouldDirty: true });
      }
    },
    [setValue],
  );

  const onVerifyAccount = useCallback(async () => {
    const account = (getValues('accountNumber') || '').trim();
    const ifsc = normalizeIfsc(getValues('ifsc') || '');
    if (!getValues('bankId')) {
      showToast('Select a bank first');
      return;
    }
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      showToast('Enter a valid IFSC before verifying');
      return;
    }
    if (!/^[\dA-Za-z]{6,32}$/.test(account)) {
      showToast('Enter a valid account number');
      return;
    }

    setVerifyError(null);
    try {
      const { raw, result } = await verifyBank.mutateAsync({
        accountNumber: account,
        ifsc,
      });
      const verified = isBankAccountVerified(raw);
      const name =
        result.verifiedName ||
        result.accountHolder ||
        extractAccountHolderName(raw);
      const bankFromApi =
        result.bankName || extractVerifiedBankName(raw);

      if (__DEV__) {
        console.log('[BANK VERIFY]', {
          verified,
          accountHolderName: name,
          bankName: bankFromApi,
        });
      }

      Keyboard.dismiss();

      if (!verified) {
        verifiedKeyRef.current = '';
        setAccountVerified(false);
        setVerifiedName('');
        setValue('accountHolderName', '', { shouldValidate: false });
        const message = 'Bank account could not be verified';
        setVerifyError(message);
        showToast(message);
        return;
      }

      if (!name) {
        verifiedKeyRef.current = '';
        setAccountVerified(false);
        setVerifiedName('');
        setValue('accountHolderName', '', { shouldValidate: false });
        const message = 'Verified account holder name is unavailable';
        setVerifyError(message);
        showToast(message);
        return;
      }

      verifiedKeyRef.current = `${account}|${ifsc}`;
      setValue('confirmAccountNumber', account, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setValue('accountHolderName', name, {
        shouldValidate: true,
        shouldDirty: true,
        shouldTouch: true,
      });
      setVerifiedName(name);
      if (bankFromApi) {
        setValue('bankName', bankFromApi, { shouldValidate: false });
      }
      setAccountVerified(true);
      showToast(`Verified: ${name}`);
    } catch (err) {
      verifiedKeyRef.current = '';
      setAccountVerified(false);
      setVerifiedName('');
      const message =
        err instanceof Error ? err.message : 'Unable to verify account';
      setVerifyError(message);
      showToast(message);
    }
  }, [getValues, setValue, showToast, verifyBank]);

  const onSelectExisting = useCallback(
    (item: Beneficiary) => {
      setSelected(item);
      setMode('selected');
      setVerifiedName('');
      verifiedKeyRef.current = '';
      setAccountVerified(false);
      setVerifyError(null);
      reset({
        accountHolderName: item.name,
        bankId: '',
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
    setAccountVerified(false);
    setVerifyError(null);
    setVerifiedName('');
    verifiedKeyRef.current = '';
    reset({
      accountHolderName: '',
      bankId: '',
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
      const list = await dmt3Service.listBeneficiaries(mobile);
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
    if (!accountVerified) {
      showToast('Please verify bank account first');
      return;
    }
    const holderName = (
      values.accountHolderName ||
      verifiedName ||
      getValues('accountHolderName') ||
      ''
    ).trim();
    if (!holderName) {
      showToast('Verified account holder name is unavailable');
      return;
    }
    if (ifscLoading) {
      showToast('Please wait while we verify IFSC');
      return;
    }
    const ifscOk = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(normalizeIfsc(values.ifsc));
    if (!ifscOk) {
      showToast('Enter a valid 11-character IFSC code');
      return;
    }
    if (ifscError && !values.bankName) {
      showToast('Invalid IFSC Code');
      return;
    }

    const bankName = (values.bankName || getValues('bankName') || '').trim();
    if (bankName.length < 2) {
      showToast('Bank name is required');
      return;
    }

    setAdding(true);
    try {
      const added = await dmt3Service.addBeneficiary({
        remitterMobile: remitter.mobile,
        remitterId: pickRemitterId(remitter),
        name: holderName,
        accountNumber: values.accountNumber,
        ifscCode: normalizeIfsc(values.ifsc),
        bankName,
        accountType: values.accountType,
        mobile: values.mobile || undefined,
        email: values.email || undefined,
      });

      const beneficiaryId = String(
        (added as Record<string, unknown>).beneficiaryId ||
          (added as Record<string, unknown>).id ||
          '',
      );

      if (beneficiaryId) {
        try {
          await dmt3Service.verifyBeneficiary({ beneficiaryId });
        } catch {
          // verify may be async / optional after add
        }
      }

      showToast('Beneficiary added successfully');
      await invalidateBeneficiaries(remitter.mobile);
      const list = await dmt3Service.listBeneficiaries(remitter.mobile);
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
              banks={banks}
              banksLoading={banksLoading}
              selectedBankId={selectedBankId}
              bankName={
                mode === 'selected'
                  ? selected?.bankName
                  : watch('bankName') || ifscDetails?.bank
              }
              ifscLoading={mode === 'add' ? ifscLoading : false}
              ifscError={mode === 'add' ? ifscError : null}
              fieldsLocked={mode === 'selected'}
              verifyingAccount={verifyBank.isPending}
              accountVerified={mode === 'add' ? accountVerified : false}
              verifyError={mode === 'add' ? verifyError : null}
              verifiedName={mode === 'add' ? verifiedName : ''}
              onBankSelect={onSelectBank}
              onVerifyAccount={() => void onVerifyAccount()}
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
