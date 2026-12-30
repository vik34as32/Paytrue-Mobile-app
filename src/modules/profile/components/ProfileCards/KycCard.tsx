import React, { memo, useCallback } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import { ProfileInfoRow } from '@/modules/profile/components/ProfileCards/ProfileInfoRow';
import { ProfileSectionCard } from '@/modules/profile/components/ProfileCards/ProfileSectionCard';
import type {
  ProfileDocument,
  ProfileKycSection,
} from '@/modules/profile/types/profileView.types';

interface KycCardProps {
  data: ProfileKycSection;
  onOpenDocument: (doc: ProfileDocument) => void;
}

const KycCardComponent = ({ data, onOpenDocument }: KycCardProps) => {
  const open = useCallback(
    (doc: ProfileDocument) => () => onOpenDocument(doc),
    [onOpenDocument],
  );

  return (
    <ProfileSectionCard title="KYC Information" icon="shield-check-outline" accent="#0EA5E9">
      <ProfileInfoRow label="KYC Status" value={data.kycStatus} icon="shield-account" />
      <ProfileInfoRow label="Mini KYC Status" value={data.miniKycStatus} icon="shield-half-full" />
      <ProfileInfoRow
        label="Biometric Status"
        value={data.biometricStatus}
        icon="fingerprint"
      />
      <ProfileInfoRow
        label="Biometric Action"
        value={data.biometricAction}
        icon="fingerprint-off"
      />
      <ProfileInfoRow
        label="Aadhaar Number"
        value={data.aadhaarMasked}
        icon="card-account-details"
      />
      <ProfileInfoRow label="PAN Number" value={data.panMasked} icon="card-text-outline" />
      <ProfileInfoRow
        label="Verification Date"
        value={data.verificationDate}
        icon="calendar-check"
        last={!data.documents.length}
      />

      {data.documents.length > 0 ? (
        <View style={styles.docs}>
          <Text style={styles.docsTitle}>Uploaded Documents</Text>
          <View style={styles.grid}>
            {data.documents.map(doc => (
              <Pressable
                key={doc.id}
                onPress={open(doc)}
                style={({ pressed }) => [
                  styles.docCard,
                  pressed && styles.docPressed,
                ]}>
                <Image source={{ uri: doc.uri }} style={styles.docImage} />
                <View style={styles.docOverlay}>
                  <MaterialCommunityIcons
                    name="magnify-plus-outline"
                    size={16}
                    color={Colors.white}
                  />
                </View>
                <Text style={styles.docLabel} numberOfLines={2}>
                  {doc.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.emptyDocs}>
          <MaterialCommunityIcons
            name="file-document-outline"
            size={28}
            color={Colors.body}
          />
          <Text style={styles.emptyText}>No documents uploaded yet</Text>
        </View>
      )}
    </ProfileSectionCard>
  );
};

const styles = StyleSheet.create({
  docs: { marginTop: Spacing.md },
  docsTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  docCard: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    maxWidth: '48%',
  },
  docPressed: { opacity: 0.85 },
  docImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: Radius.md,
    backgroundColor: Colors.softBlue,
  },
  docOverlay: {
    position: 'absolute',
    top: Spacing.xs,
    right: Spacing.xs,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(15,23,42,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docLabel: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    textAlign: 'center',
  },
  emptyDocs: {
    marginTop: Spacing.md,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.xs,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.body,
  },
});

export const KycCard = memo(KycCardComponent);
