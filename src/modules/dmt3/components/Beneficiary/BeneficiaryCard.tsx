import React, { memo } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { BankLogoBadge } from '@/components/common/BankLogoBadge';
import { Colors } from '@/constants/colors';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { Beneficiary } from '@/modules/dmt3/types';

interface BeneficiaryCardProps {
  item: Beneficiary;
  deleting?: boolean;
  verifying?: boolean;
  selected?: boolean;
  onTransfer: () => void;
  onDelete: () => void;
  onDetails: () => void;
  onVerify?: () => void;
}

const BeneficiaryCardComponent = ({
  item,
  deleting,
  verifying,
  selected,
  onTransfer,
  onDelete,
  onDetails,
  onVerify,
}: BeneficiaryCardProps) => {
  const busy = Boolean(deleting || verifying);
  const canTransfer = item.verified && !busy;

  return (
    <View style={[styles.card, selected ? styles.cardSelected : null]}>
      <View style={styles.top}>
        <BankLogoBadge ifsc={item.ifsc} bankName={item.bankName} size={48} />
        <View style={styles.copy}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <View
              style={[
                styles.badge,
                item.verified ? styles.badgeOk : styles.badgeDanger,
              ]}>
              <MaterialCommunityIcons
                name={item.verified ? 'check-decagram' : 'alert-circle-outline'}
                size={14}
                color={item.verified ? Colors.success : Colors.danger}
              />
              <Text
                style={[
                  styles.badgeText,
                  { color: item.verified ? Colors.success : Colors.danger },
                ]}>
                {item.verified ? 'VERIFIED' : 'NOT VERIFIED'}
              </Text>
            </View>
          </View>
          <Text style={styles.bank} numberOfLines={1}>
            {item.bankName || 'Bank'}
          </Text>
        </View>
      </View>

      <View style={styles.metaBox}>
        <MetaRow label="Account" value={item.accountMasked || '————'} />
        <View style={styles.metaDivider} />
        <MetaRow label="IFSC" value={item.ifsc || '—'} />
        <View style={styles.metaDivider} />
        <MetaRow
          label="Mobile"
          value={item.mobile ? `+91 ${item.mobile}` : '—'}
        />
        <View style={styles.metaDivider} />
        <MetaRow
          label="Verification"
          value={item.verified ? 'VERIFIED' : 'NOT VERIFIED'}
        />
      </View>

      {!item.verified ? (
        <Text style={styles.verifyHint}>
          Please verify beneficiary before making payment.
        </Text>
      ) : null}

      {!item.verified && onVerify ? (
        <Pressable
          style={[styles.verifyBtn, verifying ? styles.verifyBtnBusy : null]}
          onPress={onVerify}
          disabled={busy}
          accessibilityLabel="Verify beneficiary">
          {verifying ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={16}
                color={Colors.white}
              />
              <Text style={styles.verifyBtnText}>Verify Beneficiary</Text>
            </>
          )}
        </Pressable>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={[styles.button, styles.detailsBtn]}
          onPress={onDetails}
          disabled={busy}
          accessibilityLabel="Bank account details">
          <MaterialCommunityIcons
            name="card-account-details-outline"
            size={16}
            color={Colors.dmtPrimary}
          />
          <Text style={styles.detailsText}>Details</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.deleteBtn]}
          onPress={onDelete}
          disabled={busy}
          accessibilityLabel="Delete beneficiary">
          {deleting ? (
            <ActivityIndicator size="small" color={Colors.danger} />
          ) : (
            <>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={16}
                color={Colors.danger}
              />
              <Text style={styles.deleteText}>Delete</Text>
            </>
          )}
        </Pressable>
        <Pressable
          style={[
            styles.button,
            styles.transferBtn,
            !canTransfer ? styles.transferDisabled : null,
          ]}
          onPress={onTransfer}
          disabled={!canTransfer}
          accessibilityLabel="Transfer money"
          accessibilityState={{ disabled: !canTransfer }}>
          <MaterialCommunityIcons
            name="bank-transfer"
            size={16}
            color={Colors.white}
          />
          <Text style={styles.transferText}>Transfer</Text>
        </Pressable>
      </View>
    </View>
  );
};

const MetaRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.metaRow}>
    <Text style={styles.metaLabel}>{label}</Text>
    <Text style={styles.metaValue}>{value}</Text>
  </View>
);

