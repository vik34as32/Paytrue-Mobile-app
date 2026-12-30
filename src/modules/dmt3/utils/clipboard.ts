import { Share } from 'react-native';

/**
 * Copy text to clipboard without requiring a new native dependency.
 * Falls back to Share sheet when Clipboard APIs are unavailable.
 */
export const copyToClipboard = async (text: string): Promise<'copied' | 'shared'> => {
  const value = text?.trim();
  if (!value) {
    throw new Error('Nothing to copy');
  }

  try {
    // Optional peer: installed in some environments
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@react-native-clipboard/clipboard');
    const Clipboard = mod?.default ?? mod;
    if (Clipboard?.setString) {
      Clipboard.setString(value);
      return 'copied';
    }
  } catch {
    // continue
  }

  try {
    // Legacy RN Clipboard (may still exist depending on RN build)
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Clipboard } = require('react-native');
    if (Clipboard?.setString) {
      Clipboard.setString(value);
      return 'copied';
    }
  } catch {
    // continue
  }

  await Share.share({ message: value });
  return 'shared';
};
