import { dmtApi, kycApi, type JsonMap } from '@/modules/dmt/api/dmt.api';
import { toApiError } from '@/modules/dmt/api/client';
import type {
  Beneficiary,
  Remitter,
  TransferChargeBreakdown,
  TransferMode,
  TransferReceipt,
} from '@/modules/dmt/types';
import { extractKycStatus, requiresBiometric } from '@/modules/dmt/utils/kycStatus';
import { getGeoPoint, makeExternalRef } from '@/modules/dmt/utils/location';
import {
  mapBanks,
  mapBeneficiaries,
  mapDmtTransactionsPage,
  mapRemitter,
  normalizeTransferMode,
  pickNextAction,
  pickReferenceKey,
  pickTxnReference,
  pickTxnStatus,
} from '@/modules/dmt/utils/mappers';
import { extractPidOptionsXml, toDmtEkycBiometricData } from '@/modules/dmt/utils/pidData';
import {
  resolveRemitterFlowRoute,
  type RemitterFlowRoute,
} from '@/modules/dmt/utils/remitterFlow';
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

/** Inject DMT child serviceId (e.g. Money Transfer (IMPS) → child.id). */
const withDmt = (childHint: string, payload: JsonMap): JsonMap =>
  ServiceManager.withServiceId(ServiceLookup.DMT.parent, childHint, payload);

/** Bank Account Verification uses parent serviceId. */
const withBav = (payload: JsonMap): JsonMap => {
  try {
    return ServiceManager.withServiceId(
      ServiceLookup.BAV.parent,
      undefined,
      payload,
    );
  } catch {
    return ServiceManager.withServiceId(
      ServiceLookup.DMT.parent,
      ServiceLookup.DMT.bankVerification,
      payload,
    );
  }
};

export interface RemitterCheckResult {
  remitter: Remitter | null;
  nextAction: string;
  referenceKey: string;
  route: RemitterFlowRoute;
  raw: JsonMap;
  /** @deprecated use `route` — kept for screen compatibility */
  exists: boolean;
  /** @deprecated use `route` */
  needsRegistration: boolean;
}

export interface KycGateResult {
  status: string;
  requiresBio: boolean;
  raw: unknown;
}

