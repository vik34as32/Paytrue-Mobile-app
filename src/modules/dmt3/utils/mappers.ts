import type {
  BankOption,
  Beneficiary,
  Remitter,
  TransferMode,
} from '@/modules/dmt3/types';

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

/** True when value looks masked (e.g. XXXXXX9338 / XXXXXXXXXX0398). */
const looksMasked = (value: string): boolean => /x/i.test(value);

const asList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }

  /** API sometimes returns `{ "0": row, "1": row }` instead of an array. */
  const fromKeyedObject = (value: unknown): unknown[] | null => {
    const record = asRecord(value);
    if (!record) {
      return null;
    }
    const keys = Object.keys(record);
    if (!keys.length) {
      return null;
    }
    const numericKeys = keys.every(key => /^\d+$/.test(key));
    const values = Object.values(record);
    const lookLikeRows = values.every(
      row => row && typeof row === 'object' && !Array.isArray(row),
    );
    if ((numericKeys || lookLikeRows) && values.length > 0) {
      const first = asRecord(values[0]);
      if (
        first &&
        (first.id ||
          first.reference ||
          first.clientTxnId ||
          first.amount !== undefined ||
          first.status)
      ) {
        return numericKeys
          ? keys
              .sort((a, b) => Number(a) - Number(b))
              .map(key => record[key])
          : values;
      }
    }
    return null;
  };

  for (const key of [
    'transactions',
    'items',
    'rows',
    'records',
    'banks',
    'data',
    'list',
    'result',
  ]) {
    const value = root[key];
    if (Array.isArray(value)) {
      return value;
    }
    const keyed = fromKeyedObject(value);
    if (keyed) {
      return keyed;
    }
    const nested = asRecord(value);
    if (nested) {
      for (const nestedKey of [
        'transactions',
        'items',
        'rows',
        'banks',
        'data',
        'list',
      ]) {
        if (Array.isArray(nested[nestedKey])) {
          return nested[nestedKey] as unknown[];
        }
        const nestedKeyed = fromKeyedObject(nested[nestedKey]);
        if (nestedKeyed) {
          return nestedKeyed;
        }
      }
    }
  }

  const rootKeyed = fromKeyedObject(root);
  if (rootKeyed) {
    return rootKeyed;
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
    const ifscGlobal = str(
      item.ifscGlobal,
      item.ifsc_global,
      item.ifsc,
      item.bankIfsc,
    ).toUpperCase();
    const ifscPrefix = str(
      item.ifscAlias,
      item.ifsc_alias,
      item.ifscPrefix,
      item.ifsc_prefix,
      ifscGlobal,
    )
      .slice(0, 4)
      .toUpperCase();
    banks.push({
      id,
      name,
      ifscPrefix,
      ifscGlobal: ifscGlobal.length >= 11 ? ifscGlobal.slice(0, 11) : ifscGlobal,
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

  const apiMobile = str(remitter.mobile, remitter.mobileNumber, remitter.phone);
  const mobile =
    apiMobile && !looksMasked(apiMobile)
      ? apiMobile
      : str(fallbackMobile, apiMobile);
  const first = str(remitter.firstName, remitter.first_name);
  const last = str(remitter.lastName, remitter.last_name);
  const name =
    str(remitter.name, remitter.fullName, remitter.customerName) ||
    [first, last].filter(Boolean).join(' ') ||
    'Remitter';
  const remitterId = str(
    remitter.id,
    remitter.remitterId,
    remitter.customerId,
    remitter.senderId,
  );

  return {
    ...(remitterId ? { id: remitterId } : {}),
    customerId: remitterId || mobile,
    name,
    mobile,
    aadhaarMasked: str(
      remitter.aadhaarMasked,
      remitter.aadhaar,
      remitter.maskedAadhaar,
      'XXXX-XXXX-XXXX',
    ),
    email: str(remitter.email) || undefined,
    status: str(
      remitter.verificationStatus,
      remitter.status,
      remitter.kycStatus,
      remitter.isVerified === true ? 'VERIFIED' : '',
      'UNKNOWN',
    ) as Remitter['status'],
    referenceKey: pickReferenceKey(remitter, root),
    rawStatus: str(
      remitter.verificationStatus,
      remitter.status,
      remitter.kycStatus,
      '',
    ),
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
  const accountCandidates = [
    row.accountNumber,
    row.account_number,
    row.beneAccountNumber,
    row.accountNo,
    row.account,
  ]
    .map(value => str(value))
    .filter(Boolean);
  const account =
    accountCandidates.find(value => !looksMasked(value)) ||
    accountCandidates[0] ||
    '';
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

  // Web app rule: verificationDt != null → VERIFIED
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
    accountMasked:
      maskedFromApi ||
      (looksMasked(account) ? account : maskAccount(account)),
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

/** True when remitter GET already included a `beneficiaries` array. */
export const remitterPayloadHasBeneficiaries = (payload: unknown): boolean => {
  const root = asRecord(payload);
  if (!root) {
    return false;
  }
  if (Array.isArray(root.beneficiaries)) {
    return true;
  }
  const nested = asRecord(root.remitter) || asRecord(root.data);
  return Boolean(nested && Array.isArray(nested.beneficiaries));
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
    // success:true with wallet block ⇒ completed transfer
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

export const mapDmt3TransactionsPage = (
  payload: unknown,
  requestedPage = 1,
  requestedLimit = 20,
): import('@/modules/dmt3/types').Dmt3TransactionsPage => {
  const root = asRecord(payload) ?? {};
  const meta =
    asRecord(root.pagination) ||
    asRecord(root.meta) ||
    asRecord(root.pageInfo) ||
    {};

  const list = asList(payload);

  const items = list.map((row, index) => {
    const item = asRecord(row) ?? {};
    const beneficiary = asRecord(item.beneficiary) ?? {};
    const remitter =
      asRecord(item.remitter) || asRecord(item.sender) || {};
    const retailer = asRecord(item.retailer) ?? {};

    const amount = num(item.amount);
    const charges = num(item.charges, item.charge, item.fee);
    const commission = num(
      item.commissionAmount,
      item.commissionAmount,
      item.commission,
      item.retailerCommission,
      item.commissionAmt,
    );
    const debitAmount = num(
      item.totalDebited,
      item.totalDebited,
      item.totalDebited,
      item.debitAmount,
      item.totalAmount,
      item.netDebit,
      amount + charges,
    );

    return {
      id: str(item.id, item.transactionId, item.reference, `txn-${index}`),
      reference: str(
        item.reference,
        item.clientTxnId,
        item.txnReference,
        item.id,
      ),
      status: str(item.status, item.providerStatus, 'UNKNOWN'),
      nextAction: str(item.nextAction, item.next_action),
      service: str(item.service, item.ledgerService, 'DMT3'),
      ledgerService: str(item.ledgerService, item.service),
      amount,
      charges,
      commission,
      debitAmount,
      openingBalance: num(
        item.openingBalance,
        item.openingBalance,
        item.openingBal,
        item.walletOpeningBalance,
      ),
      closingBalance: num(
        item.closingBalance,
        item.closingBalance,
        item.closingBal,
        item.walletClosingBalance,
      ),
      transferMode: normalizeTransferMode(
        str(item.transferMode, item.transferMode, item.mode, 'IMPS'),
      ),
      externalRef: str(
        item.externalRef,
        item.providerTxnId,
        item.providerReference,
      ),
      bankRef: str(
        item.utr,
        item.bankRef,
        item.bankReference,
        item.rrn,
        item.transactionId,
      ),
      orderId: str(
        item.orderId,
        item.clientTxnId,
        item.clientTxnId,
        item.clientReference,
      ),
      transactionId: str(
        item.transactionId,
        item.providerTxnId,
        item.bankRef,
        item.utr,
      ),
      statusCode: str(item.statusCode, item.providerErrorCode),
      providerStatus: str(item.providerStatus, item.status),
      providerMessage: str(
        item.providerMessage,
        item.failureReason,
        item.failureReason,
        item.providerErrorCode,
      ),
      remarks: str(
        item.remarks,
        item.remark,
        item.failureReason,
        item.failureReason,
      ),
      senderMobile: str(
        item.senderMobile,
        item.payerMobile,
        remitter.mobile,
        remitter.phone,
      ),
      senderName: str(
        item.payerName,
        item.payerName,
        item.senderName,
        remitter.name,
        [remitter.firstName, remitter.lastName].filter(Boolean).join(' '),
      ),
      beneficiaryName: str(
        item.payeeName,
        item.payeeName,
        item.beneficiaryName,
        beneficiary.name,
      ),
      beneficiaryAccount: str(
        item.accountMasked,
        item.accountMasked,
        item.beneficiaryAccount,
        beneficiary.accountMasked,
        beneficiary.accountNumber,
      ),
      ifsc: str(
        item.ifscCode,
        item.ifscCode,
        item.ifsc,
        beneficiary.ifscCode,
        beneficiary.ifsc,
      ),
      bankName: str(
        item.bankName,
        beneficiary.bankName,
        asRecord(beneficiary.bank)?.name as string,
      ),
      createdAt: str(
        item.createdAt,
        item.initiatedAt,
        item.txnDate,
        item.updatedAt,
      ),
      updatedAt: str(item.updatedAt, item.createdAt),
      utr: str(item.utr, item.bankRef, item.bankReference),
      enquiryAllowed: Boolean(
        item.enquiryAllowed ??
          item.enquiryAllowed ??
          item.canEnquire ??
          item.showCheckStatus ??
          item.showCheckStatus,
      ),
      showCheckStatus: Boolean(
        item.showCheckStatus ??
          item.showCheckStatus ??
          item.enquiryAllowed ??
          item.enquiryAllowed ??
          item.canEnquire,
      ),
      retailerName: str(item.retailerName, retailer.name),
      retailerMobile: str(
        item.retailerMobile,
        item.retailerPhone,
        retailer.mobile,
        retailer.phone,
      ),
    };
  });

  const page = num(meta.page, meta.currentPage, requestedPage) || requestedPage;
  const limit =
    num(meta.limit, meta.pageSize, meta.perPage, requestedLimit) ||
    requestedLimit;
  const total = num(meta.total, meta.totalCount, meta.count, items.length);
  const totalPages =
    num(meta.totalPages, meta.pages) ||
    (total > 0 ? Math.max(1, Math.ceil(total / Math.max(limit, 1))) : 0);
  const hasMore =
    totalPages > 0 ? page < totalPages : items.length >= requestedLimit;

  return {
    items,
    total: totalPages > 0 ? total : Math.max(total, items.length),
    page,
    limit,
    totalPages: totalPages || (hasMore ? page + 1 : page),
    hasMore,
  };
};
