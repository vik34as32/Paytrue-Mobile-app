import React, { memo, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Input } from '@/components/common/Input';
import { DocumentPreviewModal } from '@/components/profile/DocumentPreviewModal';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import type { RetailerProfileView } from '@/modules/profile/types/profileView.types';
import { DocumentUploadCard } from '@/screens/Profile/EditProfile/components/DocumentUploadCard';
import type { ProfileEditSchema } from '@/screens/Profile/EditProfile/validation/profile.schema';

interface KYCDocumentsStepProps {
  theme: ProfileUiTheme;
  view: RetailerProfileView;
  control: Control<ProfileEditSchema>;
  errors: FieldErrors<ProfileEditSchema>;
  ownerPhotoUri?: string;
  onOwnerPhotoChange: (image: { uri: string } | null) => void;
}

const KYCDocumentsStepComponent = ({
  theme,
  view,
  control,
  errors,
  ownerPhotoUri,
  onOwnerPhotoChange,
}: KYCDocumentsStepProps) => {
  const registeredDocs = useMemo(
    () =>
      view.kyc.documents.filter(d =>
        ['aadhaar-front', 'aadhaar-back', 'pan', 'owner-photo'].includes(d.id),
      ),
    [view.kyc.documents],
  );
  const [previewIndex, setPreviewIndex] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <View>
      <View
        style={[
          styles.card,
          Shadow.soft,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}>
        <Controller
          control={control}
          name="pan"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="PAN Number"
              value={value}
              onChangeText={text => onChange(text.toUpperCase())}
              onBlur={onBlur}
              autoCapitalize="characters"
              maxLength={10}
              error={errors.pan?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="aadhaar"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Aadhaar Number"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              keyboardType="number-pad"
              maxLength={12}
              error={errors.aadhaar?.message}
            />
          )}
        />
      </View>

      {registeredDocs.length ? (
        <View
          style={[
            styles.card,
            Shadow.soft,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Text style={[styles.sectionTitle, { color: theme.heading }]}>
            Registered KYC Images
          </Text>
          <Text style={[styles.sectionHint, { color: theme.body }]}>
            Tap to preview. Front/back uploads stay on the web portal — this
            app updates numbers + owner photo via the existing API.
          </Text>
          <View style={styles.docGrid}>
            {registeredDocs.map((doc, index) => (
              <Pressable
                key={doc.id}
                style={[styles.docTile, { backgroundColor: theme.muted }]}
                onPress={() => {
                  setPreviewIndex(index);
                  setPreviewOpen(true);
                }}>
                <Image source={{ uri: doc.uri }} style={styles.docImage} />
                <Text
                  style={[styles.docLabel, { color: theme.heading }]}
                  numberOfLines={1}>
                  {doc.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <DocumentUploadCard
        label="Owner Photo"
        hint="Clear face photo for KYC · camera / gallery / crop"
        uri={ownerPhotoUri}
        theme={theme}
        aspectHint="square"
        onChange={onOwnerPhotoChange}
        status={ownerPhotoUri ? 'uploaded' : 'idle'}
      />

      <DocumentPreviewModal
        visible={previewOpen}
        documents={registeredDocs}
        index={previewIndex}
        onClose={() => setPreviewOpen(false)}
        onIndexChange={setPreviewIndex}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  sectionHint: {
    marginTop: 4,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
    lineHeight: 18,
  },
  docGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  docTile: {
    width: '48%',
    borderRadius: Radius.xl,
    overflow: 'hidden',
    paddingBottom: Spacing.sm,
  },
  docImage: {
    width: '100%',
    height: 100,
    backgroundColor: '#EEF2FF',
  },
  docLabel: {
    marginTop: Spacing.xs,
    marginHorizontal: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});

export const KYCDocumentsStep = memo(KYCDocumentsStepComponent);