interface BankAccountDetailsModalProps {
  visible: boolean;
  item: Beneficiary | null;
  onClose: () => void;
  onTransfer: () => void;
  onVerify?: () => void;
  verifying?: boolean;
}

const BankAccountDetailsModalComponent = ({
  visible,
  item,
  onClose,
  onTransfer,
  onVerify,
  verifying,
}: BankAccountDetailsModalProps) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onClose}>
    <Pressable style={styles.modalBackdrop} onPress={onClose}>
      <Pressable style={styles.modalCard} onPress={e => e.stopPropagation()}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Bank Account Details</Text>
          <Pressable onPress={onClose} hitSlop={10}>
            <MaterialCommunityIcons
              name="close"
              size={22}
              color={Colors.heading}
            />
          </Pressable>
        </View>
        {item ? (
          <>
            <Text style={styles.modalName}>{item.name}</Text>
            <Text style={styles.modalBank}>{item.bankName}</Text>
            <View style={styles.modalMeta}>
              <MetaRow label="Account" value={item.accountMasked} />
              <MetaRow label="Full Account" value={item.accountNumber || '—'} />
              <MetaRow label="IFSC" value={item.ifsc || '—'} />
              <MetaRow
                label="Mobile"
                value={item.mobile ? `+91 ${item.mobile}` : '—'}
              />
              <MetaRow label="Type" value={item.accountType || '—'} />
              <MetaRow
                label="Verification"
                value={item.verified ? 'VERIFIED' : 'NOT VERIFIED'}
              />
            </View>
            {!item.verified ? (
              <Text style={styles.verifyHint}>
                Please verify beneficiary before making payment.
              </Text>
            ) : null}
            {!item.verified && onVerify ? (
              <Pressable
                style={[styles.verifyBtn, styles.modalVerify]}
                onPress={onVerify}
                disabled={verifying}>
                {verifying ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Text style={styles.verifyBtnText}>Verify Beneficiary</Text>
                )}
              </Pressable>
            ) : null}
            <Pressable
              style={[
                styles.modalTransfer,
                !item.verified ? styles.transferDisabled : null,
              ]}
              onPress={onTransfer}
              disabled={!item.verified || verifying}>
              <Text style={styles.transferText}>Transfer Money</Text>
            </Pressable>
          </>
        ) : null}
      </Pressable>
    </Pressable>
  </Modal>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.soft,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#FFF7F2',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    gap: Spacing.md,
  },
  copy: { flex: 1, minWidth: 0 },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  name: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
    flexShrink: 1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    gap: 4,
  },
  badgeOk: {
    backgroundColor: Colors.secureBg,
  },
  badgeDanger: {
    backgroundColor: '#FEF2F2',
  },
  badgeText: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
  },
  bank: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
    marginTop: 4,
  },
  metaBox: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm + 2,
    gap: Spacing.md,
  },
  metaDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  metaLabel: {
    fontFamily: FontFamily.regular,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  metaValue: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
  },
  verifyHint: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.danger,
    marginBottom: Spacing.sm,
  },
  verifyBtn: {
    minHeight: 44,
    borderRadius: Radius.lg,
    backgroundColor: Colors.dmtPrimary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.md,
    paddingHorizontal: Spacing.md,
  },
  verifyBtnBusy: {
    opacity: 0.85,
  },
  verifyBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.white,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  button: {
    flex: 1,
    minHeight: 42,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 4,
  },
  detailsBtn: {
    backgroundColor: Colors.softBlue,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  deleteBtn: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  transferBtn: {
    backgroundColor: Colors.primary,
  },
  transferDisabled: {
    backgroundColor: Colors.tabInactive,
    opacity: 0.7,
  },
  detailsText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.dmtPrimary,
  },
  deleteText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.danger,
  },
  transferText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: Colors.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: Spacing.lg,
    ...Shadow.soft,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.heading,
  },
  modalName: {
    fontFamily: FontFamily.bold,
    fontSize: FontSize.xl,
    color: Colors.heading,
  },
  modalBank: {
    marginTop: 4,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
  modalMeta: {
    backgroundColor: Colors.inputBackground,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  modalVerify: {
    marginBottom: Spacing.sm,
  },
  modalTransfer: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const BeneficiaryCard = memo(BeneficiaryCardComponent);
export const BankAccountDetailsModal = memo(BankAccountDetailsModalComponent);
