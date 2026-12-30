import React, { memo, useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import {
  launchCamera,
  launchImageLibrary,
  type Asset,
  type ImagePickerResponse,
} from 'react-native-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors } from '@/constants/colors';
import { Radius, Spacing } from '@/constants/spacing';
import { FontFamily, FontSize } from '@/constants/typography';

const MAX_BYTES = 5 * 1024 * 1024;

export interface ProfilePickedImage {
  uri: string;
  type: string;
  name: string;
  size: number;
}

interface ProfileImagePickerProps {
  label: string;
  uri?: string;
  onChange: (image: ProfilePickedImage | null) => void;
  aspectHint?: 'square' | 'document';
  error?: string;
}

const toPicked = (asset: Asset): ProfilePickedImage | null => {
  if (!asset.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    type: asset.type || 'image/jpeg',
    name: asset.fileName || `profile-${Date.now()}.jpg`,
    size: asset.fileSize || 0,
  };
};

const compressAndCrop = async (
  image: ProfilePickedImage,
  square: boolean,
): Promise<ProfilePickedImage> => {
  let current = image;
  let quality = 80;
  let width = square ? 1080 : 1600;

  // First pass: normalize / “crop” profile photos toward square via resizer
  if (square) {
    const cropped = await ImageResizer.createResizedImage(
      current.uri,
      width,
      width,
      'JPEG',
      quality,
      0,
      undefined,
      false,
      { mode: 'cover', onlyScaleDown: true },
    );
    current = {
      uri: cropped.uri,
      type: 'image/jpeg',
      name: cropped.name || current.name.replace(/\.\w+$/, '.jpg'),
      size: cropped.size || 0,
    };
  }

  while (current.size > MAX_BYTES && quality >= 40) {
    const resized = await ImageResizer.createResizedImage(
      current.uri,
      width,
      width,
      'JPEG',
      quality,
      0,
      undefined,
      false,
      { mode: 'contain', onlyScaleDown: true },
    );
    current = {
      uri: resized.uri,
      type: 'image/jpeg',
      name: resized.name || current.name.replace(/\.\w+$/, '.jpg'),
      size: resized.size || 0,
    };
    quality -= 15;
    width = Math.max(800, Math.floor(width * 0.85));
  }

  if (current.size > MAX_BYTES) {
    throw new Error('Image must be under 5 MB after compression');
  }

  if (Platform.OS === 'ios' && current.uri.startsWith('file://')) {
    return current;
  }
  return current;
};

const handleResult = async (
  response: ImagePickerResponse,
  square: boolean,
): Promise<ProfilePickedImage | null> => {
  if (response.didCancel) {
    return null;
  }
  if (response.errorCode) {
    throw new Error(response.errorMessage || 'Unable to pick image');
  }
  const asset = response.assets?.[0];
  if (!asset) {
    return null;
  }
  const picked = toPicked(asset);
  if (!picked) {
    return null;
  }
  return compressAndCrop(picked, square);
};

const ProfileImagePickerComponent = ({
  label,
  uri,
  onChange,
  aspectHint = 'document',
  error,
}: ProfileImagePickerProps) => {
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const square = aspectHint === 'square';

  const runPick = useCallback(
    async (source: 'camera' | 'gallery') => {
      setBusy(true);
      try {
        const result =
          source === 'camera'
            ? await launchCamera({
                mediaType: 'photo',
                cameraType: 'back',
                quality: 0.8,
                saveToPhotos: false,
              })
            : await launchImageLibrary({
                mediaType: 'photo',
                quality: 0.8,
                selectionLimit: 1,
              });
        const image = await handleResult(result, square);
        if (image) {
          onChange(image);
        }
      } catch (err) {
        Alert.alert(
          'Image',
          err instanceof Error ? err.message : 'Unable to pick image',
        );
      } finally {
        setBusy(false);
      }
    },
    [onChange, square],
  );

  const openSheet = useCallback(() => {
    Alert.alert(label, 'Choose image source', [
      { text: 'Camera', onPress: () => void runPick('camera') },
      { text: 'Gallery', onPress: () => void runPick('gallery') },
      ...(uri
        ? [
            {
              text: 'Preview',
              onPress: () => setPreviewOpen(true),
            },
            {
              text: 'Remove',
              style: 'destructive' as const,
              onPress: () => onChange(null),
            },
          ]
        : []),
      { text: 'Cancel', style: 'cancel' },
    ]);
  }, [label, onChange, runPick, uri]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={openSheet}
        disabled={busy}
        style={[styles.box, square && styles.boxSquare, error ? styles.boxError : null]}>
        {busy ? (
          <ActivityIndicator color={Colors.primary} />
        ) : uri ? (
          <Image source={{ uri }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <MaterialCommunityIcons
              name="camera-plus-outline"
              size={28}
              color={Colors.primary}
            />
            <Text style={styles.hint}>Camera · Gallery · Crop · Compress</Text>
          </View>
        )}
        {uri ? (
          <View style={styles.badge}>
            <MaterialCommunityIcons name="pencil" size={14} color={Colors.white} />
          </View>
        ) : null}
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Modal visible={previewOpen} transparent animationType="fade" onRequestClose={() => setPreviewOpen(false)}>
        <View style={styles.previewRoot}>
          <View style={[styles.previewBar, { paddingTop: insets.top + Spacing.sm }]}>
            <Text style={styles.previewTitle}>{label}</Text>
            <Pressable onPress={() => setPreviewOpen(false)} hitSlop={12}>
              <MaterialCommunityIcons name="close" size={24} color={Colors.white} />
            </Pressable>
          </View>
          {uri ? (
            <Image source={{ uri }} style={styles.previewImage} resizeMode="contain" />
          ) : null}
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { marginBottom: Spacing.lg },
  label: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.sm,
    color: Colors.heading,
    marginBottom: Spacing.sm,
  },
  box: {
    height: 140,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.softBlueMid,
    borderStyle: 'dashed',
    backgroundColor: Colors.softBlue,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxSquare: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignSelf: 'center',
    borderStyle: 'solid',
  },
  boxError: { borderColor: Colors.danger },
  image: { width: '100%', height: '100%' },
  placeholder: { alignItems: 'center', gap: Spacing.xs, paddingHorizontal: Spacing.md },
  hint: {
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.body,
    textAlign: 'center',
  },
  badge: {
    position: 'absolute',
    right: Spacing.sm,
    bottom: Spacing.sm,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    marginTop: Spacing.xs,
    fontFamily: FontFamily.medium,
    fontSize: FontSize.xs,
    color: Colors.danger,
  },
  previewRoot: { flex: 1, backgroundColor: '#000' },
  previewBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  previewTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: FontSize.lg,
    color: Colors.white,
  },
  previewImage: { flex: 1, width: '100%' },
});

export const ProfileImagePicker = memo(ProfileImagePickerComponent);
