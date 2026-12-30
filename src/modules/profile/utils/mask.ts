/** Mask helpers — never invent values; only format what API returned. */

export const maskAadhaar = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 4) {
    return value || '—';
  }
  return `XXXX XXXX ${digits.slice(-4)}`;
};

export const maskPan = (value: string): string => {
  const v = value.trim().toUpperCase();
  if (v.length < 4) {
    return value || '—';
  }
  return `${v.slice(0, 2)}${'X'.repeat(Math.max(v.length - 4, 3))}${v.slice(-2)}`;
};

export const maskAccount = (value: string): string => {
  const digits = value.replace(/\s/g, '');
  if (digits.length < 4) {
    return value || '—';
  }
  return `${'X'.repeat(Math.max(digits.length - 4, 4))}${digits.slice(-4)}`;
};

export const formatProfileDate = (raw: string): string => {
  if (!raw) {
    return '—';
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) {
    return raw;
  }
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const yesNo = (value: unknown): string => {
  if (value === true || value === 1 || value === '1' || value === 'true') {
    return 'Verified';
  }
  if (value === false || value === 0 || value === '0' || value === 'false') {
    return 'Pending';
  }
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  return '—';
};
