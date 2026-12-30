import { aepsApi, type JsonMap } from '@/modules/aeps/api/aeps.api';
import type {
  AepsBank,
  AepsRetailerProfile,
  AepsServiceType,
  AepsTransaction,
  AepsTxnResult,
} from '@/modules/aeps/types';
import {
  AepsApiError,
  isAepsDailyLoginSuccess,
  isTerminalAepsStatus,
  pickAepsLoginSessionKey,
  pickExternalRef,
  pickReferenceKey,
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
  todayTxnDate,
  toAepsApiError,
} from '@/modules/aeps/utils/aepsHelpers';
import {
  enrichTxnResultFromRaw,
  evaluateSettlementOutcome,
  requiresWalletSettlement,
} from '@/modules/aeps/utils/aepsSettlement';
import { persistAepsLoginReferenceKey } from '@/modules/aeps/utils/resolveMerchantReferenceKey';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';
import {
  mapBanks,
  mapLedgerEntries,
  mapMiniStatementRows,
  mapRetailerFromLogin,
} from '@/modules/aeps/utils/mappers';
import {
  mapAepsHealth,
  type AepsHealthStatus,
} from '@/modules/aeps/utils/mapHealth';
import { getGeoPoint, makeAepsLoginRef } from '@/modules/dmt/utils/location';
import type { GeoPoint } from '@/utils/geo';
import { toAepsBiometricData } from '@/modules/dmt/utils/pidData';
import {
  resolveAepsChild,
  ServiceManager,
} from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

const wrap = async <T>(fn: () => Promise<T>): Promise<T> => {
  try {
    return await fn();
  } catch (error) {
    throw toAepsApiError(error);
  }
};

/** Inject AEPS child serviceId, or UPI parent id for UPI ATM. */
const withAepsService = (
  service: AepsServiceType,
  payload: JsonMap,
): JsonMap => {
  if (service === 'upi_atm') {
    return ServiceManager.withServiceId(
      ServiceLookup.UPI.parent,
      undefined,
      payload,
    );
  }
  return ServiceManager.withServiceId(
    ServiceLookup.AEPS.parent,
    resolveAepsChild(service),
    payload,
  );
};

const buildTxnPayload = async (params: {
  service: AepsServiceType;
  bankIIN: string;
  mobile: string;
  aadhaar?: string;
  encryptedAadhaar?: string;
  amount?: number;
  pidDataXml: string;
  referenceKey?: string;
  externalRef?: string;
  captureType?: string;
}): Promise<JsonMap> => {
  const geo = await getGeoPoint({ forceLive: true });
  const biometricData = toAepsBiometricData(params.pidDataXml);
  if (!biometricData.pidData) {
    throw new AepsApiError('Incomplete fingerprint data. Capture again.', {
      status: 422,
    });
  }
  const aadhaar = (params.aadhaar || '').replace(/\D/g, '');
  if (!/^\d{12}$/.test(aadhaar)) {
    throw new AepsApiError('Enter a valid 12-digit Aadhaar number', {
      status: 422,
    });
  }
  const mobile = String(params.mobile || '').replace(/\D/g, '');
  if (!/^\d{10}$/.test(mobile)) {
    throw new AepsApiError('Enter a valid 10-digit mobile number', {
      status: 422,
    });
  }
  const bankIIN = String(params.bankIIN || '').trim();
  if (!bankIIN) {
    throw new AepsApiError('Bank IIN missing. Please reselect bank.', {
      status: 422,
    });
  }

  const body: JsonMap = {
    latitude: String(geo.latitude ?? ''),
    longitude: String(geo.longitude ?? ''),
    externalRef: params.externalRef || makeAepsLoginRef(),
    aadhaar,
    aadhaarNumber: aadhaar,
    bankIIN,
    bankiin: bankIIN,
    biometricData,
    captureType: params.captureType || 'FINGER',
    mobile,
    mobileNumber: mobile,
  };
  if (params.amount != null && Number.isFinite(params.amount) && params.amount > 0) {
    body.amount = String(Math.round(params.amount));
  }
  return withAepsService(params.service, body);
};

