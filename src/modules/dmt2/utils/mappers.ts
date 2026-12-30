import type {
  BankOption,
  Beneficiary,
  Remitter,
  TransferMode,
} from '@/modules/dmt2/types';

const asRecord = (value: unknown): Record<string, unknown> | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

const str = (...values: unknown[]): string => {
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

const maskAccount = (account: string): string => {
  if (!account) {
    return 'XXXX';
  }
  if (account.length <= 4) {
    return account;
  }
  return `${'X'.repeat(Math.max(account.length - 4, 4))}${account.slice(-4)}`;
};

const asList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  for (const key of ['banks', 'data', 'list', 'items', 'result']) {
    const value = root[key];
    if (Array.isArray(value)) {
      return value;
    }
    const nested = asRecord(value);
    if (nested) {
      for (const nestedKey of ['banks', 'data', 'list', 'items']) {
        if (Array.isArray(nested[nestedKey])) {
          return nested[nestedKey] as unknown[];
        }
      }
    }
  }
  return [];
};

export const mapBanks = (payload: unknown): BankOption[] => {
  const seen = new Set<string>();
  const banks: BankOption[] = [];

  asList(payload).forEach((row, index) => {
    const item = asRecord(row) ?? {};
    const id =
      str(item.id, item.bankId, item.bank_id, item.code, item.bankCode) ||
      `bank-${index}`;
    const name = str(
      item.name,
      item.bankName,
      item.bank_name,
      item.bank,
      item.label,
    );
    if (!name || seen.has(id)) {
      return;
    }
    seen.add(id);
    banks.push({
      id,
      name,
      ifscPrefix: str(
        item.ifscPrefix,
        item.ifsc_prefix,
        item.ifsc,
        item.bankIfsc,
      )
        .slice(0, 4)
        .toUpperCase(),
    });
  });

  return banks;
};

export const pickReferenceKey = (...sources: unknown[]): string => {
  for (const source of sources) {
    const record = asRecord(source);
    if (!record) {
      continue;
    }
    const key = str(
      record.referenceKey,
      record.reference_key,
      record.refKey,
      record.ref_key,
      record.otpReference,
      record.txnReference,
    );
    if (key) {
      return key;
    }
  }
  return '';
};

export const pickNextAction = (payload: unknown): string => {
  const record = asRecord(payload);
  if (!record) {
    return '';
  }
  return str(
    record.nextAction,
    record.next_action,
    record.action,
    record.requiredAction,
  ).toUpperCase();
};

export const mapRemitter = (payload: unknown, fallbackMobile = ''): Remitter => {
  const root = asRecord(payload) ?? {};
  const remitter =
    asRecord(root.remitter) ||
    asRecord(root.sender) ||
    asRecord(root.profile) ||
    root;

  const mobile = str(remitter.mobile, remitter.mobileNumber, remitter.phone, fallbackMobile);
  const first = str(remitter.firstName, remitter.first_name);
  const last = str(remitter.lastName, remitter.last_name);
  const name =
    str(remitter.name, remitter.fullName, remitter.customerName) ||
    [first, last].filter(Boolean).join(' ') ||
    'Remitter';

  return {
    customerId: str(
      remitter.id,
      remitter.customerId,
      remitter.senderId,
      remitter.remitterId,
      mobile,
    ),
    name,
    mobile,
    aadhaarMasked: str(
      remitter.aadhaarMasked,
      remitter.aadhaar,
      remitter.maskedAadhaar,
      'XXXX-XXXX-XXXX',
    ),
    status: str(remitter.status, remitter.kycStatus, 'UNKNOWN') as Remitter['status'],
    referenceKey: pickReferenceKey(remitter, root),
    rawStatus: str(remitter.status, remitter.kycStatus, ''),
  };
};

const asBool = (value: unknown): boolean | undefined => {
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase();
    if (v === 'true' || v === '1' || v === 'yes' || v === 'y') {
      return true;
    }
    if (v === 'false' || v === '0' || v === 'no' || v === 'n') {
      return false;
    }
  }
  return undefined;
};

