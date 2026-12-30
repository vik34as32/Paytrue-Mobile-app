import { Platform, Vibration } from 'react-native';

/**
 * Safe haptic helper.
 * Missing android.permission.VIBRATE causes a native SecurityException
 * that can kill the app — never let vibration crash auth / OTP flows.
 */
export const safeVibrate = (pattern: number | number[] = 40): void => {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') {
    return;
  }
  try {
    if (Array.isArray(pattern)) {
      Vibration.vibrate(pattern);
    } else {
      Vibration.vibrate(pattern);
    }
  } catch {
    // ignore — JS-level failures only
  }
};
