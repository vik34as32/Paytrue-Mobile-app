import React, { memo, useMemo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { InfoCard } from '@/components/profile/InfoCard';
import type { ProfileInfoRowData } from '@/components/profile/InfoRow';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type {
  ProfileBankSection,
  ProfileDocument,
} from '@/modules/profile/types/profileView.types';

interface BankDetailsCardProps {
  data: ProfileBankSection;
  theme: ProfileUiTheme;
  onOpenProof: (docs: ProfileDocument[], index: number) => void;
}

const BankDetailsCardComponent = ({
  data,
  theme,
  onOpenProof,
}: BankDetailsCardProps) => {
  const rows = useMemo<ProfileInfoRowData[]>(
    () => [
      {
        id: 'holder',
        icon: 'account-tie',
        label: 'Account Holder',
        value: data.accountHolderName,
      },
      { id: 'bank', icon: 'bank', label: 'Bank Name', value: data.bankName },
      {
        id: 'acc',
        icon: 'numeric',
        label: 'Account Number',
        value: data.accountMasked,
        copyable: true,
      },
      {
        id: 'ifsc',
        icon: 'barcode',
        label: 'IFSC',
        value: data.ifsc,
        copyable: true,
      },
      { id: 'branch', icon: 'map-marker-outline', label: 'Branch', value: data.branch },
      {
        id: 'status',
        icon: 'shield-check-outline',
        label: 'Verification Status',
        value: data.verificationStatus,
      },
    ],
    [data],
  );

  const proofs = useMemo(() => {
    const list: ProfileDocument[] = [];
    if (data.passbookUri) {
      list.push({ id: 'passbook', label: 'Passbook', uri: data.passbookUri });
    }
    if (data.cancelledChequeUri) {
      list.push({
        id: 'cheque',
        label: 'Cancelled Cheque',
        uri: data.cancelledChequeUri,
      });
    }
    return list;
  }, [data.cancelledChequeUri, data.passbookUri]);

  return (
    <View>
      <InfoCard
        title="Bank Details"
        subtitle="Primary settlement account"
        rows={rows}
        theme={theme}
      />
      {proofs.length > 0 ? (
        <View style={styles.proofs}>
          <Text style={[styles.proofTitle, { color: theme.heading }]}>
            Bank Proof Images
          </Text>
          <View style={styles.row}>
            {proofs.map((doc, index) => (
              <Pressable
                key={doc.id}
                onPress={() => onOpenProof(proofs, index)}
                style={styles.proofCard}>
                <Image source={{ uri: doc.uri }} style={styles.proofImage} />
                <Text style={[styles.proofLabel, { color: theme.body }]}>
                  {doc.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  proofs: {
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  proofTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.xs,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  proofCard: { flex: 1 },
  proofImage: {
    width: '100%',
    height: 110,
    borderRadius: Radius.lg,
    backgroundColor: '#EEF2FF',
  },
  proofLabel: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    textAlign: 'center',
  },
});

export const BankDetailsCard = memo(BankDetailsCardComponent);