export const dmtService = {
  /**
   * POST /remitter/check — backend is source of truth for next step.
   */
  checkRemitter(mobile: string): Promise<RemitterCheckResult> {
    return wrap(async () => {
      const raw = await dmtApi.checkRemitter(mobile);
      const remitter = mapRemitter(raw, mobile);
      const nextAction = pickNextAction(raw);
      const referenceKey =
        pickReferenceKey(raw, remitter) || remitter.referenceKey || '';
      const route = resolveRemitterFlowRoute(raw, nextAction);

      return {
        remitter: remitter.mobile
          ? { ...remitter, referenceKey: referenceKey || remitter.referenceKey }
          : null,
        nextAction,
        referenceKey,
        route,
        raw,
        exists: route === 'BENEFICIARIES' || route === 'BIOMETRIC',
        needsRegistration: route === 'REGISTER',
      };
    });
  },

  /** Alias — prefer checkRemitter */
  searchRemitter(mobile: string): Promise<RemitterCheckResult> {
    return this.checkRemitter(mobile);
  },

  getKycGate(): Promise<KycGateResult> {
    return wrap(async () => {
      const raw = await kycApi.getKyc();
      const status = extractKycStatus(raw);
      return {
        status,
        requiresBio: requiresBiometric(status),
        raw,
      };
    });
  },

  refreshRemitter(mobile: string): Promise<Remitter> {
    return wrap(async () =>
      mapRemitter(await dmtApi.getRemitterProfile(mobile), mobile),
    );
  },

  /**
   * GET /remitter/:mobile/pid-options
   * Returns PidOptions XML exactly as backend sent — never modify WADH/XML.
   */
  getPidOptionsXml(mobile: string): Promise<string> {
    return wrap(async () => {
      const raw = await dmtApi.getPidOptions(mobile);
      const xml = extractPidOptionsXml(raw);
      if (!xml || !xml.includes('PidOptions')) {
        throw new Error('PidOptions not received from server');
      }
      return xml;
    });
  },

  /**
   * POST /remitter/ekyc
   * referenceKey must come from backend. biometricData: Skey only (from sessionKey).
   */
  async submitEkyc(params: {
    mobile: string;
    referenceKey: string;
    pidDataXml: string;
  }): Promise<JsonMap> {
    return wrap(async () => {
      if (!params.referenceKey) {
        throw new Error('referenceKey missing from backend');
      }
      const geo = await getGeoPoint();
      const biometricData = toDmtEkycBiometricData(params.pidDataXml);
      return dmtApi.submitEkyc(
        withDmt(ServiceLookup.DMT.imps, {
          mobileNumber: params.mobile,
          referenceKey: params.referenceKey,
          latitude: geo.latitude,
          longitude: geo.longitude,
          externalRef: makeExternalRef('EKYC'),
          consentTaken: 'Y',
          captureType: 'FINGER',
          biometricData,
        }),
      );
    });
  },

  /** @deprecated use submitEkyc */
  submitBioAuth(params: {
    mobile: string;
    referenceKey: string;
    pidDataXml: string;
  }): Promise<JsonMap> {
    return this.submitEkyc(params);
  },

  registerRemitter(payload: {
    mobile: string;
    aadhaar: string;
    referenceKey?: string;
    firstName?: string;
    lastName?: string;
  }) {
    return wrap(() =>
      dmtApi.registerRemitter(
        withDmt(ServiceLookup.DMT.imps, {
          mobile: payload.mobile,
          aadhaar: payload.aadhaar,
          aadhaarNumber: payload.aadhaar,
          referenceKey: payload.referenceKey,
          firstName: payload.firstName,
          lastName: payload.lastName,
        }),
      ),
    );
  },

  sendRemitterOtp(mobile: string, aadhaar?: string, referenceKey?: string) {
    return wrap(() =>
      dmtApi.sendRemitterOtp(
        withDmt(ServiceLookup.DMT.imps, {
          mobile,
          aadhaar,
          referenceKey,
        }),
      ),
    );
  },

  verifyRemitterOtp(mobile: string, otp: string) {
    return wrap(async () => {
      const raw = await dmtApi.verifyRemitterOtp(
        withDmt(ServiceLookup.DMT.imps, { mobile, otp }),
      );
      const remitter = mapRemitter(raw, mobile);
      const nextAction = pickNextAction(raw);
      const referenceKey =
        pickReferenceKey(raw, remitter) || remitter.referenceKey || '';
      const route = resolveRemitterFlowRoute(raw, nextAction);
      const message =
        (typeof (raw as JsonMap).message === 'string' &&
          (raw as JsonMap).message) ||
        '';
      return {
        remitter: {
          ...remitter,
          mobile: remitter.mobile || mobile,
          referenceKey: referenceKey || remitter.referenceKey,
        },
        nextAction,
        referenceKey,
        route,
        message,
        raw,
      };
    });
  },

  listBeneficiaries(senderMobile: string): Promise<Beneficiary[]> {
    return wrap(async () =>
      mapBeneficiaries(await dmtApi.listBeneficiaries(senderMobile)),
    );
  },

  addBeneficiary(payload: {
    senderMobile: string;
    name: string;
    accountNumber: string;
    ifscCode: string;
    bankId?: string;
    mobile?: string;
  }) {
    return wrap(() =>
      dmtApi.addBeneficiary(withDmt(ServiceLookup.DMT.imps, { ...payload })),
    );
  },

  verifyBeneficiary(payload: {
    beneficiaryId: string;
    otp?: string;
    referenceKey?: string;
    senderMobile?: string;
  }) {
    return wrap(async () => {
      const body: Record<string, unknown> = {
        beneficiaryId: payload.beneficiaryId,
      };
      if (payload.otp) {
        body.otp = payload.otp;
      }
      if (payload.referenceKey) {
        body.referenceKey = payload.referenceKey;
      }
      if (payload.senderMobile) {
        body.senderMobile = payload.senderMobile;
        body.mobile = payload.senderMobile;
      }
      const raw = await dmtApi.verifyBeneficiary(
        withDmt(ServiceLookup.DMT.imps, body),
      );
      return {
        raw,
        beneficiaries: mapBeneficiaries(raw),
        referenceKey: pickReferenceKey(raw),
      };
    });
  },

  deleteBeneficiary(payload: {
    beneficiaryId: string;
    senderMobile: string;
  }) {
    return wrap(() =>
      dmtApi.deleteBeneficiary(
        withDmt(ServiceLookup.DMT.imps, {
          beneficiaryId: payload.beneficiaryId,
          senderMobile: payload.senderMobile,
          mobile: payload.senderMobile,
        }),
      ),
    );
  },

  verifyBankAccount(payload: {
    accountNumber: string;
    ifsc: string;
    name?: string;
  }) {
    return wrap(async () => {
      const geo = await getGeoPoint();
      return dmtApi.verifyBankAccount(
        withBav({
          accountNumber: payload.accountNumber,
          bankIfsc: payload.ifsc,
          ifscCode: payload.ifsc,
          name: payload.name,
          consent: 'Y',
          pennyDrop: 'YES',
          latitude: geo.latitude,
          longitude: geo.longitude,
          externalRef: makeExternalRef('BAV'),
        }),
      );
    });
  },

  listBanks() {
    return wrap(async () => {
      const raw = await dmtApi.listBanks();
      return mapBanks(raw);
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

  generateTransferOtp(
    senderMobile: string,
    amount: number,
    referenceKey?: string,
    transferMode?: TransferMode,
  ) {
    return wrap(async () => {
      const child = resolveDmtTransferChild(transferMode || 'IMPS');
      const raw = await dmtApi.generateTransferOtp(
        withDmt(child, {
          senderMobile,
          amount,
          referenceKey,
          transferMode: transferMode
            ? normalizeTransferMode(transferMode)
            : undefined,
        }),
      );
      return {
        raw,
        referenceKey: pickReferenceKey(raw) || referenceKey || '',
      };
    });
  },

  verifyTransferOtp(payload: {
    senderMobile: string;
    otp: string;
    referenceKey: string;
    amount?: number;
    transferMode?: TransferMode;
  }) {
    return wrap(() => {
      const child = resolveDmtTransferChild(payload.transferMode || 'IMPS');
      return dmtApi.verifyTransferOtp(withDmt(child, { ...payload }));
    });
  },

  /**
   * POST /transfer/imps or /transfer/neft
   * Payload mirrors website / OpenAPI: senderMobile, beneficiaryId, amount,
   * transferMode, mpin, otp?, referenceKey?, latitude, longitude, remarks?
   */
  transfer(payload: {
    senderMobile: string;
    beneficiaryId: string;
    amount: number;
    transferMode: TransferMode;
    remarks?: string;
    referenceKey?: string;
    /** Verified transaction OTP — same field website sends on transfer. */
    otp?: string;
    /** Required after Verify MPIN success for IMPS / NEFT. */
    mpin: string;
  }) {
    return wrap(async () => {
      if (!payload.beneficiaryId) {
        throw new Error('beneficiaryId missing from backend');
      }
      if (!payload.mpin) {
        throw new Error('MPIN verification required before transfer');
      }
      const mode = normalizeTransferMode(payload.transferMode);
      const child = resolveDmtTransferChild(mode);
      const geo = await getGeoPoint();
      const body = withDmt(child, {
        senderMobile: payload.senderMobile,
        beneficiaryId: payload.beneficiaryId,
        amount: payload.amount,
        transferMode: mode,
        mpin: payload.mpin,
        latitude: geo.latitude,
        longitude: geo.longitude,
        ...(payload.remarks ? { remarks: payload.remarks } : {}),
        ...(payload.otp ? { otp: payload.otp } : {}),
        ...(payload.referenceKey
          ? { referenceKey: payload.referenceKey }
          : {}),
      });

      console.log('[DMT] Calling Final Transaction API', {
        mode,
        endpoint: mode === 'NEFT' ? '/transfer/neft' : '/transfer/imps',
        hasMpin: Boolean(payload.mpin),
        hasOtp: Boolean(payload.otp),
        hasReferenceKey: Boolean(payload.referenceKey),
        beneficiaryId: payload.beneficiaryId,
        amount: payload.amount,
        hasGeo: Boolean(geo.latitude && geo.longitude),
      });

      const raw =
        mode === 'NEFT'
          ? await dmtApi.transferNeft(body)
          : await dmtApi.transferImps(body);

      const status = pickTxnStatus(raw);
      const reference = pickTxnReference(raw);
      console.log('[DMT] Transaction Response', { status, reference });

      return {
        raw,
        reference,
        status,
      };
    });
  },

  getTransactionStatus(idOrReference: string) {
    return wrap(async () => {
      const raw = await dmtApi.getTransactionStatus(idOrReference);
      return {
        raw,
        reference: pickTxnReference(raw) || idOrReference,
        status: pickTxnStatus(raw),
      };
    });
  },

  listTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) {
    return wrap(async () => {
      const page = params?.page ?? 1;
      const limit = params?.limit ?? 20;
      const raw = await dmtApi.listTransactions({ ...params, page, limit });
      return mapDmtTransactionsPage(raw, page, limit);
    });
  },

  getDmtTransactions(page = 1, limit = 100, status?: string) {
    return this.listTransactions({ page, limit, status });
  },

  getReceipt(reference: string) {
    return wrap(() => dmtApi.getReceipt(reference));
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
