import React, { memo, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import type { ProfileUiTheme } from '@/components/profile/useProfileUiTheme';
import { DocumentPreviewModal } from '@/components/profile/DocumentPreviewModal';
import { Radius, Shadow, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';
import {
  pickPaymentScreenshot,
  type PickedImage,
} from '@/modules/fundRequest/utils/imagePicker';
import { ProfileImagePicker } from '@/modules/profile/components/ProfileImagePicker';
import { showToast } from '@/components/common/AppToast';

interface DocumentUploadCardProps {
  label: string;
  hint?: string;
  uri?: string;
  theme: ProfileUiTheme;
  aspectHint?: 'square' | 'document';
  onChange: (image: { uri: string } | null) => void;
  status?: 'idle' | 'uploading' | 'uploaded' | 'failed';
}

const DocumentUploadCardComponent = ({
  label,
  hint,
  uri,
  theme,
  aspectHint = 'document',
  onChange,
  status = uri ? 'uploaded' : 'idle',
}: DocumentUploadCardProps) => {
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);

  const pick = useCallback(async () => {
    setBusy(true);
    try {
      // Reuse production image picker (camera/gallery + compress)
      if (aspectHint === 'square') {
        // ProfileImagePicker handles square crop path via parent onChange API
        return;
      }
      const image = await pickPaymentScreenshot();
      if (image?.uri) {
        onChange({ uri: image.uri });
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : 'Unable to pick image',
        'error',
      );
    } finally {
      setBusy(false);
    }
  }, [aspectHint, onChange]);

  if (aspectHint === 'square') {
    return (
      <View
        style={[
          styles.card,
          Shadow.soft,
          { backgroundColor: theme.surface, borderColor: theme.border },
        ]}>
        <Text style={[styles.label, { color: theme.heading }]}>{label}</Text>
        {hint ? (
          <Text style={[styles.hint, { color: theme.body }]}>{hint}</Text>
        ) : null}
        <ProfileImagePicker
          label={label}
          uri={uri}
          aspectHint="square"
          onChange={img => onChange(img)}
        />
        <StatusPill status={status} theme={theme} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        Shadow.soft,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}>
      <Text style={[styles.label, { color: theme.heading }]}>{label}</Text>
      {hint ? (
        <Text style={[styles.hint, { color: theme.body }]}>{hint}</Text>
      ) : null}

      {uri ? (
        <Pressable onPress={() => setPreview(true)}>
          <Image source={{ uri }} style={styles.preview} />
        </Pressable>
      ) : (
        <View style={[styles.empty, { backgroundColor: theme.muted }]}>
          <MaterialCommunityIcons
            name="cloud-upload-outline"
            size={28}
            color={theme.primary}
          />
          <Text style={[styles.emptyText, { color: theme.body }]}>
            Camera or Gallery · Max 5 MB
          </Text>
        </View>
      )}

      <View style={styles.actions}>
        <Pressable
          onPress={() => void pick()}
          disabled={busy}
          style={[styles.btn, { backgroundColor: theme.muted }]}>
          {busy ? (
            <ActivityIndicator color={theme.primary} />
          ) : (
            <>
              <MaterialCommunityIcons
                name={uri ? 'image-edit-outline' : 'upload'}
                size={16}
                color={theme.primary}
              />
              <Text style={[styles.btnText, { color: theme.heading }]}>
                {uri ? 'Replace' : 'Upload'}
              </Text>
            </>
          )}
        </Pressable>
        {uri ? (
          <Pressable
            onPress={() => onChange(null)}
            style={[styles.btn, { backgroundColor: theme.muted }]}>
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={16}
              color={theme.danger}
            />
            <Text style={[styles.btnText, { color: theme.danger }]}>Delete</Text>
          </Pressable>
        ) : null}
      </View>
      <StatusPill status={busy ? 'uploading' : status} theme={theme} />

      <DocumentPreviewModal
        visible={preview}
        documents={uri ? [{ id: label, label, uri }] : []}
        index={0}
        onClose={() => setPreview(false)}
        onIndexChange={() => undefined}
      />
    </View>
  );
};

const StatusPill = ({
  status,
  theme,
}: {
  status: DocumentUploadCardProps['status'];
  theme: ProfileUiTheme;
}) => {
  const map = {
    idle: { text: 'Not uploaded', color: theme.body },
    uploading: { text: 'Uploading…', color: theme.warning },
    uploaded: { text: 'Uploaded', color: theme.success },
    failed: { text: 'Failed', color: theme.danger },
  } as const;
  const item = map[status || 'idle'];
  return (
    <Text style={[styles.status, { color: item.color }]}>{item.text}</Text>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.base,
  },
  hint: {
    marginTop: 2,
    marginBottom: Spacing.md,
    fontFamily: FontFamily.regular,
    fontSize: FontSize.xs,
  },
  preview: {
    width: '100%',
    height: 160,
    borderRadius: Radius.xl,
    backgroundColor: '#EEF2FF',
  },
  empty: {
    height: 140,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  emptyText: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  btn: {
    flex: 1,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.sm,
  },
  status: {
    marginTop: Spacing.sm,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
  },
});

export const DocumentUploadCard = memo(DocumentUploadCardComponent);
export type { PickedImage };
