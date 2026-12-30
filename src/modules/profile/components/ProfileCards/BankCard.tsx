import React, { memo, useCallback } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { ProfileInfoRow } from '@/modules/profile/components/ProfileCards/ProfileInfoRow';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';
import type {
  ProfileBankSection,
  ProfileDocument,
} from '@/modules/profile/types/profileView.types';

interface BankCardProps {
  data: ProfileBankSection;
  onOpenDocument: (doc: ProfileDocument) => void;
}

const BankCardComponent = ({ data, onOpenDocument }: BankCardProps) => {
  const openUri = useCallback(
    (id: string, label: string, uri: string) => () => {
      if (!uri) {
        return;
      }
      onOpenDocument({ id, label, uri });
    },
    [onOpenDocument],
  );

  return (
    <ProfileSectionCard title="Bank Details" icon="bank-outline" accent="#10B981">
      <ProfileInfoRow
        label="Account Holder Name"
        value={data.accountHolderName}
        icon="account-tie"
      />
      <ProfileInfoRow label="Bank Name" value={data.bankName} icon="bank" />
      <ProfileInfoRow
        label="Account Number"
        value={data.accountMasked}
        icon="numeric"
      />
      <ProfileInfoRow label="IFSC" value={data.ifsc} icon="barcode" />
      <ProfileInfoRow
        label="Bank Verification Status"
        value={data.verificationStatus}
        icon="check-decagram"
        last={!data.passbookUri && !data.cancelledChequeUri}
      />

      {(data.passbookUri || data.cancelledChequeUri) && (
        <View style={styles.previews}>
          <Text style={styles.previewTitle}>Document Preview</Text>
          <View style={styles.row}>
            {data.passbookUri ? (
              <Pressable
                onPress={openUri('passbook', 'Passbook', data.passbookUri)}
                style={styles.previewCard}>
                <Image
                  source={{ uri: data.passbookUri }}
                  style={styles.previewImage}
                />
                <Text style={styles.previewLabel}>Passbook</Text>
              </Pressable>
            ) : null}
            {data.cancelledChequeUri ? (
              <Pressable
                onPress={openUri(
                  'cancelled-cheque',
                  'Cancelled Cheque',
                  data.cancelledChequeUri,
                )}
                style={styles.previewCard}>
                <Image
                  source={{ uri: data.cancelledChequeUri }}
                  style={styles.previewImage}
                />
                <Text style={styles.previewLabel}>Cancelled Cheque</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}

      {!data.passbookUri && !data.cancelledChequeUri ? (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="file-image-outline"
            size={24}
            color={Colors.body}
          />
          <Text style={styles.emptyText}>No bank documents available</Text>
        </View>
      ) : null}
    </ProfileSectionCard>
  );
};

const styles = StyleSheet.create({
  previews: { marginTop: Spacing.md },
  previewTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  row: { flexDirection: 'row', gap: Spacing.sm },
  previewCard: { flex: 1 },
  previewImage: {
    width: '100%',
    height: 110,
    borderRadius: Radius.md,
    backgroundColor: Colors.softBlue,
  },
  previewLabel: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    textAlign: 'center',
  },
  empty: {
    marginTop: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const BankCard = memo(BankCardComponent);
