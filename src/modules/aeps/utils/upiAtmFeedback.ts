import { safeVibrate } from '@/utils/haptics';

/** Success feedback — haptic pulse (audio asset optional later). */
export const playUpiAtmSuccessFeedback = () => {
  safeVibrate([0, 80, 60, 120]);
};

export const playUpiAtmFailedFeedback = () => {
  safeVibrate([0, 40, 40, 40, 40, 80]);
};
