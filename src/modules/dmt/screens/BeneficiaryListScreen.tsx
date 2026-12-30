import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  BankAccountDetailsModal,
} from '@/modules/dmt/components/Beneficiary/BeneficiaryCard';
import { RemitterSummaryCard } from '@/modules/dmt/components/Beneficiary/RemitterSummaryCard';
import { VerifyOtpBottomSheet } from '@/modules/dmt/components/Beneficiary/VerifyOtpBottomSheet';
import { BeneficiaryList } from '@/modules/dmt/components/BeneficiaryList';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { useBeneficiaries } from '@/modules/dmt/hooks/useBeneficiaries';
import { useVerifyBeneficiary } from '@/modules/dmt/hooks/useVerifyBeneficiary';
import type { DmtStackParamList } from '@/modules/dmt/navigation/types';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import { useDmtStore } from '@/modules/dmt/store/dmt.store';
import type { Beneficiary } from '@/modules/dmt/types';
import { pickReferenceKey } from '@/modules/dmt/utils/mappers';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<DmtStackParamList, 'BeneficiaryList'>;

const BeneficiaryListScreenComponent = ({ navigation }: Props) => {
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [detailsItem, setDetailsItem] = useState<Beneficiary | null>(null);
  const [otpVisible, setOtpVisible] = useState(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [pendingVerifyId, setPendingVerifyId] = useState<string | null>(null);
  const [pendingVerifyRef, setPendingVerifyRef] = useState('');

  const remitter = useDmtStore(state => state.remitter);
  const selectedBeneficiary = useDmtStore(state => state.selectedBeneficiary);
  const setSelectedBeneficiary = useDmtStore(
    state => state.setSelectedBeneficiary,
  );
  const setTransferDraft = useDmtStore(state => state.setTransferDraft);
  const setWorkflowStep = useDmtStore(state => state.setWorkflowStep);
  const showToast = useDmtStore(state => state.showToast);
  const verifyBeneficiary = useVerifyBeneficiary();

  const mobile = remitter?.mobile || '';
  const {
    data: beneficiaries = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useBeneficiaries(mobile, Boolean(mobile));

  useFocusEffect(
    useCallback(() => {
      setWorkflowStep('beneficiary');
      if (mobile) {
        void refetch();
      }
    }, [mobile, refetch, setWorkflowStep]),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return beneficiaries;
    }
    return beneficiaries.filter(
      item =>
        item.name.toLowerCase().includes(q) ||
        item.bankName.toLowerCase().includes(q) ||
        item.accountMasked.includes(q) ||
        item.accountNumber.includes(q) ||
        item.ifsc.toLowerCase().includes(q) ||
        (item.mobile || '').includes(q),
    );
  }, [beneficiaries, query]);

  const goTransfer = useCallback(
    (beneficiary: Beneficiary) => {
      if (!beneficiary.verified) {
        showToast('Please verify beneficiary before making payment.');
        return;
      }
      setSelectedBeneficiary(beneficiary);
      setTransferDraft({ mode: 'IMPS', amount: '', remarks: '' });
      setWorkflowStep('transfer');
      navigation.navigate('TransferMoney', {
        beneficiaryId: beneficiary.id,
        beneficiaryName: beneficiary.name,
        accountNumber: beneficiary.accountNumber,
        bankName: beneficiary.bankName,
        ifsc: beneficiary.ifsc,
        senderMobile: mobile,
      });
    },
    [
      mobile,
      navigation,
      setSelectedBeneficiary,
      setTransferDraft,
      setWorkflowStep,
      showToast,
    ],
  );

  const onTransfer = useCallback(
    (beneficiaryId: string) => {
      const beneficiary = beneficiaries.find(item => item.id === beneficiaryId);
      if (!beneficiary) {
        return;
      }
      goTransfer(beneficiary);
    },
    [beneficiaries, goTransfer],
  );

  const onDetails = useCallback(
    (beneficiaryId: string) => {
      const beneficiary = beneficiaries.find(item => item.id === beneficiaryId);
      if (beneficiary) {
        setDetailsItem(beneficiary);
      }
    },
    [beneficiaries],
  );

  const finishVerified = useCallback(
    async (beneficiaryId: string) => {
      showToast('Beneficiary verified successfully');
      const { data: list } = await refetch();
      const updated = (list || beneficiaries).find(
        item => item.id === beneficiaryId,
      );
      if (updated) {
        setSelectedBeneficiary(updated);
        if (detailsItem?.id === beneficiaryId) {
          setDetailsItem(updated);
        }
      }
    },
    [
      beneficiaries,
      detailsItem?.id,
      refetch,
      setSelectedBeneficiary,
      showToast,
    ],
  );

  const onVerify = useCallback(
    async (beneficiaryId: string) => {
      const beneficiary = beneficiaries.find(item => item.id === beneficiaryId);
      if (!beneficiary || !mobile) {
        return;
      }
      if (beneficiary.verified) {
        showToast('Beneficiary is already verified');
        return;
      }

      setVerifyingId(beneficiaryId);
      setOtpError(null);
      try {
        const result = await verifyBeneficiary.mutateAsync({
          beneficiaryId,
          senderMobile: mobile,
          referenceKey: remitter?.referenceKey,
        });

        const ref =
          result.referenceKey ||
          pickReferenceKey(result.raw) ||
          remitter?.referenceKey ||
          '';
        const fromResponse = result.beneficiaries.find(
          item => item.id === beneficiaryId,
        );
        const alreadyVerified = fromResponse?.verified === true;

        if (alreadyVerified) {
          setOtpVisible(false);
          await finishVerified(beneficiaryId);
          return;
        }

        if (ref) {
          setPendingVerifyId(beneficiaryId);
          setPendingVerifyRef(ref);
          setOtpVisible(true);
          showToast('OTP sent for beneficiary verification');
          return;
        }

        // No OTP required — refresh and confirm status from list API
        const { data: list } = await refetch();
        const refreshed = (list || []).find(item => item.id === beneficiaryId);
        if (refreshed?.verified) {
          await finishVerified(beneficiaryId);
          return;
        }
        showToast(
          'Verification initiated. Enter OTP if received, or refresh the list.',
        );
      } catch (err) {
        const message = getErrorMessage(err, 'Unable to verify beneficiary');
        // Backend may require OTP with an existing remitter reference
        if (/otp/i.test(message) && remitter?.referenceKey) {
          setPendingVerifyId(beneficiaryId);
          setPendingVerifyRef(remitter.referenceKey);
          setOtpVisible(true);
          setOtpError(message);
          return;
        }
        showToast(message);
      } finally {
        setVerifyingId(null);
      }
    },
    [
      beneficiaries,
      finishVerified,
      mobile,
      refetch,
      remitter?.referenceKey,
      showToast,
      verifyBeneficiary,
    ],
  );

  const onVerifyOtp = useCallback(
    async (otp: string) => {
      if (otp.length !== 6) {
        setOtpError('Enter the complete 6-digit OTP');
        return;
      }
      if (!pendingVerifyId || !pendingVerifyRef) {
        setOtpError('Beneficiary reference missing');
        return;
      }
      setOtpError(null);
      try {
        await verifyBeneficiary.mutateAsync({
          beneficiaryId: pendingVerifyId,
          otp,
          referenceKey: pendingVerifyRef,
          senderMobile: mobile,
        });
        setOtpVisible(false);
        await finishVerified(pendingVerifyId);
        setPendingVerifyId(null);
        setPendingVerifyRef('');
      } catch (err) {
        setOtpError(getErrorMessage(err, 'Invalid OTP'));
      }
    },
    [finishVerified, mobile, pendingVerifyId, pendingVerifyRef, verifyBeneficiary],
  );

  const onDelete = useCallback(
    (beneficiaryId: string) => {
      const beneficiary = beneficiaries.find(item => item.id === beneficiaryId);
      if (!beneficiary || !mobile) {
        return;
      }

      Alert.alert(
        'Delete Beneficiary',
        'Are you sure you want to delete this beneficiary?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              setDeletingId(beneficiaryId);
              try {
                await dmtService.deleteBeneficiary({
                  beneficiaryId,
                  senderMobile: mobile,
                });
                showToast('Beneficiary deleted successfully.');
                if (selectedBeneficiary?.id === beneficiaryId) {
                  setSelectedBeneficiary(null);
                }
                if (detailsItem?.id === beneficiaryId) {
                  setDetailsItem(null);
                }
                await refetch();
              } catch (err) {
                showToast(
                  getErrorMessage(err, 'Unable to delete beneficiary'),
                );
              } finally {
                setDeletingId(null);
              }
            },
          },
        ],
      );
    },
    [
      beneficiaries,
      detailsItem?.id,
      mobile,
      refetch,
      selectedBeneficiary?.id,
      setSelectedBeneficiary,
      showToast,
    ],
  );

  const errorMessage =
    error instanceof Error
      ? error.message
      : isError
        ? 'Unable to load beneficiaries'
        : null;

  const showFab = beneficiaries.length > 0;

  return (
    <View style={styles.root}>
      <DmtScreen
        title="Beneficiaries"
        subtitle="Linked bank accounts for this remitter"
        onBack={() => navigation.goBack()}
        scrollable={false}
        contentStyle={styles.content}>
        <RemitterSummaryCard
          remitter={remitter}
          beneficiaryCount={beneficiaries.length}
        />

        <View style={styles.searchBox}>
          <Icon name="search" size={18} color={Colors.body} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search name, bank, account"
            placeholderTextColor={Colors.tabInactive}
            style={styles.searchInput}
          />
        </View>

        {beneficiaries.length > 0 ? (
          <Text style={styles.count}>
            {filtered.length} beneficiary account
            {filtered.length === 1 ? '' : 's'}
          </Text>
        ) : null}

        <BeneficiaryList
          items={filtered}
          loading={isLoading}
          refreshing={isFetching && !isLoading}
          error={errorMessage}
          deletingId={deletingId}
          verifyingId={verifyingId}
          selectedId={selectedBeneficiary?.id}
          onRefresh={() => void refetch()}
          onRetry={() => void refetch()}
          onTransfer={onTransfer}
          onDelete={onDelete}
          onDetails={onDetails}
          onVerify={id => void onVerify(id)}
          onAdd={() => navigation.navigate('AddBeneficiary')}
        />
      </DmtScreen>

      {showFab ? (
        <Pressable
          style={styles.fab}
          onPress={() => navigation.navigate('AddBeneficiary')}>
          <Icon name="add" size={28} color={Colors.white} />
          <Text style={styles.fabText}>Add Beneficiary</Text>
        </Pressable>
      ) : null}

      <BankAccountDetailsModal
        visible={Boolean(detailsItem)}
        item={detailsItem}
        verifying={detailsItem ? verifyingId === detailsItem.id : false}
        onClose={() => setDetailsItem(null)}
        onVerify={() => {
          if (detailsItem) {
            void onVerify(detailsItem.id);
          }
        }}
        onTransfer={() => {
          if (!detailsItem) {
            return;
          }
          const item = detailsItem;
          setDetailsItem(null);
          goTransfer(item);
        }}
      />

      <VerifyOtpBottomSheet
        visible={otpVisible}
        title="Verify Beneficiary"
        subtitle={`Enter OTP sent to remitter ${
          mobile ? `+91 ${mobile}` : ''
        }`}
        loading={verifyBeneficiary.isPending}
        error={otpError}
        onClose={() => {
          setOtpVisible(false);
          setOtpError(null);
        }}
        onVerify={onVerifyOtp}
        autoFocusResetKey={pendingVerifyRef}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {
    flex: 1,
    paddingBottom: 0,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    height: 48,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.base,
    color: Colors.heading,
  },
  count: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginBottom: Spacing.md,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: Spacing['2xl'],
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    ...Shadow.button,
  },
  fabText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
    color: Colors.white,
  },
});

export const BeneficiaryListScreen = memo(BeneficiaryListScreenComponent);
