import { Colors } from '@/constants/colors';

export const formatLedgerINR = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const formatLedgerDateTime = (date: string, time?: string, createdAt?: string) => {
  if (date && time) {
    return `${date} · ${time}`;
  }
  if (createdAt) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    }
  }
  return date || createdAt || '—';
};

export const ledgerStatusColor = (status: string): string => {
  const s = status.toUpperCase();
  if (s.includes('SUCCESS')) {
    return Colors.success;
  }
  if (s.includes('FAIL') || s.includes('REJECT')) {
    return Colors.danger;
  }
  if (s.includes('PEND')) {
    return Colors.primary;
  }
  return Colors.body;
};

export const ledgerTypeColor = (type: string): string => {
  const t = type.toUpperCase();
  if (t.includes('CRED') || t.includes('COMMISSION') || t.includes('TOPUP')) {
    return Colors.successDark;
  }
  if (t.includes('DEB')) {
    return Colors.danger;
  }
  return Colors.heading;
};

export const isLedgerCredit = (type: string, amountCr: number, amountDr: number) => {
  const t = type.toUpperCase();
  if (amountCr > 0 && amountDr <= 0) {
    return true;
  }
  if (t.includes('CRED') || t.includes('COMMISSION') || t.includes('TOPUP')) {
    return true;
  }
  return false;
};
