import { toApiError } from '@/modules/dmt3/api/client';
import { dmt3Api, type JsonMap } from '@/modules/dmt3/api/dmt3.api';
import type {
  Beneficiary,
  Dmt3CommissionPreview,
  Remitter,
  TransferChargeBreakdown,
  TransferMode,
  TransferReceipt,
} from '@/modules/dmt3/types';
import { formatINR } from '@/utils/currency';
import { getGeoPoint } from '@/modules/dmt3/utils/location';
import {
  mapBanks,
  mapBeneficiaries,
  mapDmt3TransactionsPage,
  mapRemitter,
  remitterPayloadHasBeneficiaries,
  normalizeTransferMode,
  pickReferenceKey,
  pickTxnReference,
  pickTxnStatus,
} from '@/modules/dmt3/utils/mappers';
import {
  isDmt3Uuid,
  resolveRemitterGetRoute,
  type RemitterFlowRoute,
} from '@/modules/dmt3/utils/remitterFlow';
import {
  resolveDmt3ParentService,
  ServiceManager,
  ServiceNotFoundError,
} from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(toApiError(error).message);
  }
};

/**
 * Attach DMT3 serviceId/serviceCode from retailer services catalog.
 *
 * Live catalog parent for DMT3:
 *   id          = e2d588df-39aa-4a1d-8fff-320ce96efd88
 *   serviceCode = "104"
 *   serviceName = "dmt 3"
 *
 * Mode (IMPS/NEFT/RTGS) goes only in `transferMode` — do NOT send DMT_IMPS /
 * DMT3_IMPS child ids. Backend + commission use parent 104 + transferMode.
 */
const withDmt3Transfer = (_mode: TransferMode, payload: JsonMap): JsonMap => {
  try {
    const parent = resolveDmt3ParentService();
    return {
      ...payload,
      serviceId: parent.id,
      serviceCode: parent.serviceCode || '104',
    };
  } catch (error) {
    if (error instanceof ServiceNotFoundError) {
      throw new Error(
        'DMT3 service (code 104 / dmt 3) not found in retailer services catalog. Refresh services or ask admin to enable it.',
      );
    }
    throw error;
  }
};

const normalizeTransferAmount = (amount: unknown): number => {
  const raw =
    typeof amount === 'number'
      ? amount
      : Number(String(amount ?? '').replace(/,/g, '').trim());
  if (!Number.isFinite(raw) || raw <= 0) {
    throw new Error('Invalid transfer amount');
  }
  return raw;
};

const SENSITIVE_PAYLOAD_KEYS = new Set([
  'mpin',
  'otp',
  'password',
  'accessToken',
  'refreshToken',
  'token',
  'authorization',
  'accountNumber',
  'aadhaar',
  'aadhaarNumber',
  'pidData',
]);

const logDmt3Safe = (
  label: string,
  endpoint: string,
  body: JsonMap,
  extra?: JsonMap,
) => {
  if (typeof __DEV__ !== 'undefined' && !__DEV__) {
    return;
  }
  const safeBody: JsonMap = {};
  for (const [key, value] of Object.entries(body)) {
    if (SENSITIVE_PAYLOAD_KEYS.has(key) || /token|mpin|otp|password|aadhaar|account/i.test(key)) {
      safeBody[key] = value ? '[redacted]' : undefined;
      continue;
    }
    if (key === 'beneficiaryId' || key === 'remitterId' || key === 'serviceId' || key === 'subServiceId') {
      safeBody[key] = value ? '[present]' : undefined;
      continue;
    }
    if (key === 'remitterMobile' && typeof value === 'string' && value.length >= 4) {
      safeBody[key] = `XXXXXX${value.slice(-4)}`;
      continue;
    }
    safeBody[key] = value;
  }
  console.log(label, {
    endpoint,
    method: 'POST',
    serviceCode: body.serviceCode ?? null,
    subServiceCode: body.subServiceCode ?? null,
    amount: body.amount,
    amountType: typeof body.amount,
    transferMode: body.transferMode,
    hasServiceId: Boolean(body.serviceId),
    hasRetailerId: Boolean(body.retailerId),
    ...extra,
    body: safeBody,
  });
};