export const mapBeneficiary = (item: unknown): Beneficiary => {
  const row = asRecord(item) ?? {};
  const account = str(
    row.accountNumber,
    row.account_number,
    row.beneAccountNumber,
    row.accountNo,
    row.account,
  );
  const maskedFromApi = str(
    row.accountMasked,
    row.maskedAccountNumber,
    row.maskedAccount,
    row.accountNumberMasked,
  );
  const verificationDtRaw =
    row.verificationDt ??
    row.verification_dt ??
    row.verifiedAt ??
    row.verified_at ??
    row.verificationDate;
  const verificationDt =
    verificationDtRaw === null || verificationDtRaw === undefined
      ? null
      : str(verificationDtRaw) || null;

  // Web app rule: verificationDt != null â†’ VERIFIED
  const verifiedByDate = verificationDt != null && verificationDt !== '';
  const status = str(
    row.status,
    row.beneStatus,
    row.verificationStatus,
    row.verifyStatus,
    verifiedByDate ? 'VERIFIED' : 'PENDING',
  );
  const verifiedFlag =
    asBool(row.verified) ??
    asBool(row.isVerified) ??
    asBool(row.accountVerified);

  const isDefault =
    Boolean(row.isDefault) ||
    Boolean(row.default) ||
    Boolean(row.is_default) ||
    String(row.defaultBeneficiary || '').toLowerCase() === 'true' ||
    String(row.defaultFlag || '').toLowerCase() === 'y';

  const verified =
    verifiedByDate ||
    verifiedFlag === true ||
    /verif|active|success/i.test(status);

  return {
    id: str(
      row.id,
      row.beneficiaryId,
      row.beneId,
      row.beneficiary_id,
      account,
    ),
    name: str(
      row.name,
      row.beneName,
      row.beneficiaryName,
      row.accountHolderName,
      row.accountHolder,
      'Beneficiary',
    ),
    bankName: str(row.bankName, row.bank_name, row.bank, 'Bank'),
    accountNumber: account,
    accountMasked: maskedFromApi || maskAccount(account),
    ifsc: str(row.ifsc, row.ifscCode, row.bankIfsc, row.ifsc_code),
    accountType: str(row.accountType, row.account_type, 'SAVINGS'),
    status: (verified ? 'VERIFIED' : status) as Beneficiary['status'],
    verified,
    isDefault,
    mobile: str(
      row.mobile,
      row.mobileNumber,
      row.beneMobile,
      row.beneficiaryMobile,
      row.phone,
    ),
    verificationDt,
  };
};

const pickBeneficiaryArray = (payload: unknown): unknown[] | null => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return null;
  }

  const nested = asRecord(root.data);
  const deep = asRecord(nested?.data);

  // PayTrue Web: response.data.provider is the beneficiary list
  if (Array.isArray(root.provider)) {
    return root.provider;
  }
  if (nested && Array.isArray(nested.provider)) {
    return nested.provider;
  }
  if (deep && Array.isArray(deep.provider)) {
    return deep.provider;
  }

  const keys = [
    'provider',
    'beneficiaries',
    'beneficiaryList',
    'beneList',
    'beneficiary',
    'items',
    'list',
    'records',
    'result',
    'rows',
  ] as const;

  for (const key of keys) {
    const value = root[key];
    if (Array.isArray(value)) {
      return value;
    }
  }

  if (Array.isArray(root.data)) {
    return root.data;
  }

  if (nested) {
    for (const key of keys) {
      const value = nested[key];
      if (Array.isArray(value)) {
        return value;
      }
    }
    if (Array.isArray(nested.data)) {
      return nested.data;
    }
  }

  if (deep) {
    for (const key of keys) {
      const value = deep[key];
      if (Array.isArray(value)) {
        return value;
      }
    }
  }

  return null;
};

export const mapBeneficiaries = (payload: unknown): Beneficiary[] => {
  const listCandidate = pickBeneficiaryArray(payload);
  if (!listCandidate) {
    return [];
  }
  return listCandidate.map(mapBeneficiary).filter(item => Boolean(item.id));
};

export const pickTxnReference = (payload: unknown): string => {
  const root = asRecord(payload) ?? {};
  const nested = asRecord(root.data) || asRecord(root.result) || {};
  return str(
    nested.reference,
    nested.txnReference,
    nested.transactionId,
    nested.txnId,
    nested.utr,
    nested.rrn,
    nested.orderId,
    root.reference,
    root.txnReference,
    root.transactionId,
    root.txnId,
    root.id,
    root.utr,
    root.rrn,
    root.orderId,
  );
};

/**
 * InstantPay / PayTrue often nest the real code:
 * data.status = human message, data.data.status = SUCCESS|FAILED
 * Also: { success: true, message: "Money transferred successfully", wallet }
 */
