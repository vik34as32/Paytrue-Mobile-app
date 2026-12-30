import { toApiError } from '@/modules/dmt2/api/client';
import { dmt2Api, type JsonMap } from '@/modules/dmt2/api/dmt2.api';
import type {
  Beneficiary,
  Remitter,
  TransferChargeBreakdown,
  TransferMode,
  TransferReceipt,
} from '@/modules/dmt2/types';
import { getGeoPoint } from '@/modules/dmt2/utils/location';
import {
  mapBeneficiaries,
  mapDmt2TransactionsPage,
  mapRemitter,
  normalizeTransferMode,
  pickReferenceKey,
  pickTxnReference,
  pickTxnStatus,
} from '@/modules/dmt2/utils/mappers';
import {
  resolveRemitterGetRoute,
  type RemitterFlowRoute,
} from '@/modules/dmt2/utils/remitterFlow';
import {
  resolveDmtTransferChild,
  ServiceManager,
} from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw new Error(toApiError(error).message);
  }
};

/** Prefer DMT2 catalog parent; fall back to DMT child service names. */
const withDmt2 = (childHint: string, payload: JsonMap): JsonMap => {
  try {
    return ServiceManager.withServiceId(
      ServiceLookup.DMT2.parent,
      childHint,
      payload,
    );
  } catch {
    try {
      return ServiceManager.withServiceId(
        ServiceLookup.DMT.parent,
        childHint,
        payload,
      );
    } catch {
      return payload;
    }
  }
};

export interface RemitterLookupResult {
  remitter: Remitter | null;
  referenceKey: string;
  route: RemitterFlowRoute;
  raw: JsonMap | null;
  exists: boolean;
  needsRegistration: boolean;
}