const toTxnResult = (
  raw: JsonMap,
  service: AepsServiceType,
  fallbackExternalRef: string,
  amount = 0,
): AepsTxnResult => {
  const status = pickTxnStatus(raw);
  const externalRef = pickExternalRef(raw, fallbackExternalRef);
  const parsedAmount = pickTxnNumber(raw, ['amount', 'txnAmount', 'transactionAmount'], NaN);
  const parsedBalance = pickTxnNumber(
    raw,
    [
      'bankAccountBalance',
      'accountBalance',
      'availableBalance',
      'available_balance',
      'bankBalance',
      'availableBal',
      'balance',
      'walletBalance',
      'bal',
      'balAmount',
    ],
    NaN,
  );

  const base: AepsTxnResult = {
    service,
    status,
    externalRef,
    amount: amount || (Number.isFinite(parsedAmount) ? parsedAmount : 0),
    balance: parsedBalance,
    rrn: (() => {
      const value = pickTxnField(raw, ['bankRRN', 'bankRrn', 'rrn', 'RRN']);
      return value && !/^(0+|00)$/.test(value) ? value : '';
    })(),
    transactionId: pickTxnField(
      raw,
      ['txnId', 'ipayId', 'orderid', 'orderId', 'transactionId', 'bankRef'],
      externalRef,
    ),
    message: pickTxnField(raw, [
      'message',
      'statusDesc',
      'statusMessage',
      'remark',
      'remarks',
    ]),
    miniStatement: mapMiniStatementRows(raw),
    customerName: pickTxnField(raw, [
      'customerName',
      'name',
      'accountHolderName',
      'accountHolder',
      'beneName',
      'beneficiaryName',
      'custName',
    ]),
    accountNumber: pickTxnField(raw, [
      'accountNumber',
      'account_number',
      'maskedAccountNumber',
      'maskedAccount',
      'accountNo',
      'account',
      'accNo',
    ]),
    bankName: pickTxnField(raw, ['bankName', 'bank', 'bank_name']),
    raw,
  };

  return enrichTxnResultFromRaw(base, raw);
};