export const pickTxnStatus = (payload: unknown): string => {
  const root = asRecord(payload) ?? {};
  const nested = asRecord(root.data) || asRecord(root.result);
  const deep = nested ? asRecord(nested.data) || asRecord(nested.result) : null;

  const message = str(root.message, nested?.message).toUpperCase();
  if (root.success === true) {
    if (
      message.includes('TRANSFER') ||
      message.includes('SUCCESS') ||
      message.includes('COMPLETED')
    ) {
      return 'SUCCESS';
    }
    // success:true with wallet block â‡’ completed transfer
    if (asRecord(root.wallet) || asRecord(nested?.wallet)) {
      return 'SUCCESS';
    }
  }
  if (
    message.includes('MONEY TRANSFERRED') ||
    message.includes('TRANSFERRED SUCCESSFULLY')
  ) {
    return 'SUCCESS';
  }

  const candidates = [
    deep ? str(deep.status, deep.txnStatus, deep.transactionStatus, deep.state) : '',
    nested
      ? str(nested.status, nested.txnStatus, nested.transactionStatus, nested.state)
      : '',
    str(root.status, root.txnStatus, root.transactionStatus, root.state),
  ].filter(Boolean);

  // Prefer short machine codes (SUCCESS/FAILED) over human sentences
  for (const candidate of candidates) {
    const compact = candidate.trim().toUpperCase().replace(/[\s-]+/g, '_');
    if (
      [
        'SUCCESS',
        'SUCCESSFUL',
        'COMPLETED',
        'FAILED',
        'FAILURE',
        'FAIL',
        'PENDING',
        'PROCESSING',
        'REFUND',
        'REFUNDED',
        'CANCELLED',
        'CANCELED',
        'REJECTED',
      ].includes(compact)
    ) {
      return candidate;
    }
  }

  for (const candidate of candidates) {
    const upper = candidate.toUpperCase();
    if (upper.includes('SUCCESS') || upper.includes('COMPLETE')) {
      return 'SUCCESS';
    }
    if (
      upper.includes('FAIL') ||
      upper.includes('DECLIN') ||
      upper.includes('REJECT') ||
      upper.includes('ERROR')
    ) {
      return 'FAILED';
    }
  }

  return candidates[0] || 'PENDING';
};

export const normalizeTransferMode = (mode: string): TransferMode => {
  const upper = mode.toUpperCase();
  return upper === 'NEFT' ? 'NEFT' : upper === 'RTGS' ? 'RTGS' : 'IMPS';
};

const num = (...values: unknown[]): number => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return 0;
};

export const mapDmt2TransactionsPage = (
  payload: unknown,
  requestedPage = 1,
  requestedLimit = 20,
): import('@/modules/dmt2/types').Dmt2TransactionsPage => {
  const root = asRecord(payload) ?? {};
  const meta = asRecord(root.meta) ?? {};
  const list =
    (Array.isArray(root.transactions) && root.transactions) ||
    (Array.isArray(root.items) && root.items) ||
    (Array.isArray(root.data) && root.data) ||
    [];

  const items = (list as unknown[]).map((row, index) => {
    const item = asRecord(row) ?? {};
    const beneficiary = asRecord(item.beneficiary) ?? {};
    const sender = asRecord(item.sender) ?? {};
    return {
      id: str(item.id, item.reference, `txn-${index}`),
      reference: str(item.reference, item.id),
      status: str(item.status, 'UNKNOWN'),
      nextAction: str(item.nextAction),
      service: str(item.service, item.ledgerService, 'DMT'),
      ledgerService: str(item.ledgerService),
      amount: num(item.amount),
      charges: num(item.charges),
      commission: num(item.commission),
      debitAmount: num(item.debitAmount),
      openingBalance: num(item.openingBalance),
      closingBalance: num(item.closingBalance),
      transferMode: str(item.transferMode, 'IMPS'),
      externalRef: str(item.externalRef),
      bankRef: str(item.bankRef, item.transactionId),
      orderId: str(item.orderId),
      transactionId: str(item.transactionId, item.bankRef),
      statusCode: str(item.statusCode),
      providerStatus: str(item.providerStatus),
      providerMessage: str(item.providerMessage),
      remarks: str(item.remarks),
      senderMobile: str(item.senderMobile, sender.mobile),
      senderName: str(
        item.senderName,
        [sender.firstName, sender.lastName].filter(Boolean).join(' '),
      ),
      beneficiaryName: str(item.beneficiaryName, beneficiary.name),
      beneficiaryAccount: str(
        item.beneficiaryAccount,
        beneficiary.accountNumber,
      ),
      ifsc: str(item.ifsc, beneficiary.ifscCode),
      bankName: str(item.bankName, asRecord(beneficiary.bank)?.name as string),
      createdAt: str(item.createdAt),
      updatedAt: str(item.updatedAt),
    };
  });

  const page = num(meta.page, requestedPage) || requestedPage;
  const limit = num(meta.limit, requestedLimit) || requestedLimit;
  const total = num(meta.total, items.length);
  const totalPages =
    num(meta.totalPages) ||
    (num(meta.total)
      ? Math.max(1, Math.ceil(total / Math.max(limit, 1)))
      : 0);
  const hasMore =
    totalPages > 0
      ? page < totalPages
      : items.length >= requestedLimit;

  return {
    items,
    total: totalPages > 0 ? total : Math.max(total, items.length),
    page,
    limit,
    totalPages: totalPages || (hasMore ? page + 1 : page),
    hasMore,
  };
};
