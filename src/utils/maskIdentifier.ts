export type LoginMethod = 'mobile' | 'email';

const lastDigits = (value: string, count: number) =>
  value.replace(/\D/g, '').slice(-count);

export const maskMobile = (value?: string | null): string => {
  const digits = lastDigits(value || '', 10);
  if (digits.length < 4) {
    return value?.trim() || '';
  }
  return `******${digits.slice(-4)}`;
};

export const maskEmail = (value?: string | null): string => {
  const email = (value || '').trim();
  const at = email.indexOf('@');
  if (at < 1) {
    return email;
  }
  const local = email.slice(0, at);
  const domain = email.slice(at);
  const visible = local.slice(0, 1);
  return `${visible}***${domain}`;
};

export const maskLoginIdentifier = (
  value?: string | null,
  method?: LoginMethod | null,
): string => {
  if (!value?.trim()) {
    return '';
  }
  if (method === 'email' || value.includes('@')) {
    return maskEmail(value);
  }
  return maskMobile(value);
};
