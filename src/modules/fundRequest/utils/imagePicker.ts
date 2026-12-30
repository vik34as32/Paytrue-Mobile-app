import { Alert, Platform } from 'react-native';
import ImageResizer from '@bam.tech/react-native-image-resizer';
import {
  launchCamera,
  launchImageLibrary,
  type Asset,
  type ImagePickerResponse,
} from 'react-native-image-picker';

const MAX_BYTES = 5 * 1024 * 1024;

export interface PickedImage {
  uri: string;
  type: string;
  name: string;
  size: number;
}

const toPicked = (asset: Asset): PickedImage | null => {
  if (!asset.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    type: asset.type || 'image/jpeg',
    name: asset.fileName || `payment-${Date.now()}.jpg`,
    size: asset.fileSize || 0,
  };
};

const compressIfNeeded = async (image: PickedImage): Promise<PickedImage> => {
  let current = image;
  let quality = 80;
  let width = 1600;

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

  // Android content:// / file:// handling for multipart
  if (Platform.OS === 'ios' && current.uri.startsWith('file://')) {
    return current;
  }
  return current;
};

const handlePickerResult = async (
  response: ImagePickerResponse,
): Promise<PickedImage | null> => {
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
  return compressIfNeeded(picked);
};

export const pickPaymentScreenshot = (): Promise<PickedImage | null> =>
  new Promise(resolve => {
    Alert.alert('Upload Payment Screenshot', 'Choose image source', [
      {
        text: 'Camera',
        onPress: async () => {
          try {
            const result = await launchCamera({
              mediaType: 'photo',
              cameraType: 'back',
              quality: 0.8,
              saveToPhotos: false,
            });
            resolve(await handlePickerResult(result));
          } catch (error) {
            Alert.alert(
              'Camera',
              error instanceof Error ? error.message : 'Unable to open camera',
            );
            resolve(null);
          }
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          try {
            const result = await launchImageLibrary({
              mediaType: 'photo',
              quality: 0.8,
              selectionLimit: 1,
            });
            resolve(await handlePickerResult(result));
          } catch (error) {
            Alert.alert(
              'Gallery',
              error instanceof Error ? error.message : 'Unable to open gallery',
            );
            resolve(null);
          }
        },
      },
      {
        text: 'Cancel',
        style: 'cancel',
        onPress: () => resolve(null),
      },
    ]);
  });
