import { apiClient } from '@/api/api';
import type { ApiResponse } from '@/types/api';
import type {
  CompanyBankAccount,
  CreateFundRequestPayload,
  FundRequestItem,
  FundRequestListParams,
  FundRequestListResult,
  FundRequestPerson,
  FundRequestStatus,
} from '@/modules/fundRequest/types';

type JsonMap = Record<string, unknown>;

const unwrap = <T>(response: { data: ApiResponse<T> | T }): T => {
  const body = response.data as ApiResponse<T> & T;
  if (
    body &&
    typeof body === 'object' &&
    'data' in body &&
    (body as ApiResponse<T>).data !== undefined
  ) {
    return (body as ApiResponse<T>).data as T;
  }
  return body as T;
};

const assertSuccess = (response: { data: ApiResponse<unknown> }) => {
  if (
    response.data &&
    typeof response.data === 'object' &&
    'success' in response.data &&
    response.data.success === false
  ) {
    throw new Error(response.data.message || 'Request failed');
  }
};

const asRecord = (value: unknown): JsonMap | null =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as JsonMap)
    : null;

const pickString = (
  source: JsonMap | null,
  keys: string[],
  fallback = '',
): string => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value);
    }
  }
  return fallback;
};

const pickNumber = (source: JsonMap | null, keys: string[], fallback = 0): number => {
  if (!source) {
    return fallback;
  }
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim() && !Number.isNaN(Number(value))) {
      return Number(value);
    }
  }
  return fallback;
};

const normalizeStatus = (value: string): FundRequestStatus => {
  const upper = value.trim().toUpperCase();
  if (!upper) {
    return 'PENDING';
  }
  if (upper.includes('APPROVE')) {
    return 'APPROVED';
  }
  if (upper.includes('REJECT')) {
    return 'REJECTED';
  }
  if (upper.includes('CANCEL')) {
    return 'CANCELLED';
  }
  if (upper.includes('PEND')) {
    return 'PENDING';
  }
  return upper;
};

const mapPerson = (raw: unknown): FundRequestPerson | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const name = pickString(row, [
    'name',
    'fullName',
    'retailerName',
    'userName',
    'displayName',
  ]);
  if (!name && !pickString(row, ['mobile', 'phone', 'id'])) {
    return null;
  }
  return {
    id: pickString(row, ['id', 'userId', 'retailerId']),
    name: name || '—',
    code: pickString(row, ['code', 'retailerCode', 'agentCode', 'userCode']),
    role: pickString(row, ['role', 'userRole', 'roleName']),
    mobile: pickString(row, ['mobile', 'phone', 'mobileNumber', 'phoneNumber']),
    email: pickString(row, ['email']),
    raw: row,
  };
};

export const mapBankAccount = (raw: unknown): CompanyBankAccount | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }
  const id = pickString(row, [
    'id',
    'linkedBankAccountId',
    'bankAccountId',
    'accountId',
    'uuid',
  ]);
  const bankName = pickString(row, ['bankName', 'bank', 'bank_name']);
  const accountNumber = pickString(row, [
    'accountNumber',
    'account_number',
    'accountNo',
    'accNo',
  ]);
  if (!id && !accountNumber && !bankName) {
    return null;
  }
  return {
    id: id || accountNumber,
    bankName: bankName || 'Bank',
    accountHolderName: pickString(row, [
      'accountHolderName',
      'accountHolder',
      'holderName',
      'beneficiaryName',
      'accountName',
    ]),
    accountNumber,
    ifsc: pickString(row, ['ifsc', 'ifscCode', 'IFSC', 'bankIfsc']),
    branch: pickString(row, ['branch', 'branchName', 'branch_name']),
    accountType: pickString(row, ['accountType', 'type']),
    status: pickString(row, ['status'], 'ACTIVE'),
    raw: row,
  };
};

/** True when value looks like a bank-account row (not meta/pagination). */
const isBankAccountLike = (value: unknown): boolean => {
  const row = asRecord(value);
  if (!row) {
    return false;
  }
  return Boolean(
    pickString(row, [
      'id',
      'linkedBankAccountId',
      'bankAccountId',
      'accountId',
      'uuid',
      'accountNumber',
      'account_number',
      'accountNo',
      'bankName',
      'bank_name',
      'ifsc',
      'ifscCode',
    ]),
  );
};

/**
 * Convert bank-account payloads to an array.
 * Supports arrays, nested list keys, and object maps like
 * `{ "0": { id, bankName, ... } }` from GET /api/v1/my-bank-accounts.
 */
export const extractBankAccountsList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }

  const root = asRecord(payload);
  if (!root) {
    return [];
  }

  for (const key of ['items', 'accounts', 'bankAccounts', 'records', 'rows']) {
    if (Array.isArray(root[key])) {
      return root[key] as unknown[];
    }
  }

  if (Array.isArray(root.data)) {
    return root.data as unknown[];
  }

  const dataRec = asRecord(root.data) || root;
  const values = Object.values(dataRec).filter(isBankAccountLike);
  if (values.length > 0) {
    return values;
  }

  // Single account object
  if (isBankAccountLike(dataRec)) {
    return [dataRec];
  }

  return [];
};