/**
 * Remitter / beneficiary APIs — attach DMT3 parent UUID (service 104 / dmt 3).
 * Do not inject mode children here (those belong on commission/payout only).
 */
const withDmt3 = (_childHint: string, payload: JsonMap): JsonMap => {
  try {
    return ServiceManager.withServiceId(
      ServiceLookup.DMT3.parent,
      undefined,
      payload,
    );
  } catch {
    try {
      return ServiceManager.withServiceId('dmt 3', undefined, payload);
    } catch {
      try {
        return ServiceManager.withServiceId('DMT3', undefined, payload);
      } catch {
        return payload;
      }
    }
  }
};

export interface RemitterLookupResult {
  remitter: Remitter | null;
  beneficiaries: Beneficiary[];
  beneficiariesFromSearch: boolean;
  referenceKey: string;
  route: RemitterFlowRoute;
  raw: JsonMap | null;
  exists: boolean;
  needsRegistration: boolean;
  needsOtp: boolean;
}

const num = (...values: unknown[]): number | undefined => {
  for (const value of values) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value.replace(/,/g, ''));
      if (Number.isFinite(parsed)) {
        return parsed;
      }
    }
  }
  return undefined;
};

const humanizeKey = (key: string): string =>
  key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\w/, c => c.toUpperCase());

const SKIP_PREVIEW_KEYS = new Set([
  'success',
  'message',
  'status',
  'data',
  'amount',
  'transferAmount',
  'txnAmount',
  'charges',
  'charge',
  'fee',
  'gst',
  'tax',
  'commission',
  'commision',
  'finalDebit',
  'totalDebit',
  'debitAmount',
  'netAmount',
  'netDebit',
  'totalAmount',
  'serviceId',
  'service_id',
  'ServiceId',
  'serviceCode',
  'service_code',
  'ServiceCode',
  'subServiceId',
  'sub_service_id',
  'SubServiceId',
]);

const mapCommissionPreview = (
  raw: JsonMap,
  fallbackAmount: number,
): Dmt3CommissionPreview => {
  const nested =
    raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
      ? (raw.data as JsonMap)
      : raw;
  const amount =
    num(
      nested.amount,
      nested.transferAmount,
      nested.txnAmount,
      raw.amount,
      raw.transferAmount,
    ) ?? fallbackAmount;
  const charges =
    num(nested.charges, nested.charge, nested.fee, raw.charges, raw.charge) ??
    0;
  const gst = num(nested.gst, nested.tax, raw.gst, raw.tax) ?? 0;
  const commission =
    num(nested.commission, nested.commision, raw.commission, raw.commision) ??
    0;
  const finalDebit =
    num(
      nested.finalDebit,
      nested.totalDebit,
      nested.debitAmount,
      nested.totalAmount,
      raw.finalDebit,
      raw.totalDebit,
      raw.debitAmount,
    ) ?? amount + charges + gst;
  const netAmount = num(nested.netAmount, nested.netDebit, raw.netAmount);

  const extras: Array<{ label: string; value: string }> = [];
  for (const [key, value] of Object.entries(nested)) {
    const keyNorm = key.replace(/[_-]/g, '').toLowerCase();
    if (
      SKIP_PREVIEW_KEYS.has(key) ||
      SKIP_PREVIEW_KEYS.has(keyNorm) ||
      keyNorm === 'serviceid' ||
      keyNorm === 'servicecode' ||
      keyNorm === 'subserviceid'
    ) {
      continue;
    }
    if (value === null || value === undefined) {
      continue;
    }
    if (typeof value === 'object') {
      continue;
    }
    const asNumber = num(value);
    extras.push({
      label: humanizeKey(key),
      value:
        asNumber !== undefined && /amount|charge|fee|gst|tax|debit|commission/i.test(key)
          ? formatINR(asNumber)
          : String(value),
    });
  }

  return {
    amount,
    charges,
    gst,
    commission,
    finalDebit,
    netAmount,
    extras,
    raw: nested,
  };
};

