import React, { memo, useCallback, useMemo, useState } from 'react';
import {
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
import { BankAccountDetailsModal } from '@/modules/dmt/components/Beneficiary/BeneficiaryCard';
import { RemitterSummaryCard } from '@/modules/dmt/components/Beneficiary/RemitterSummaryCard';
import { BeneficiaryList } from '@/modules/dmt/components/BeneficiaryList';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { useBeneficiaries } from '@/modules/dmt2/hooks/useBeneficiaries';
import { useVerifyBeneficiary } from '@/modules/dmt2/hooks/useVerifyBeneficiary';
import type { Dmt2StackParamList } from '@/modules/dmt2/navigation/types';
import { useDmt2Store } from '@/modules/dmt2/store/dmt2.store';
import type { Beneficiary } from '@/modules/dmt2/types';
import { getErrorMessage } from '@/utils/error';

type Props = NativeStackScreenProps<Dmt2StackParamList, 'BeneficiaryList'>;

const BeneficiaryListScreenComponent = ({ navigation }: Props) => {
  const [query, setQuery] = useState('');
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [detailsItem, setDetailsItem] = useState<Beneficiary | null>(null);

  const remitter = useDmt2Store(state => state.remitter);
  const selectedBeneficiary = useDmt2Store(state => state.selectedBeneficiary);
  const setSelectedBeneficiary = useDmt2Store(
    state => state.setSelectedBeneficiary,
  );
  const setTransferDraft = useDmt2Store(state => state.setTransferDraft);
  const setWorkflowStep = useDmt2Store(state => state.setWorkflowStep);
  const showToast = useDmt2Store(state => state.showToast);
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
      try {
        const result = await verifyBeneficiary.mutateAsync({
          beneficiaryId,
          remitterMobile: mobile,
        });

        const fromResponse = result.beneficiaries.find(
          item => item.id === beneficiaryId,
        );
        if (fromResponse?.verified === true) {
          await finishVerified(beneficiaryId);
          return;
        }

        const { data: list } = await refetch();
        const refreshed = (list || []).find(item => item.id === beneficiaryId);
        if (refreshed?.verified) {
          await finishVerified(beneficiaryId);
          return;
        }
        showToast('Verification submitted. Pull to refresh if status is pending.');
      } catch (err) {
        showToast(getErrorMessage(err, 'Unable to verify beneficiary'));
      } finally {
        setVerifyingId(null);
      }
    },
    [
      beneficiaries,
      finishVerified,
      mobile,
      refetch,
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
          deletingId={null}
          verifyingId={verifyingId}
          selectedId={selectedBeneficiary?.id}
          onRefresh={() => void refetch()}
          onRetry={() => void refetch()}
          onTransfer={onTransfer}
          onDelete={() => {
            showToast('Delete is not available in DMT2');
          }}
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
