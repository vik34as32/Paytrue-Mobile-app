import { Colors } from '@/constants/colors';
import {
  isUpiAtmFailed,
  isUpiAtmSuccess,
} from '@/modules/aeps/types/upiAtm.types';

export const upiAtmStatusTone = (status: string) => {
  if (isUpiAtmSuccess(status)) {
    return {
      color: Colors.successDark,
      bg: Colors.secureBg,
      border: '#A7F3D0',
      icon: 'check-circle' as const,
      label: 'SUCCESS',
    };
  }
  if (isUpiAtmFailed(status)) {
    return {
      color: Colors.danger,
      bg: '#FEF2F2',
      border: '#FECACA',
      icon: 'close-circle' as const,
      label: status.toUpperCase() || 'FAILED',
    };
  }
  return {
    color: '#D97706',
    bg: '#FFFBEB',
    border: '#FDE68A',
    icon: 'clock-outline' as const,
    label: status.toUpperCase() || 'PENDING',
  };
};

export const formatUpiAtmTimer = (totalSec: number) => {
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const s = Math.floor(totalSec % 60)
    .toString()
    .padStart(2, '0');
  return `${m}:${s}`;
};