export const dmt3Service = {
  /**
   * GET /remitter/:mobile — 404 → REGISTER, else BENEFICIARIES.
   * Never routes to biometric.
   */
  async lookupRemitter(mobile: string): Promise<RemitterLookupResult> {
    return wrap(async () => {
      try {
        const raw = await dmt3Api.getRemitter(mobile);
        const mapped = mapRemitter(raw, mobile);
        const beneficiaries = mapBeneficiaries(raw);
        const beneficiariesFromSearch = remitterPayloadHasBeneficiaries(raw);
        const referenceKey =
          pickReferenceKey(raw, mapped) || mapped.referenceKey || '';
        const route = resolveRemitterGetRoute(true, mapped.status);
        const needsOtp = route === 'VERIFY_OTP';
        return {
          remitter: {
            ...mapped,
            mobile: mapped.mobile || mobile,
            referenceKey: referenceKey || mapped.referenceKey,
          },
          beneficiaries,
          beneficiariesFromSearch,
          referenceKey,
          route,
          raw,
          exists: true,
          needsRegistration: false,
          needsOtp,
        };
      } catch (error) {
        const status =
          error &&
          typeof error === 'object' &&
          'response' in error &&
          (error as { response?: { status?: number } }).response?.status;
        const message = toApiError(error).message;
        if (status === 404 || /not found/i.test(message)) {
          return {
            remitter: null,
            beneficiaries: [],
            beneficiariesFromSearch: false,
            referenceKey: '',
            route: 'REGISTER',
            raw: null,
            exists: false,
            needsRegistration: true,
            needsOtp: false,
          };
        }
        throw error;
      }
    });
  },

  refreshRemitter(mobile: string): Promise<Remitter> {
    return wrap(async () =>
      mapRemitter(await dmt3Api.getRemitter(mobile), mobile),
    );
  },

  registerRemitter(payload: {
    mobile: string;
    name?: string;
    email?: string;
  }) {
    return wrap(() =>
      dmt3Api.registerRemitter(
        withDmt3(ServiceLookup.DMT.imps, {
          mobile: payload.mobile,
          ...(payload.name ? { name: payload.name } : {}),
          ...(payload.email ? { email: payload.email } : {}),
        }),
      ),
    );
  },

  resendRemitterOtp(mobile: string) {
    return wrap(() =>
      dmt3Api.resendRemitterOtp(
        withDmt3(ServiceLookup.DMT.imps, { mobile }),
      ),
    );
  },

  verifyRemitterOtp(mobile: string, otp: string) {
    return wrap(async () => {
      const raw = await dmt3Api.verifyRemitterOtp(
        withDmt3(ServiceLookup.DMT.imps, { mobile, otp }),
      );
      return mapRemitter(raw, mobile);
    });
  },

  listBeneficiaries(
    remitterMobile: string,
    remitterId?: string,
  ): Promise<Beneficiary[]> {
    return wrap(async () =>
      mapBeneficiaries(
        await dmt3Api.listBeneficiaries({
          remitterMobile,
          ...(isDmt3Uuid(remitterId) ? { remitterId } : {}),
        }),
      ),
    );
  },

  listBanks() {
    return wrap(async () => mapBanks(await dmt3Api.listBanks()));
  },

  addBeneficiary(payload: {
    remitterMobile: string;
    remitterId?: string;
    name: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    accountType?: string;
    mobile?: string;
    email?: string;
  }) {
    return wrap(async () => {
      const geo = await getGeoPoint();
      const bankName = payload.bankName.trim();
      if (bankName.length < 2) {
        throw new Error('Bank name is required');
      }
      return dmt3Api.addBeneficiary(
        withDmt3(ServiceLookup.DMT.imps, {
          remitterMobile: payload.remitterMobile,
          ...(isDmt3Uuid(payload.remitterId)
            ? { remitterId: payload.remitterId }
            : {}),
          name: payload.name.trim(),
          accountNumber: payload.accountNumber.trim(),
          ifscCode: payload.ifscCode,
          bankName,
          accountType: payload.accountType || 'SAVING',
          ...(payload.mobile ? { mobile: payload.mobile } : {}),
          ...(payload.email ? { email: payload.email } : {}),
          latitude: geo.latitude,
          longitude: geo.longitude,
        }),
      );
    });
  },

  /** No biometric — optional lat/long only. */
  verifyBeneficiary(payload: { beneficiaryId: string }) {
    return wrap(async () => {
      let latitude: string | undefined;
      let longitude: string | undefined;
      try {
        const geo = await getGeoPoint();
        latitude = geo.latitude;
        longitude = geo.longitude;
      } catch {
        // optional
      }
      const raw = await dmt3Api.verifyBeneficiary(
        withDmt3(ServiceLookup.DMT.imps, {
          beneficiaryId: payload.beneficiaryId,
          ...(latitude ? { latitude } : {}),
          ...(longitude ? { longitude } : {}),
        }),
      );
      return {
        raw,
        beneficiaries: mapBeneficiaries(raw),
        referenceKey: pickReferenceKey(raw),
      };
    });
  },

  deleteBeneficiary(beneficiaryId: string) {
    return wrap(() => dmt3Api.deleteBeneficiary(beneficiaryId));
  },

  /**
   * Backend commission/charges preview — never hard-code values.
   */
  async previewCommission(payload: {
    amount: number;
    transferMode: TransferMode;
    beneficiaryId: string;
    remitterMobile?: string;
  }): Promise<Dmt3CommissionPreview> {
    return wrap(async () => {
      const mode = normalizeTransferMode(payload.transferMode);
      // Skip GPS on preview — location can take several seconds and is
      // not required to show charges. Real payout still attaches geo.
      const amount = normalizeTransferAmount(payload.amount);
      const body = withDmt3Transfer(mode, {
        amount,
        transferMode: mode,
        beneficiaryId: payload.beneficiaryId,
        ...(payload.remitterMobile
          ? { remitterMobile: payload.remitterMobile }
          : {}),
      });
      logDmt3Safe(
        '[DMT3 MOBILE REQUEST]',
        '/api/v1/dmt3/commission/preview',
        body,
      );
      const raw = await dmt3Api.commissionPreview(body);
      logDmt3Safe('[DMT3 MOBILE RESPONSE]', '/api/v1/dmt3/commission/preview', {
        success: raw?.success,
        message: typeof raw?.message === 'string' ? raw.message : undefined,
      });
      return mapCommissionPreview(raw, amount);
    });
  },

  /** @deprecated Prefer previewCommission — kept for Processing fallback only. */
  calculateCharges(
    amount: number,
    _mode: TransferMode,
  ): Promise<TransferChargeBreakdown> {
    return Promise.resolve({
      amount,
      charges: 0,
      gst: 0,
      commission: 0,
      finalDebit: amount,
    });
  },

  /**
   * Payout IMPS / NEFT / RTGS. No transfer OTP. No biometric.
   * Backend requires 4-digit retailer MPIN on every payout.
   * Caller must pass mpin from in-memory input only — never persist it.
   */
  payout(payload: {
    beneficiaryId: string;
    amount: number;
    transferMode: TransferMode;
    mpin: string;
    remitterMobile: string;
    payerName?: string;
    email?: string;
    remarks?: string;
    idempotencyKey: string;
  }) {
    return wrap(async () => {
      if (!payload.beneficiaryId) {
        throw new Error('beneficiaryId missing');
      }
      if (!payload.idempotencyKey) {
        throw new Error('idempotencyKey required');
      }
      const mpin = String(payload.mpin || '').trim();
      if (!/^\d{4}$/.test(mpin)) {
        throw new Error('Enter a valid 4-digit MPIN');
      }
      const amount = normalizeTransferAmount(payload.amount);
      const mode = normalizeTransferMode(payload.transferMode);
      const geo = await getGeoPoint();
      // Match live web payout: parent service 104 + transferMode (no mode child ids).
      const body = withDmt3Transfer(mode, {
        beneficiaryId: payload.beneficiaryId,
        amount,
        transferMode: mode,
        latitude: geo.latitude,
        longitude: geo.longitude,
        remitterMobile: payload.remitterMobile,
        clientTxnId: payload.idempotencyKey,
        idempotencyKey: payload.idempotencyKey,
        mpin,
        ...(payload.payerName ? { payerName: payload.payerName } : {}),
        ...(payload.email ? { email: payload.email } : {}),
        ...(payload.remarks ? { remarks: payload.remarks.slice(0, 10) } : {}),
      });
      const endpoint =
        mode === 'RTGS'
          ? '/api/v1/dmt3/payout/rtgs'
          : mode === 'NEFT'
            ? '/api/v1/dmt3/payout/neft'
            : '/api/v1/dmt3/payout/imps';
      logDmt3Safe('[DMT3 MOBILE REQUEST]', endpoint, body);

      const raw =
        mode === 'RTGS'
          ? await dmt3Api.payoutRtgs(body)
          : mode === 'NEFT'
            ? await dmt3Api.payoutNeft(body)
            : await dmt3Api.payoutImps(body);

      logDmt3Safe('[DMT3 MOBILE RESPONSE]', endpoint, {
        success: raw?.success,
        message: typeof raw?.message === 'string' ? raw.message : undefined,
        status: pickTxnStatus(raw),
      });

      return {
        raw,
        reference: pickTxnReference(raw),
        status: pickTxnStatus(raw),
      };
    });
  },

  getTransactionStatus(reference: string) {
    return wrap(async () => {
      const raw = await dmt3Api.getTransactionStatus(reference);
      return {
        raw,
        reference: pickTxnReference(raw) || reference,
        status: pickTxnStatus(raw),
      };
    });
  },

  listTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
    transferMode?: string;
    startDate?: string;
    endDate?: string;
    transactionId?: string;
    reference?: string;
  }) {
    return wrap(async () =>
      mapDmt3TransactionsPage(
        await dmt3Api.listTransactions(params),
        params?.page ?? 1,
        params?.limit ?? 20,
      ),
    );
  },

  getLedger(params?: {
    page?: number;
    limit?: number;
    status?: string;
    transferMode?: string;
    startDate?: string;
    endDate?: string;
    transactionId?: string;
    reference?: string;
  }) {
    return wrap(async () =>
      mapDmt3TransactionsPage(
        await dmt3Api.getLedger(params),
        params?.page ?? 1,
        params?.limit ?? 20,
      ),
    );
  },

  getReceipt(reference: string) {
    return wrap(() => dmt3Api.getReceipt(reference));
  },

  getTransaction(id: string) {
    return wrap(() => dmt3Api.getTransaction(id));
  },

  enquireTransaction(id: string) {
    return wrap(async () => {
      const raw = await dmt3Api.enquireTransaction(id);
      return {
        raw,
        reference: pickTxnReference(raw),
        status: pickTxnStatus(raw),
      };
    });
  },

  adminListTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
    transferMode?: string;
    startDate?: string;
    endDate?: string;
    transactionId?: string;
    reference?: string;
    retailerId?: string;
    mobile?: string;
    search?: string;
  }) {
    return wrap(async () =>
      mapDmt3TransactionsPage(
        await dmt3Api.adminListTransactions(params),
        params?.page ?? 1,
        params?.limit ?? 20,
      ),
    );
  },

  adminEnquireTransaction(id: string) {
    return wrap(async () => {
      const raw = await dmt3Api.adminEnquireTransaction(id);
      return {
        raw,
        reference: pickTxnReference(raw),
        status: pickTxnStatus(raw),
      };
    });
  },

  adminFinzengBalance() {
    return wrap(async () => {
      const raw = await dmt3Api.adminFinzengBalance();
      const nested =
        raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)
          ? (raw.data as JsonMap)
          : raw;
      const balance =
        num(
          nested.balance,
          nested.availableBalance,
          nested.available,
          nested.walletBalance,
          nested.amount,
          raw.balance,
          raw.availableBalance,
        ) ?? 0;
      return {
        balance,
        currency: String(nested.currency ?? raw.currency ?? 'INR'),
        raw: nested,
      };
    });
  },

  buildReceipt(params: {
    remitter: Remitter;
    beneficiary: Beneficiary;
    amount: number;
    mode: TransferMode;
    remarks: string;
    charges: TransferChargeBreakdown;
    status: string;
    reference: string;
    raw?: JsonMap;
  }): TransferReceipt {
    const raw = params.raw ?? {};
    const walletRaw =
      raw.wallet && typeof raw.wallet === 'object'
        ? (raw.wallet as Record<string, unknown>)
        : null;
    const nestedBene =
      raw.beneficiary && typeof raw.beneficiary === 'object'
        ? (raw.beneficiary as Record<string, unknown>)
        : null;
    const nestedRemitter =
      raw.remitter && typeof raw.remitter === 'object'
        ? (raw.remitter as Record<string, unknown>)
        : null;
    const transferAmount =
      typeof walletRaw?.transferAmount === 'number'
        ? walletRaw.transferAmount
        : typeof raw.amount === 'number'
          ? raw.amount
          : params.amount;
    const totalDeducted =
      typeof walletRaw?.totalDeducted === 'number'
        ? walletRaw.totalDeducted
        : typeof raw.totalDebited === 'number'
          ? raw.totalDebited
          : params.charges.finalDebit;
    const message =
      typeof raw.message === 'string' && raw.message.trim()
        ? raw.message.trim()
        : undefined;
    const date =
      typeof raw.finalizedAt === 'string'
        ? raw.finalizedAt
        : typeof raw.createdAt === 'string'
          ? raw.createdAt
          : new Date().toISOString();
    const utr = String(raw.utr ?? raw.bankRef ?? raw.UTR ?? params.reference ?? '');
    const rrn = String(raw.bankRef ?? raw.rrn ?? raw.RRN ?? utr);

    return {
      transactionId: String(
        raw.clientTxnId ?? pickTxnReference(raw) ?? params.reference,
      ),
      rrn,
      utr,
      amount: transferAmount,
      charges:
        typeof raw.charges === 'number' ? raw.charges : params.charges.charges,
      gst: params.charges.gst,
      finalDebit: totalDeducted,
      mode: params.mode,
      remarks: params.remarks,
      status: params.status,
      date,
      beneficiary: {
        ...params.beneficiary,
        name: String(raw.payeeName ?? nestedBene?.name ?? params.beneficiary.name),
        bankName: String(
          raw.bankName ?? nestedBene?.bankName ?? params.beneficiary.bankName,
        ),
        accountNumber: String(
          nestedBene?.accountNumber ?? params.beneficiary.accountNumber,
        ),
        accountMasked: String(
          raw.accountMasked ??
            nestedBene?.accountMasked ??
            params.beneficiary.accountMasked,
        ),
        ifsc: String(
          raw.ifscCode ??
            nestedBene?.ifscCode ??
            nestedBene?.ifsc ??
            params.beneficiary.ifsc,
        ),
        mobile: String(
          nestedBene?.mobile ?? params.beneficiary.mobile ?? '',
        ),
      },
      remitter: {
        ...params.remitter,
        name: String(raw.payerName ?? nestedRemitter?.name ?? params.remitter.name),
        mobile: String(
          nestedRemitter?.mobile ?? params.remitter.mobile,
        ),
      },
      reference: String(raw.reference ?? params.reference),
      message,
      wallet: walletRaw
        ? {
            openingBalance:
              typeof walletRaw.openingBalance === 'number'
                ? walletRaw.openingBalance
                : undefined,
            transferAmount,
            charge:
              typeof walletRaw.charge === 'number'
                ? walletRaw.charge
                : undefined,
            totalDeducted,
            closingBalance:
              typeof walletRaw.closingBalance === 'number'
                ? walletRaw.closingBalance
                : undefined,
          }
        : undefined,
    };
  },
};
