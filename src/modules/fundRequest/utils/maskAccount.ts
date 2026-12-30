/** Mask account number for UI — never show full A/C to retailer lists. */
export const maskAccountNumber = (value: string): string => {
  const digits = value.replace(/\D/g, '');
  if (!digits) {
    return '—';
  }
  const last4 = digits.slice(-4);
  return `XXXX XXXX ${last4}`;
};