export const dmt2Service = {
  /**
   * GET /remitter/:mobile — 404 → REGISTER, else BENEFICIARIES.
   * Never routes to biometric.
   */
  async lookupRemitter(mobile: string): Promise<RemitterLookupResult> {
    return wrap(async () => {
      try {
        const raw = await dmt2Api.getRemitter(mobile);
        const remitter = mapRemitter(raw, mobile);
        const referenceKey =
          pickReferenceKey(raw, remitter) || remitter.referenceKey || '';
        const found = Boolean(remitter.mobile);
        const route = resolveRemitterGetRoute(found);
        return {
          remitter: found
            ? { ...remitter, referenceKey: referenceKey || remitter.referenceKey }
            : null,
          referenceKey,
          route,
          raw,
          exists: found,
          needsRegistration: !found,
        };
      } catch (error) {
        const status =
          error &&
          typeof error === 'object' &&
          'response' in error &&
          (error as { response?: { status?: number } }).response?.status;
        if (status === 404) {
          return {
            remitter: null,
            referenceKey: '',
            route: 'REGISTER',
            raw: null,
            exists: false,
            needsRegistration: true,
          };
        }
        throw error;
      }
    });
  },

  refreshRemitter(mobile: string): Promise<Remitter> {
    return wrap(async () =>
      mapRemitter(await dmt2Api.getRemitter(mobile), mobile),
    );
  },

  registerRemitter(payload: {
    mobile: string;
    name?: string;
    email?: string;
  }) {
    return wrap(() =>
      dmt2Api.registerRemitter(
        withDmt2(ServiceLookup.DMT.imps, {
          mobile: payload.mobile,
          ...(payload.name ? { name: payload.name } : {}),
          ...(payload.email ? { email: payload.email } : {}),
        }),
      ),
    );
  },

  resendRemitterOtp(mobile: string) {
    return wrap(() =>
      dmt2Api.resendRemitterOtp(
        withDmt2(ServiceLookup.DMT.imps, { mobile }),
      ),
    );
  },

  verifyRemitterOtp(mobile: string, otp: string) {
    return wrap(async () => {
      const raw = await dmt2Api.verifyRemitterOtp(
        withDmt2(ServiceLookup.DMT.imps, { mobile, otp }),
      );
      return mapRemitter(raw, mobile);
    });
  },

  listBeneficiaries(remitterMobile: string): Promise<Beneficiary[]> {
    return wrap(async () =>
      mapBeneficiaries(
        await dmt2Api.listBeneficiaries({ remitterMobile }),
      ),
    );
  },

  addBeneficiary(payload: {
    remitterMobile: string;
    remitterId?: string;
    name: string;
    accountNumber: string;
    ifscCode: string;
    accountType?: string;
    mobile?: string;
    email?: string;
  }) {
    return wrap(async () => {
      const geo = await getGeoPoint();
      return dmt2Api.addBeneficiary(
        withDmt2(ServiceLookup.DMT.imps, {
          remitterMobile: payload.remitterMobile,
          ...(payload.remitterId ? { remitterId: payload.remitterId } : {}),
          name: payload.name,
          accountNumber: payload.accountNumber,
          ifscCode: payload.ifscCode,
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
      const raw = await dmt2Api.verifyBeneficiary(
        withDmt2(ServiceLookup.DMT.imps, {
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

  calculateCharges(
    amount: number,
    _mode: TransferMode,
  ): Promise<TransferChargeBreakdown> {
    const charges = Math.max(5, Math.round(amount * 0.0025 * 100) / 100);
    const gst = Math.round(charges * 0.18 * 100) / 100;
    return Promise.resolve({
      amount,
      charges,
      gst,
      finalDebit: amount + charges + gst,
    });
  },

  /**
   * Payout IMPS / NEFT / RTGS — MPIN required. No transfer OTP.
   * Never log mpin.
   */
  payout(payload: {
    beneficiaryId: string;
    amount: number;
    transferMode: TransferMode;
    mpin: string;
    remitterMobile: string;
    payerName?: string;
    remarks?: string;
    idempotencyKey: string;
  }) {
    return wrap(async () => {
      if (!payload.beneficiaryId) {
        throw new Error('beneficiaryId missing');
      }
      if (!payload.mpin) {
        throw new Error('MPIN verification required before payout');
      }
      if (!payload.idempotencyKey) {
        throw new Error('idempotencyKey required');
      }
      const mode = normalizeTransferMode(payload.transferMode);
      const child = resolveDmtTransferChild(mode);
      const geo = await getGeoPoint();
      const body = withDmt2(child, {
        beneficiaryId: payload.beneficiaryId,
        amount: String(payload.amount),
        transferMode: mode,
        mpin: payload.mpin,
        latitude: geo.latitude,
        longitude: geo.longitude,
        remitterMobile: payload.remitterMobile,
        idempotencyKey: payload.idempotencyKey,
        ...(payload.payerName ? { payerName: payload.payerName } : {}),
        ...(payload.remarks ? { remarks: payload.remarks.slice(0, 10) } : {}),
      });

      const raw =
        mode === 'RTGS'
          ? await dmt2Api.payoutRtgs(body)
          : mode === 'NEFT'
            ? await dmt2Api.payoutNeft(body)
            : await dmt2Api.payoutImps(body);

      return {
        raw,
        reference: pickTxnReference(raw),
        status: pickTxnStatus(raw),
      };
    });
  },

  getTransactionStatus(reference: string) {
    return wrap(async () => {
      const raw = await dmt2Api.getTransactionStatus(reference);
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
      mapDmt2TransactionsPage(
        await dmt2Api.listTransactions(params),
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
      mapDmt2TransactionsPage(
        await dmt2Api.getLedger(params),
        params?.page ?? 1,
        params?.limit ?? 20,
      ),
    );
  },

  getReceipt(reference: string) {
    return wrap(() => dmt2Api.getReceipt(reference));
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
    const transferAmount =
      typeof walletRaw?.transferAmount === 'number'
        ? walletRaw.transferAmount
        : params.amount;
    const totalDeducted =
      typeof walletRaw?.totalDeducted === 'number'
        ? walletRaw.totalDeducted
        : params.charges.finalDebit;
    const message =
      typeof raw.message === 'string' && raw.message.trim()
        ? raw.message.trim()
        : undefined;

    return {
      transactionId: pickTxnReference(raw) || params.reference,
      rrn: String(raw.rrn ?? raw.RRN ?? params.reference ?? ''),
      utr: String(raw.utr ?? raw.UTR ?? params.reference ?? ''),
      amount: transferAmount,
      charges: params.charges.charges,
      gst: params.charges.gst,
      finalDebit: totalDeducted,
      mode: params.mode,
      remarks: params.remarks,
      status: params.status,
      date: new Date().toISOString(),
      beneficiary: params.beneficiary,
      remitter: params.remitter,
      reference: params.reference,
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
