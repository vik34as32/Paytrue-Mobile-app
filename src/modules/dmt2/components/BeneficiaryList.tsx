import React, { memo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Button } from '@/components/common/Button';
import { Colors } from '@/constants/colors';
import { Spacing } from '@/constants/spacing';
import {
  BeneficiaryCard,
} from '@/modules/dmt/components/Beneficiary/BeneficiaryCard';
import { EmptyState } from '@/modules/dmt/components/EmptyState';
import { SkeletonLoader } from '@/modules/dmt/components/SkeletonLoader';
import type { Beneficiary } from '@/modules/dmt2/types';

interface BeneficiaryListProps {
  items: Beneficiary[];
  loading?: boolean;
  refreshing?: boolean;
  error?: string | null;
  deletingId?: string | null;
  verifyingId?: string | null;
  selectedId?: string | null;
  onRefresh: () => void;
  onRetry: () => void;
  onTransfer: (id: string) => void;
  onDelete: (id: string) => void;
  onDetails: (id: string) => void;
  onVerify: (id: string) => void;
  onAdd: () => void;
}

const BeneficiaryListComponent = ({
  items,
  loading,
  refreshing,
  error,
  deletingId,
  verifyingId,
  selectedId,
  onRefresh,
  onRetry,
  onTransfer,
  onDelete,
  onDetails,
  onVerify,
  onAdd,
}: BeneficiaryListProps) => {
  if (loading && items.length === 0) {
    return (
      <View style={styles.pad}>
        <SkeletonLoader />
      </View>
    );
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.pad}>
        <EmptyState
          icon="alert-circle-outline"
          title="Unable to load beneficiaries"
          subtitle={error}
        />
        <Button title="Retry" onPress={onRetry} showArrow={false} />
      </View>
    );
  }

  if (!items.length) {
    return (
      <View style={styles.pad}>
        <EmptyState
          icon="account-plus-outline"
          title="No Beneficiary Found"
          subtitle="Add your first beneficiary to start transferring money."
        />
        <Button title="Add Beneficiary" onPress={onAdd} showArrow={false} />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={Boolean(refreshing)}
          onRefresh={onRefresh}
          tintColor={Colors.primary}
          colors={[Colors.primary]}
        />
      }
      renderItem={({ item }) => (
        <BeneficiaryCard
          item={item}
          selected={selectedId === item.id}
          deleting={deletingId === item.id}
          verifying={verifyingId === item.id}
          onTransfer={() => onTransfer(item.id)}
          onDelete={() => onDelete(item.id)}
          onDetails={() => onDetails(item.id)}
          onVerify={() => onVerify(item.id)}
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  pad: {
    paddingTop: Spacing.md,
    gap: Spacing.lg,
  },
  list: {
    paddingBottom: 120,
    flexGrow: 1,
  },
});

export const BeneficiaryList = memo(BeneficiaryListComponent);
