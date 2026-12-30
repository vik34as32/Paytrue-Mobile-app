import { useMutation } from '@tanstack/react-query';
import { dmtService } from '@/modules/dmt/services/dmt.service';
import type { BankVerificationResult } from '@/modules/dmt/types';

export interface VerifyBankInput {
  accountNumber: string;
  ifsc: string;
  accountHolderName?: string;
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

const NEST_KEYS = [
  'payee',
  'data',
  'raw',
  'result',
  'payload',
  'verification',
  'response',
  'bav',
  'pennyDrop',
  'details',
  'body',
  'ifscDetails',
];

const NAME_KEYS = [
  'accountHolderName',
  'account_holder_name',
  'accountHolder',
  'account_holder',
  'accountName',
  'account_name',
  'nameAtBank',
  'name_at_bank',
  'registeredName',
  'registered_name',
  'beneficiaryName',
  'beneficiary_name',
  'beneName',
  'bene_name',
  'verifiedName',
  'verified_name',
  'holderName',
  'holder_name',
  'customerName',
  'customer_name',
  'fullName',
  'full_name',
  'accountholdername',
  'nbinName',
  'npciName',
  'name',
];

const pickString = (...values: unknown[]): string => {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return '';
};

const isUsableHolderName = (value: string): boolean => {
  const v = value.trim();
  if (v.length < 2 || v.length > 120) {
    return false;
  }
  if (
    /^(success|failed|failure|pending|verified|unverified|txn|txf|err|error|ok|true|false|yes|no|active|inactive)$/i.test(
      v,
    )
  ) {
    return false;
  }
  if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(v)) {
    return false;
  }
  if (/^\d{6,}$/.test(v)) {
    return false;
  }
  return /[A-Za-z\u0900-\u097F]/.test(v);
};

const collectRecords = (
  input: unknown,
  depth = 0,
  out: Record<string, unknown>[] = [],
): Record<string, unknown>[] => {
  const rec = asRecord(input);
  if (!Object.keys(rec).length || depth > 8) {
    return out;
  }
  out.push(rec);
  for (const key of NEST_KEYS) {
    if (rec[key] && typeof rec[key] === 'object') {
      collectRecords(rec[key], depth + 1, out);
    }
  }
  return out;
};

/** Axios unwrap already returns `response.data.data` when present. */
export const pickPayee = (
  raw: unknown,
): Record<string, unknown> => {
  const root = asRecord(raw);
  const data = asRecord(root.data);
  const inner = Object.keys(data).length ? data : root;
  const payee = asRecord(inner.payee);
  if (Object.keys(payee).length) {
    return payee;
  }
  const rawWrap = asRecord(inner.raw);
  const rawData = asRecord(rawWrap.data);
  const nestedPayee =
    asRecord(rawData.payee) ||
    asRecord(rawWrap.payee) ||
    asRecord(asRecord(data.raw).payee);
  return nestedPayee;
};

export const extractAccountHolderName = (raw: unknown): string => {
  const payee = pickPayee(raw);
  const fromPayee = pickString(
    payee.name,
    payee.accountHolderName,
    payee.accountName,
    payee.nameAtBank,
  );
  if (fromPayee && isUsableHolderName(fromPayee)) {
    return fromPayee;
  }

  for (const rec of collectRecords(raw)) {
    for (const key of NAME_KEYS) {
      const val = rec[key];
      if (typeof val === 'string' && isUsableHolderName(val)) {
        return val.trim();
      }
    }
  }
  return fromPayee;
};

export const extractVerifiedBankName = (raw: unknown): string => {
  const payee = pickPayee(raw);
  const ifscDetails = asRecord(payee.ifscDetails);
  const fromPayee = pickString(
    ifscDetails.bankName,
    ifscDetails.bank_name,
    payee.bankName,
    payee.bank,
  );
  if (fromPayee) {
    return fromPayee;
  }

  for (const rec of collectRecords(raw)) {
    const details = asRecord(rec.ifscDetails);
    const name = pickString(
      details.bankName,
      details.bank_name,
      rec.bankName,
      rec.bank_name,
    );
    if (name) {
      return name;
    }
  }
  return '';
};

export const isBankAccountVerified = (raw: unknown): boolean => {
  const root = asRecord(raw);
  const data = asRecord(root.data);
  if (root.verified === true || data.verified === true) {
    return true;
  }
  const code = pickString(root.statuscode, data.statuscode).toUpperCase();
  return code === 'TXN';
};

const pickMatchPercentage = (root: Record<string, unknown>): number | null => {
  const raw =
    root.matchPercentage ??
    root.nameMatchPercentage ??
    root.nameMatchPercent ??
    root.nameMatch ??
    root.matchScore ??
    root.score;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return raw <= 1 ? Math.round(raw * 100) : Math.round(raw);
  }
  if (typeof raw === 'string' && raw.trim()) {
    const n = Number(raw.replace('%', '').trim());
    return Number.isFinite(n) ? (n <= 1 ? Math.round(n * 100) : Math.round(n)) : null;
  }
  return null;
};

export const mapBankVerification = (
  raw: unknown,
  fallback: VerifyBankInput,
): BankVerificationResult => {
  const root = asRecord(raw);
  const nested = asRecord(root.data);
  const source = Object.keys(nested).length ? { ...root, ...nested } : root;
  const payee = pickPayee(raw);

  const accountHolder = extractAccountHolderName(raw);
  const bankName = extractVerifiedBankName(raw);
  const status = pickString(
    source.verificationStatus,
    source.status,
    source.result,
    source.statuscode,
    source.verified === true ? 'VERIFIED' : '',
    'VERIFIED',
  );

  return {
    accountHolder,
    bankName: pickString(bankName, source.bankName, source.bank, source.bank_name),
    accountNumber: pickString(
      payee.account,
      payee.accountNumber,
      source.accountNumber,
      source.account_number,
      fallback.accountNumber,
    ),
    ifsc: pickString(
      payee.ifsc,
      source.ifsc,
      source.ifscCode,
      source.bankIfsc,
      fallback.ifsc,
    ),
    accountType: pickString(
      source.accountType,
      source.account_type,
      'SAVINGS',
    ),
    matchPercentage:
      pickMatchPercentage(payee) ??
      pickMatchPercentage(source),
    verificationStatus: status,
    verifiedName: accountHolder,
  };
};

/** POST /api/v1/dmt/bank-account/verify — payload unchanged via dmtService. */
export const useVerifyBank = () =>
  useMutation({
    mutationFn: async (input: VerifyBankInput) => {
      const raw = await dmtService.verifyBankAccount({
        accountNumber: input.accountNumber,
        ifsc: input.ifsc,
        name: input.accountHolderName,
      });
      return {
        raw,
        result: mapBankVerification(raw, input),
      };
    },
  });