export const aepsService = {
  OTP_THRESHOLD: 5000,

  async login(pidDataXml: string, aadhaar?: string, geoOverride?: GeoPoint) {
    return wrap(async () => {
      const aadhaarDigits = (aadhaar || '').replace(/\D/g, '');
      if (!/^\d{12}$/.test(aadhaarDigits)) {
        throw new AepsApiError(
          'Merchant Aadhaar is required for AEPS daily login. Complete KYC and try again.',
          { status: 422 },
        );
      }
      const geo = geoOverride ?? (await getGeoPoint({ forceLive: true }));
      const biometricData = toAepsBiometricData(pidDataXml);
      if (!biometricData.pidData || !biometricData.sessionKey) {
        throw new AepsApiError(
          'Incomplete fingerprint data. Capture again and keep finger on the scanner.',
          { status: 422 },
        );
      }

      const payload: JsonMap = {
        latitude: String(geo.latitude ?? ''),
        longitude: String(geo.longitude ?? ''),
        externalRef: makeAepsLoginRef(),
        captureType: 'FINGER',
        aadhaar: aadhaarDigits,
        aadhaarNumber: aadhaarDigits,
        biometricData,
      };

      let body = payload;
      try {
        body = ServiceManager.withServiceId(
          ServiceLookup.AEPS.parent,
          undefined,
          payload,
        );
      } catch {
        // Live /api/v1/aeps/login accepts the body without serviceId.
      }

      const raw = await aepsApi.login(body);
      const sessionKey = pickAepsLoginSessionKey(raw);
      if (!isAepsDailyLoginSuccess(raw) && !sessionKey) {
        throw new AepsApiError(
          pickTxnField(raw, ['message', 'status']) ||
            'AEPS daily login failed. Please try again.',
          { status: 400 },
        );
      }

      const referenceKey = await persistAepsLoginReferenceKey(raw, sessionKey);
      return {
        raw,
        referenceKey,
        retailer: mapRetailerFromLogin(raw, {
          name: 'Retailer',
          retailerId: '—',
          lastLogin: new Date().toLocaleString('en-IN'),
        }),
        geo,
      };
    });
  },

  async getBanks(options?: { force?: boolean }): Promise<AepsBank[]> {
    return wrap(async () => {
      if (!options?.force) {
        const cached = await aepsLocalCache.getBanks();
        if (cached?.length) {
          aepsApi
            .banks()
            .then(raw => {
              const mapped = mapBanks(raw);
              if (mapped.length) {
                aepsLocalCache.setBanks(mapped);
              }
            })
            .catch(() => undefined);
          return cached;
        }
      }
      const mapped = mapBanks(await aepsApi.banks());
      if (mapped.length) {
        await aepsLocalCache.setBanks(mapped);
      }
      return mapped;
    });
  },

  health(): Promise<JsonMap> {
    return wrap(() => aepsApi.health());
  },

  async getHealthStatus(): Promise<AepsHealthStatus> {
    return wrap(async () => mapAepsHealth(await aepsApi.health()));
  },

  listLedger(
    params?: Record<string, string | number | undefined>,
  ): Promise<AepsTransaction[]> {
    return wrap(async () => mapLedgerEntries(await aepsApi.listLedger(params)));
  },

  getLedgerEntry(referenceId: string) {
    return wrap(() => aepsApi.getLedgerEntry(referenceId));
  },

  async requestTransactionOtp(params: {
    bankIIN: string;
    mobile: string;
    amount: number;
    aadhaar?: string;
  }) {
    return wrap(async () => {
      const geo = await getGeoPoint();
      const raw = await aepsApi.transactionOtp(
        withAepsService('cash_withdrawal', {
          bankIIN: params.bankIIN,
          latitude: geo.latitude,
          longitude: geo.longitude,
          mobile: params.mobile,
          amount: params.amount,
          aadhaar: params.aadhaar,
        }),
      );
      return {
        raw,
        referenceKey: pickReferenceKey(raw),
      };
    });
  },

  async executeTransaction(params: {
    service: AepsServiceType;
    bankIIN: string;
    mobile: string;
    aadhaar?: string;
    encryptedAadhaar?: string;
    amount?: number;
    pidDataXml: string;
    referenceKey?: string;
    captureType?: string;
  }): Promise<AepsTxnResult> {
    return wrap(async () => {
      if (
        (params.service === 'cash_withdrawal' || params.service === 'cash_deposit') &&
        !(params.amount != null && Number.isFinite(params.amount) && params.amount > 0)
      ) {
        throw new AepsApiError('Enter a valid amount', { status: 422 });
      }
      if (params.service === 'cash_withdrawal') {
        const { aepsCashWithdrawalService } = await import(
          '@/modules/aeps/services/aepsCashWithdrawal'
        );
        return aepsCashWithdrawalService.withdraw({
          bankIIN: params.bankIIN,
          mobile: params.mobile,
          aadhaar: params.aadhaar || '',
          amount: params.amount as number,
          pidDataXml: params.pidDataXml,
          captureType: params.captureType,
        });
      }
      const externalRef = makeAepsLoginRef();
      const payload = await buildTxnPayload({
        ...params,
        externalRef,
      });

      let raw: JsonMap;
      switch (params.service) {
        case 'cash_deposit':
          raw = await aepsApi.cashDeposit(payload);
          break;
        case 'balance_enquiry':
          raw = await aepsApi.balanceEnquiry(payload);
          break;
        case 'mini_statement':
          raw = await aepsApi.miniStatement(payload);
          break;
        case 'aadhaar_pay':
          raw = await aepsApi.aadhaarPay(payload);
          break;
        default:
          throw new Error('Unsupported AEPS service');
      }

      return toTxnResult(raw, params.service, externalRef, params.amount ?? 0);
    });
  },

  withUpiAtmContext<T extends JsonMap>(payload: T): T & JsonMap {
    return withAepsService('upi_atm', payload) as T & JsonMap;
  },

  async pollTransactionStatus(
    externalRef: string,
    options?: { maxAttempts?: number; intervalMs?: number },
  ): Promise<{ status: string; raw: JsonMap; externalRef: string }> {
    return wrap(async () => {
      const maxAttempts = options?.maxAttempts ?? 24;
      const intervalMs = options?.intervalMs ?? 2500;
      let lastRaw: JsonMap = {};
      let status = 'PENDING';

      for (let i = 0; i < maxAttempts; i += 1) {
        lastRaw = await aepsApi.transactionStatus({
          transactionDate: todayTxnDate(),
          externalRef,
          source: 'ORDER',
        });
        status = pickTxnStatus(lastRaw);
        if (isTerminalAepsStatus(status)) {
          break;
        }
        await new Promise<void>(resolve => {
          setTimeout(() => resolve(), intervalMs);
        });
      }

      return {
        status,
        raw: lastRaw,
        externalRef: pickExternalRef(lastRaw, externalRef),
      };
    });
  },

  /**
   * Poll until provider + wallet (+ ledger) settlement is terminal for CD/CW,
   * or until attempts are exhausted. Invokes onProgress after each status check.
   */
  async pollUntilSettled(
    base: AepsTxnResult,
    options?: {
      maxAttempts?: number;
      intervalMs?: number;
      onProgress?: (result: AepsTxnResult) => void;
    },
  ): Promise<AepsTxnResult> {
    return wrap(async () => {
      if (!base.externalRef) {
        return base;
      }

      const requireWallet = requiresWalletSettlement(base.service);
      const maxAttempts = options?.maxAttempts ?? 24;
      const intervalMs = options?.intervalMs ?? 2500;
      let current = base;

      for (let i = 0; i < maxAttempts; i += 1) {
        const evaluation = evaluateSettlementOutcome(current.raw, {
          requireWalletFields: requireWallet,
        });
        if (evaluation.outcome === 'SUCCESS' || evaluation.outcome === 'FAILED') {
          return enrichTxnResultFromRaw(current, current.raw);
        }

        if (i > 0) {
          await new Promise<void>(resolve => {
            setTimeout(() => resolve(), intervalMs);
          });
        }

        const polled = await aepsApi.transactionStatus({
          transactionDate: todayTxnDate(),
          externalRef: base.externalRef,
          source: 'ORDER',
        });

        current = enrichTxnResultFromRaw(
          {
            ...current,
            status: pickTxnStatus(polled) || current.status,
            externalRef: pickExternalRef(polled, current.externalRef),
            raw: { ...current.raw, ...polled, statusPoll: polled },
          },
          { ...current.raw, ...polled },
        );
        options?.onProgress?.(current);
      }

      return enrichTxnResultFromRaw(current, current.raw);
    });
  },

  mergeRetailer(
    current: AepsRetailerProfile,
    next: AepsRetailerProfile,
  ): AepsRetailerProfile {
    return {
      name: next.name || current.name,
      retailerId: next.retailerId || current.retailerId,
      lastLogin: next.lastLogin || current.lastLogin,
    };
  },
};