const extractList = (payload: unknown): unknown[] => {
  if (Array.isArray(payload)) {
    return payload;
  }
  const root = asRecord(payload);
  if (!root) {
    return [];
  }
  for (const key of [
    'items',
    'requests',
    'fundRequests',
    'data',
    'records',
    'rows',
    'accounts',
    'bankAccounts',
  ]) {
    if (Array.isArray(root[key])) {
      return root[key] as unknown[];
    }
  }
  const nested = asRecord(root.data);
  if (nested) {
    for (const key of [
      'items',
      'requests',
      'fundRequests',
      'records',
      'rows',
      'accounts',
      'bankAccounts',
    ]) {
      if (Array.isArray(nested[key])) {
        return nested[key] as unknown[];
      }
    }
  }
  return [];
};

const extractMeta = (payload: unknown, fallbackPage: number, fallbackLimit: number) => {
  const root = asRecord(payload) || {};
  const nested = asRecord(root.data) || {};
  const meta = asRecord(root.meta) || asRecord(nested.meta) || root;
  const page = pickNumber(meta, ['page', 'currentPage'], fallbackPage);
  const limit = pickNumber(meta, ['limit', 'pageSize', 'perPage'], fallbackLimit);
  const total = pickNumber(meta, ['total', 'totalCount', 'count'], 0);
  const totalPages = pickNumber(
    meta,
    ['totalPages', 'pageCount'],
    limit > 0 && total > 0 ? Math.ceil(total / limit) : page,
  );
  return { page, limit, total, totalPages };
};

export const mapFundRequest = (raw: unknown): FundRequestItem | null => {
  const row = asRecord(raw);
  if (!row) {
    return null;
  }

  const company =
    mapBankAccount(
      row.companyAccount ||
        row.companyBankAccount ||
        row.bankAccount ||
        row.bank ||
        row.account,
    ) || null;

  const id = pickString(row, ['id', 'fundRequestId', 'requestId', 'uuid']);
  if (!id) {
    return null;
  }

  const referenceNumber = pickString(row, [
    'referenceNumber',
    'referenceNo',
    'refNumber',
    'txnReference',
  ]);
  const utr = pickString(row, ['utr', 'utrNumber', 'utrNo', 'transactionUtr'], referenceNumber);
  const reference = pickString(
    row,
    ['reference', 'requestReference', 'requestNo', 'requestNumber'],
    referenceNumber || id,
  );

  const requester =
    mapPerson(row.requester || row.retailer || row.requestedBy || row.user) ||
    null;
  const approver =
    mapPerson(row.approver || row.approvedByUser || row.actionBy) || null;

  return {
    id,
    reference,
    referenceNumber: referenceNumber || utr,
    utr,
    amount: pickNumber(row, ['amount', 'requestAmount', 'fundAmount']),
    paymentMode: pickString(row, ['paymentMode', 'payment_mode', 'mode', 'payMode']),
    fundingMode: pickString(row, ['fundingMode', 'funding_mode', 'fundMode'], ''),
    status: normalizeStatus(pickString(row, ['status', 'requestStatus'], 'PENDING')),
    depositDate: pickString(row, [
      'depositDate',
      'deposit_date',
      'paymentDate',
      'txnDate',
    ]),
    createdAt: pickString(row, ['createdAt', 'created_at', 'requestDate', 'requestedAt']),
    updatedAt: pickString(row, ['updatedAt', 'updated_at']),
    remarks: pickString(row, ['remarks', 'remark', 'note', 'description']),
    adminRemarks: pickString(row, [
      'adminRemarks',
      'adminRemark',
      'admin_remarks',
      'adminNote',
    ]),
    approvalRemarks: pickString(row, [
      'approvalRemarks',
      'approvalRemark',
      'approveRemarks',
    ]),
    rejectionRemarks: pickString(row, [
      'rejectionRemarks',
      'rejectionRemark',
      'rejectRemarks',
      'rejectReason',
      'rejectionReason',
    ]),
    approvedAt: pickString(row, ['approvedAt', 'approved_at', 'approvalDate']),
    rejectedAt: pickString(row, ['rejectedAt', 'rejected_at', 'rejectionDate']),
    cancelledAt: pickString(row, ['cancelledAt', 'cancelled_at', 'cancelDate']),
    imageUrl: pickString(row, [
      'imageUrl',
      'receiptUrl',
      'screenshotUrl',
      'paymentProofUrl',
      'proofUrl',
      'fileUrl',
      'documentUrl',
      'attachmentUrl',
    ]),
    bankName:
      pickString(row, ['bankName', 'bank_name']) || company?.bankName || '',
    accountHolderName:
      pickString(row, ['accountHolderName', 'accountHolder', 'holderName']) ||
      company?.accountHolderName ||
      '',
    accountNumber:
      pickString(row, ['accountNumber', 'account_number']) ||
      company?.accountNumber ||
      '',
    ifsc: pickString(row, ['ifsc', 'ifscCode']) || company?.ifsc || '',
    branch: pickString(row, ['branch', 'branchName']) || company?.branch || '',
    bankAccountId: pickString(row, [
      'linkedBankAccountId',
      'bankAccountId',
      'companyBankAccountId',
      'accountId',
    ], company?.id || ''),
    requester,
    approver,
    approvedBy:
      pickString(row, ['approvedBy', 'approved_by']) ||
      approver?.name ||
      '',
    rejectedBy: pickString(row, ['rejectedBy', 'rejected_by']),
    companyAccount: company,
    raw: row,
  };
};

