import { Platform } from 'react-native';
import Share, { type ShareOptions } from 'react-native-share';
import { generateReceiptPng } from '@/utils/generateReceipt';
import type { ReceiptCaptureTarget } from '@/utils/generateReceipt';

export interface ShareReceiptOptions {
  /** Optional filename hint (no extension) */
  fileName?: string;
  captureWidth?: number;
  captureHeight?: number;
}

const normalizeFileUrl = (uri: string): string => {
  if (Platform.OS === 'android' && !uri.startsWith('file://') && !uri.startsWith('content://')) {
    return `file://${uri}`;
  }
  return uri;
};

/**
 * Capture receipt View → PNG → native share sheet (WhatsApp / Gmail / etc.).
 * Shares IMAGE ONLY — no text body (PhonePe / GPay style preview).
 */
export const shareReceiptImage = async (
  target: ReceiptCaptureTarget,
  options: ShareReceiptOptions = {},
): Promise<void> => {
  const uri = await generateReceiptPng(target, {
    width: options.captureWidth,
    height: options.captureHeight,
  });

  const url = normalizeFileUrl(uri);
  const fileName = `${options.fileName || 'PayTrue-Receipt'}.png`;

  const shareOptions: ShareOptions = {
    url,
    type: 'image/png',
    filename: fileName,
    failOnCancel: false,
    // Intentionally omit `message` / `title` so WhatsApp shows image preview
  };

  await Share.open(shareOptions);
};

/**
 * Capture PNG only (for download / save flows).
 */
export const captureReceiptImage = async (
  target: ReceiptCaptureTarget,
  options: ShareReceiptOptions = {},
): Promise<string> =>
  generateReceiptPng(target, {
    width: options.captureWidth,
    height: options.captureHeight,
  });

/** @deprecated use shareReceiptImage */
export const shareReceipt = shareReceiptImage;
