import React, { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { DmtScreen } from '@/modules/dmt/components/DmtScreen';
import { BankCard } from '@/modules/fundRequest/components/BankCard';
import { ReceiptViewer } from '@/modules/fundRequest/components/ReceiptViewer';
import { StatusBadge } from '@/modules/fundRequest/components/StatusBadge';
import type { FundRequestStackParamList } from '@/modules/fundRequest/navigation/types';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  clearSelected,
  fetchFundRequestDetail,
} from '@/redux/slices/fundRequestSlice';

type Props = NativeStackScreenProps<
  FundRequestStackParamList,
  'FundRequestDetail'
>;

const formatAmount = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDateTime = (value: string) => {
  if (!value) {
    return '—';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const InfoRow = ({ label, value }: { label: string; value?: string | null }) => {
  if (!value) {
    return null;
  }
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const FundRequestDetailScreenComponent = ({ navigation, route }: Props) => {
  const { requestId } = route.params;
  const dispatch = useAppDispatch();
  const { selected, detailLoading, detailError, items } = useAppSelector(
    state => state.fundRequest,
  );

  const fallback = items.find(item => item.id === requestId) || null;
  const item = selected?.id === requestId ? selected : fallback;

  useEffect(() => {
    dispatch(fetchFundRequestDetail(requestId));
    return () => {
      dispatch(clearSelected());
    };
  }, [dispatch, requestId]);

  if (detailLoading && !item) {
    return (
      <DmtScreen
        title="Request Details"
        onBack={() => navigation.goBack()}
        loading>
        <View />
      </DmtScreen>
    );
  }

  if (!item) {
    return (
      <DmtScreen title="Request Details" onBack={() => navigation.goBack()}>
        <EmptyState
          icon="file-alert-outline"
          title="Request not found"
          subtitle={detailError || 'Unable to load this fund request'}
        />
        <Button
          title="Retry"
          onPress={() => dispatch(fetchFundRequestDetail(requestId))}
          showArrow={false}
        />
      </DmtScreen>
    );
  }

  const company =
    item.companyAccount ||
    (item.bankName
      ? {
          id: item.bankAccountId || item.id,
          bankName: item.bankName,
          accountHolderName: item.accountHolderName,
          accountNumber: item.accountNumber,
          ifsc: item.ifsc,
          branch: item.branch,
          raw: {},
        }
      : null);

  const statusUpper = String(item.status || '').toUpperCase();
  const showApproval =
    statusUpper.includes('APPROVE') ||
    Boolean(item.approvedAt || item.approvalRemarks || item.approvedBy);
  const showRejection =
    statusUpper.includes('REJECT') ||
    Boolean(item.rejectedAt || item.rejectionRemarks || item.rejectedBy);

  return (
    <DmtScreen
      title="Request Details"
      subtitle={item.reference || item.referenceNumber || item.id}
      onBack={() => navigation.goBack()}>
      <Animated.View entering={FadeInUp.duration(350)}>
        <View style={styles.hero}>
          <StatusBadge status={item.status} />
          <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
          <Text style={styles.heroRef}>
            {item.reference || item.referenceNumber || item.id}
          </Text>
        </View>

        <Section title="Request Information">
          <InfoRow label="Reference" value={item.reference || item.id} />
          <InfoRow label="Status" value={String(item.status)} />
          <InfoRow label="Amount" value={formatAmount(item.amount)} />
          <InfoRow label="Payment Mode" value={item.paymentMode} />
          <InfoRow label="Funding Mode" value={item.fundingMode} />
          <InfoRow label="Deposit Date" value={formatDateTime(item.depositDate)} />
          <InfoRow label="Created Date" value={formatDateTime(item.createdAt)} />
          <InfoRow label="Updated Date" value={formatDateTime(item.updatedAt)} />
          <InfoRow label="UTR" value={item.utr} />
          <InfoRow label="Reference Number" value={item.referenceNumber} />
          <InfoRow label="Remarks" value={item.remarks} />
          <InfoRow label="Admin Remarks" value={item.adminRemarks} />
        </Section>

        {company ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Company Account</Text>
            <BankCard account={company} />
          </View>
        ) : null}

        {item.requester ? (
          <Section title="Requester">
            <InfoRow label="Retailer Name" value={item.requester.name} />
            <InfoRow label="Retailer Code" value={item.requester.code} />
            <InfoRow label="Mobile" value={item.requester.mobile} />
            <InfoRow label="Email" value={item.requester.email} />
          </Section>
        ) : null}

        {item.approver ? (
          <Section title="Approver">
            <InfoRow label="Name" value={item.approver.name} />
            <InfoRow label="Role" value={item.approver.role} />
            <InfoRow label="Mobile" value={item.approver.mobile} />
          </Section>
        ) : null}

        {showApproval ? (
          <Section title="Approval Information">
            <InfoRow
              label="Approved By"
              value={item.approvedBy || item.approver?.name}
            />
            <InfoRow label="Approved Date" value={formatDateTime(item.approvedAt)} />
            <InfoRow
              label="Approval Remarks"
              value={item.approvalRemarks || item.adminRemarks}
            />
          </Section>
        ) : null}

        {showRejection ? (
          <Section title="Rejection Information">
            <InfoRow
              label="Rejected By"
              value={item.rejectedBy || item.approver?.name}
            />
            <InfoRow
              label="Rejected Date"
              value={formatDateTime(item.rejectedAt)}
            />
            <InfoRow
              label="Rejection Remarks"
              value={item.rejectionRemarks || item.adminRemarks}
            />
          </Section>
        ) : null}

        {item.imageUrl ? (
          <Section title="Receipt">
            <ReceiptViewer uri={item.imageUrl} />
          </Section>
        ) : null}

        {detailError ? (
          <Text style={styles.warn}>
            Showing cached details. Refresh failed: {detailError}
          </Text>
        ) : null}
      </Animated.View>
    </DmtScreen>
  );
};

const styles = StyleSheet.create({
  hero: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    alignItems: 'flex-start',
    ...Shadow.soft,
  },
  amount: {
    marginTop: Spacing.md,
    fontFamily: FontFamily.bold,
    fontSize: 28,
    color: Colors.heading,
  },
  heroRef: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  section: {
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  infoLabel: {
    width: '40%',
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.tabInactive,
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  warn: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.warning,
    marginBottom: Spacing.lg,
  },
});

export const FundRequestDetailScreen = memo(FundRequestDetailScreenComponent);