export const mapFundRequestList = (
  payload: unknown,
  params: FundRequestListParams,
): FundRequestListResult => {
  const page = params.page ?? 1;
  const limit = params.limit ?? 20;
  const items = extractList(payload)
    .map(mapFundRequest)
    .filter((item): item is FundRequestItem => Boolean(item));
  const meta = extractMeta(payload, page, limit);
  const total = meta.total || items.length;
  const totalPages =
    meta.totalPages ||
    (meta.limit > 0 ? Math.max(1, Math.ceil(total / meta.limit)) : page);
  return {
    items,
    page: meta.page || page,
    limit: meta.limit || limit,
    total,
    totalPages,
    hasMore: (meta.page || page) < totalPages && items.length > 0,
  };
};

export const mapBankAccounts = (payload: unknown): CompanyBankAccount[] =>
  extractBankAccountsList(payload)
    .map(mapBankAccount)
    .filter((item): item is CompanyBankAccount => Boolean(item));

export const fundRequestApi = {
  list(params: FundRequestListParams = {}) {
    const query: Record<string, string | number> = {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    };
    if (params.status && params.status !== 'ALL') {
      query.status = params.status;
    }
    if (params.search?.trim()) {
      query.search = params.search.trim();
    }
    if (params.sort === 'oldest') {
      query.sort = 'asc';
      query.sortBy = 'createdAt';
      query.order = 'ASC';
    } else if (params.sort === 'newest') {
      query.sort = 'desc';
      query.sortBy = 'createdAt';
      query.order = 'DESC';
    }

    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>('/api/v1/fund-requests', {
        params: query,
      })
      .then(res => {
        assertSuccess(res);
        return mapFundRequestList(unwrap(res), params);
      });
  },

  getById(id: string) {
    return apiClient
      .get<ApiResponse<JsonMap>>(`/api/v1/fund-requests/${encodeURIComponent(id)}`)
      .then(res => {
        assertSuccess(res);
        const mapped = mapFundRequest(unwrap(res));
        if (!mapped) {
          throw new Error('Fund request not found');
        }
        return mapped;
      });
  },

  create(payload: CreateFundRequestPayload) {
    /**
     * Match retailer portal POST /api/v1/fund-requests multipart payload:
     * amount, paymentMode, linkedBankAccountId, depositDate,
     * referenceNumber, utr, remarks, image
     */
    const form = new FormData();
    const utr = (payload.utr || payload.referenceNumber).trim();
    const referenceNumber = payload.referenceNumber.trim();

    form.append('amount', String(payload.amount));
    form.append('paymentMode', payload.paymentMode);
    form.append('linkedBankAccountId', payload.linkedBankAccountId);
    form.append('depositDate', payload.depositDate);
    form.append('referenceNumber', referenceNumber);
    form.append('utr', utr);
    form.append('remarks', payload.remarks?.trim() || '');
    form.append('image', {
      uri: payload.image.uri,
      type: payload.image.type || 'image/jpeg',
      name: payload.image.name || `payment-${Date.now()}.jpg`,
    } as unknown as Blob);

    return apiClient
      .post<ApiResponse<JsonMap>>('/api/v1/fund-requests', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      .then(res => {
        assertSuccess(res);
        const mapped = mapFundRequest(unwrap(res));
        if (!mapped) {
          return {
            id: '',
            reference: '',
            referenceNumber,
            utr,
            amount: payload.amount,
            paymentMode: payload.paymentMode,
            fundingMode: '',
            status: 'PENDING',
            depositDate: payload.depositDate,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            remarks: payload.remarks || '',
            adminRemarks: '',
            approvalRemarks: '',
            rejectionRemarks: '',
            approvedAt: '',
            rejectedAt: '',
            cancelledAt: '',
            imageUrl: '',
            bankName: '',
            accountHolderName: '',
            accountNumber: '',
            ifsc: '',
            branch: '',
            bankAccountId: payload.linkedBankAccountId,
            requester: null,
            approver: null,
            approvedBy: '',
            rejectedBy: '',
            companyAccount: null,
            raw: {},
          } satisfies FundRequestItem;
        }
        return mapped;
      });
  },
};

export const bankAccountApi = {
  listMine() {
    return apiClient
      .get<ApiResponse<JsonMap | JsonMap[]>>('/api/v1/my-bank-accounts')
      .then(res => {
        assertSuccess(res);
        return mapBankAccounts(unwrap(res));
      });
  },
};
