import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Button } from '@/components/common/Button';
import { showToast } from '@/components/common/AppToast';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { FormField } from '@/modules/dmt/components/FormField';
import { BankCard } from '@/modules/fundRequest/components/BankCard';
import { BankAccountsSkeleton } from '@/modules/fundRequest/components/FundRequestListSkeleton';
import type { FundRequestStackParamList } from '@/modules/fundRequest/navigation/types';
import { PAYMENT_MODES } from '@/modules/fundRequest/types';
import {
  pickPaymentScreenshot,
  type PickedImage,
} from '@/modules/fundRequest/utils/imagePicker';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  clearSubmitError,
  createFundRequest,
  fetchCompanyBankAccounts,
  fetchFundRequests,
} from '@/redux/slices/fundRequestSlice';
import { refreshUserProfile } from '@/services/refreshUserProfile';

type Props = NativeStackScreenProps<
  FundRequestStackParamList,
  'CreateFundRequest'
>;

const toIsoDate = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (iso: string) => {
  if (!iso) {
    return 'Select deposit date';
  }
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const CreateFundRequestScreenComponent = ({ navigation }: Props) => {
  const dispatch = useAppDispatch();
  const {
    bankAccounts,
    banksLoading,
    banksRefreshing,
    banksError,
    submitting,
    submitError,
  } = useAppSelector(state => state.fundRequest);

  const [selectedBankId, setSelectedBankId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [depositDate, setDepositDate] = useState(toIsoDate(new Date()));
  const [remarks, setRemarks] = useState('');
  const [image, setImage] = useState<PickedImage | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const loadBanks = useCallback(
    (refresh = false) => {
      dispatch(fetchCompanyBankAccounts(refresh ? { refresh: true } : undefined));
    },
    [dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      loadBanks();
    }, [loadBanks]),
  );

  // Keep selection valid when catalog refreshes; auto-select sole account
  useEffect(() => {
    if (!bankAccounts.length) {
      setSelectedBankId('');
      return;
    }
    const stillValid = bankAccounts.some(item => item.id === selectedBankId);
    if (!stillValid) {
      setSelectedBankId(
        bankAccounts.length === 1 ? bankAccounts[0].id : '',
      );
    }
  }, [bankAccounts, selectedBankId]);

  useEffect(() => {
    if (submitError) {
      showToast(submitError, 'error');
      dispatch(clearSubmitError());
    }
  }, [dispatch, submitError]);

  const selectedBank = useMemo(
    () => bankAccounts.find(item => item.id === selectedBankId) || null,
    [bankAccounts, selectedBankId],
  );

  const validate = useCallback(() => {
    const next: Record<string, string> = {};
    if (!selectedBankId) {
      next.bank = 'Please select a bank account';
    }
    const amt = Number(amount);
    if (!amount.trim() || !Number.isFinite(amt) || amt <= 0) {
      next.amount = 'Enter a valid amount';
    }
    if (!paymentMode) {
      next.paymentMode = 'Select payment mode';
    }
    if (!referenceNumber.trim()) {
      next.referenceNumber = 'Reference number / UTR is required';
    }
    if (!depositDate) {
      next.depositDate = 'Deposit date is required';
    }
    if (!image) {
      next.image = 'Payment screenshot is required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [
    amount,
    depositDate,
    image,
    paymentMode,
    referenceNumber,
    selectedBankId,
  ]);

  const onPickImage = useCallback(async () => {
    try {
      const picked = await pickPaymentScreenshot();
      if (picked) {
        setImage(picked);
        setErrors(prev => ({ ...prev, image: '' }));
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to pick image',
        'error',
      );
    }
  }, []);

  const onSubmit = useCallback(async () => {
    if (submitting) {
      return;
    }
    if (!validate() || !image) {
      showToast('Please fix the highlighted fields', 'error');
      return;
    }
    const result = await dispatch(
      createFundRequest({
        amount: Number(amount),
        paymentMode,
        referenceNumber: referenceNumber.trim(),
        utr: referenceNumber.trim(),
        depositDate,
        remarks: remarks.trim(),
        linkedBankAccountId: selectedBankId,
        image: {
          uri: image.uri,
          type: image.type,
          name: image.name,
        },
      }),
    );
    if (createFundRequest.fulfilled.match(result)) {
      showToast('Fund request submitted successfully', 'success');
      dispatch(fetchFundRequests({ refresh: true }));
      void refreshUserProfile({ includeLedger: true, silent: true });
      navigation.goBack();
    }
  }, [
    amount,
    depositDate,
    dispatch,
    image,
    navigation,
    paymentMode,
    referenceNumber,
    remarks,
    selectedBankId,
    submitting,
    validate,
  ]);

  return (
    <DmtScreen
      title="New Fund Request"
      subtitle="Select bank & submit deposit"
      onBack={() => navigation.goBack()}
      scrollable={false}
      contentStyle={styles.content}
      footer={
        <Button
          title="Submit Request"
          onPress={onSubmit}
          loading={submitting}
          disabled={submitting || !selectedBankId}
          showArrow={false}
        />
      }>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={banksRefreshing}
            onRefresh={() => loadBanks(true)}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }>
        <Animated.View entering={FadeInUp.duration(350)}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Select Bank Account</Text>
            <Pressable onPress={() => loadBanks(true)} hitSlop={8}>
              <MaterialCommunityIcons
                name="refresh"
                size={20}
                color={Colors.primary}
              />
            </Pressable>
          </View>
          <Text style={styles.sectionHint}>
            Choose one registered bank account. Account details are loaded from
            your profile — no manual entry needed.
          </Text>

          {banksLoading && bankAccounts.length === 0 ? (
            <BankAccountsSkeleton />
          ) : banksError && bankAccounts.length === 0 ? (
            <View style={styles.errorBlock}>
              <EmptyState
                icon="bank-off-outline"
                title="Unable to load banks"
                subtitle={banksError}
              />
              <Button
                title="Retry"
                onPress={() => loadBanks()}
                showArrow={false}
              />
            </View>
          ) : bankAccounts.length === 0 ? (
            <View style={styles.errorBlock}>
              <EmptyState
                icon="bank-outline"
                title="No bank account found."
                subtitle="Add a bank account to your retailer profile, then pull to refresh."
              />
            </View>
          ) : (
            bankAccounts.map(account => (
              <BankCard
                key={account.id}
                account={account}
                selected={selectedBankId === account.id}
                onPress={() => {
                  setSelectedBankId(account.id);
                  setErrors(prev => ({ ...prev, bank: '' }));
                }}
              />
            ))
          )}
          {errors.bank ? <Text style={styles.error}>{errors.bank}</Text> : null}

          {selectedBank ? (
            <View style={styles.selectedBanner}>
              <MaterialCommunityIcons
                name="check-decagram"
                size={18}
                color={Colors.successDark}
              />
              <Text style={styles.selectedBannerText}>
                Selected · {selectedBank.bankName}
              </Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>Request Details</Text>

          <FormField
            label="Amount (₹)"
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="Enter amount"
            error={errors.amount}
          />

          <Text style={styles.fieldLabel}>Payment Mode</Text>
          <View style={styles.modeGrid}>
            {PAYMENT_MODES.map(mode => {
              const active = paymentMode === mode;
              return (
                <Pressable
                  key={mode}
                  onPress={() => {
                    setPaymentMode(mode);
                    setErrors(prev => ({ ...prev, paymentMode: '' }));
                  }}
                  style={[styles.modeChip, active && styles.modeChipActive]}>
                  <Text
                    style={[styles.modeText, active && styles.modeTextActive]}>
                    {mode}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.paymentMode ? (
            <Text style={styles.error}>{errors.paymentMode}</Text>
          ) : null}

          <FormField
            label="Reference Number / UTR"
            value={referenceNumber}
            onChangeText={setReferenceNumber}
            autoCapitalize="characters"
            placeholder="Enter UTR / reference"
            error={errors.referenceNumber}
          />

          <Text style={styles.fieldLabel}>Deposit Date</Text>
          <Pressable
            style={[
              styles.dateField,
              errors.depositDate ? styles.dateError : null,
            ]}
            onPress={() => setShowDatePicker(true)}>
            <MaterialCommunityIcons
              name="calendar"
              size={20}
              color={Colors.primary}
            />
            <Text style={styles.dateText}>{formatDisplayDate(depositDate)}</Text>
          </Pressable>
          {errors.depositDate ? (
            <Text style={styles.error}>{errors.depositDate}</Text>
          ) : null}
          {showDatePicker ? (
            <DateTimePicker
              value={
                depositDate ? new Date(`${depositDate}T00:00:00`) : new Date()
              }
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              maximumDate={new Date()}
              onChange={(_, date) => {
                setShowDatePicker(Platform.OS === 'ios');
                if (date) {
                  setDepositDate(toIsoDate(date));
                  setErrors(prev => ({ ...prev, depositDate: '' }));
                }
              }}
            />
          ) : null}

          <FormField
            label="Remarks (optional)"
            value={remarks}
            onChangeText={setRemarks}
            placeholder="Add remarks"
            multiline
            style={styles.remarks}
          />

          <Text style={styles.fieldLabel}>Payment Screenshot</Text>
          {image ? (
            <View style={styles.previewCard}>
              <Image source={{ uri: image.uri }} style={styles.previewImage} />
              <View style={styles.previewActions}>
                <Pressable onPress={onPickImage} style={styles.previewBtn}>
                  <MaterialCommunityIcons
                    name="image-edit-outline"
                    size={18}
                    color={Colors.primary}
                  />
                  <Text style={styles.previewBtnText}>Change</Text>
                </Pressable>
                <Pressable
                  onPress={() => setImage(null)}
                  style={styles.previewBtn}>
                  <MaterialCommunityIcons
                    name="trash-can-outline"
                    size={18}
                    color={Colors.danger}
                  />
                  <Text
                    style={[styles.previewBtnText, { color: Colors.danger }]}>
                    Remove
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable style={styles.uploadBox} onPress={onPickImage}>
              <MaterialCommunityIcons
                name="cloud-upload-outline"
                size={28}
                color={Colors.primary}
              />
              <Text style={styles.uploadTitle}>Upload Payment Screenshot</Text>
              <Text style={styles.uploadHint}>Camera or Gallery · Max 5 MB</Text>
            </Pressable>
          )}
          {errors.image ? <Text style={styles.error}>{errors.image}</Text> : null}
        </Animated.View>
      </ScrollView>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingBottom: 0,
  },
  scroll: {
    paddingBottom: Spacing['5xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  sectionHint: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
    lineHeight: 20,
    marginBottom: Spacing.md,
  },
  selectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secureBg,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  selectedBannerText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.successDark,
  },
  errorBlock: {
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  fieldLabel: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.md,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  modeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  modeChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  modeChipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.helpBg,
  },
  modeText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  modeTextActive: {
    color: Colors.primary,
    fontFamily: FontFamily.semiBold,
  },
  dateField: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dateError: {
    borderColor: Colors.danger,
  },
  dateText: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  remarks: {
    minHeight: 90,
    textAlignVertical: 'top',
    paddingTop: Spacing.md,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    borderRadius: Radius.lg,
    backgroundColor: Colors.helpBg,
    paddingVertical: Spacing['3xl'],
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  uploadTitle: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  uploadHint: {
    marginTop: 4,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  previewCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    marginBottom: Spacing.md,
    ...Shadow.soft,
  },
  previewImage: {
    width: '100%',
    height: 220,
  },
  previewActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: Spacing.md,
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  previewBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.primary,
  },
  error: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginBottom: Spacing.md,
    marginTop: -Spacing.sm,
  },
});

export const CreateFundRequestScreen = memo(CreateFundRequestScreenComponent);
