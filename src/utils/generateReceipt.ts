import { Platform } from 'react-native';
import type { RefObject } from 'react';
import { captureRef } from 'react-native-view-shot';
import {
  RECEIPT_CAPTURE_HEIGHT,
  RECEIPT_CAPTURE_WIDTH,
} from '@/types/receipt';

export type ReceiptCaptureTarget = RefObject<unknown> | unknown;

export interface GenerateReceiptOptions {
  /** Output width in px — default 1080 */
  width?: number;
  /** Output height in px — default 1920 */
  height?: number;
  quality?: number;
}

/**
 * Capture a hidden ReceiptCard ViewShot as a high-quality PNG file URI.
 */
export const generateReceiptPng = async (
  target: ReceiptCaptureTarget,
  options: GenerateReceiptOptions = {},
): Promise<string> => {
  const {
    width = RECEIPT_CAPTURE_WIDTH,
    height = RECEIPT_CAPTURE_HEIGHT,
    quality = 1,
  } = options;

  const node =
    target && typeof target === 'object' && 'current' in (target as object)
      ? (target as RefObject<unknown>).current
      : target;

  if (!node) {
    throw new Error('Receipt view is not ready for capture');
  }

  // Brief yield so layout / fonts paint before snapshot
  await new Promise<void>(resolve => {
    setTimeout(() => resolve(), 80);
  });

  const uri = await captureRef(node as never, {
    format: 'png',
    quality,
    result: 'tmpfile',
    width,
    height,
    snapshotContentContainer: false,
  });

  if (!uri) {
    throw new Error('Unable to generate receipt image');
  }

  if (Platform.OS === 'android' && !uri.startsWith('file://')) {
    return `file://${uri}`;
  }

  return uri;
};

/** @deprecated use generateReceiptPng */
export const generateReceipt = generateReceiptPng;
