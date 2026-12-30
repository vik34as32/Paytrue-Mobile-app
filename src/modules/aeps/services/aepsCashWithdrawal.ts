import { aepsApi, type JsonMap } from '@/modules/aeps/api/aeps.api';
import type { AepsTxnResult } from '@/modules/aeps/types';
import { mapMantraResponseToBiometricData } from '@/modules/aeps/utils/mapMantraResponseToBiometricData';
import {
  AepsApiError,
  pickExternalRef,
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
  toAepsApiError,
} from '@/modules/aeps/utils/aepsHelpers';
import { enrichTxnResultFromRaw } from '@/modules/aeps/utils/aepsSettlement';
import { mapMiniStatementRows } from '@/modules/aeps/utils/mappers';
import { getGeoPoint, makeAepsLoginRef } from '@/modules/dmt/utils/location';
import { resolveAepsChild, ServiceManager } from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

export interface CashWithdrawalInput {
  bankIIN: string;
  mobile: string;
  aadhaar: string;
  pidDataXml: string;
  amount: string | number;
  captureType?: string;
  retailerMobile?: string;
}

export interface CashWithdrawalPayload {
  latitude: string;
  longitude: string;
  externalRef: string;
  aadhaar: string;
  aadhaarNumber: string;
  amount: string;
  bankIIN: string;
  bankiin: string;
  biometricData: Record<string, unknown>;
  captureType: string;
  mobile: string;
  mobileNumber: string;
  serviceId: string;
}

const redactPayload = (payload: CashWithdrawalPayload) => {
  const aadhaar = payload.aadhaar || '';
  const masked =
    aadhaar.length >= 4 ? `XXXX-XXXX-${aadhaar.slice(-4)}` : '[redacted]';
  return {
    ...payload,
    aadhaar: masked,
    aadhaarNumber: masked,
    biometricData: {
      ...payload.biometricData,
      pidData: payload.biometricData?.pidData ? '[pidData]' : '',
      sessionKey: payload.biometricData?.sessionKey ? '[sessionKey]' : '',
      hmac: payload.biometricData?.hmac ? '[hmac]' : '',
    },
  };
};

const toAmountString = (value: string | number): string => {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n) || n < 100) {
    throw new AepsApiError('Amount must be ₹100 or more', { status: 422 });
  }
  if (n % 50 !== 0) {
    throw new AepsApiError('Amount must be in multiples of ₹50', { status: 422 });
  }
  return String(n);
};

/** Live web CW body — same keys for every retailer; serviceId comes from catalog. */
export const toWebCashWithdrawalPayload = (params: {
  latitude: string;
  longitude: string;
  externalRef: string;
  aadhaar: string;
  amount: string;
  bankIIN: string;
  biometricData: Record<string, unknown>;
  mobile: string;
  serviceId: string;
}): CashWithdrawalPayload => ({
  latitude: params.latitude,
  longitude: params.longitude,
  externalRef: params.externalRef,
  aadhaar: params.aadhaar,
  aadhaarNumber: params.aadhaar,
  amount: params.amount,
  bankIIN: params.bankIIN,
  bankiin: params.bankIIN,
  biometricData: params.biometricData,
  captureType: 'FINGER',
  mobile: params.mobile,
  mobileNumber: params.mobile,
  serviceId: params.serviceId,
});

const toResult = (
  raw: JsonMap,
  fallbackExternalRef: string,
  amount: number,
): AepsTxnResult => {
  const status = pickTxnStatus(raw);
  const externalRef = pickExternalRef(raw, fallbackExternalRef);
  const rrnRaw = pickTxnField(raw, ['bankRRN', 'bankRrn', 'rrn', 'RRN']);
  const rrn = rrnRaw && !/^(0+|00)$/.test(rrnRaw) ? rrnRaw : '';
  const parsedAmount = pickTxnNumber(
    raw,
    ['amount', 'txnAmount', 'transactionAmount', 'withdrawalAmount'],
    NaN,
  );
  const base: AepsTxnResult = {
    service: 'cash_withdrawal',
    status,
    externalRef,
    amount: amount || (Number.isFinite(parsedAmount) ? parsedAmount : 0),
    balance: pickTxnNumber(
      raw,
      [
        'bankAccountBalance',
        'accountBalance',
        'availableBalance',
        'available_balance',
        'bankBalance',
      ],
      NaN,
    ),
    rrn,
    transactionId: pickTxnField(
      raw,
      ['txnId', 'ipayId', 'orderid', 'orderId', 'transactionId'],
      externalRef,
    ),
    message: pickTxnField(raw, [
      'message',
      'statusDesc',
      'statusMessage',
      'remark',
    ]),
    miniStatement: mapMiniStatementRows(raw),
    customerName: pickTxnField(raw, [
      'customerName',
      'accountHolderName',
      'accountHolder',
      'custName',
    ]),
    accountNumber: pickTxnField(raw, [
      'accountNumber',
      'account_number',
      'maskedAccountNumber',
      'maskedAccount',
      'accountNo',
    ]),
    bankName: pickTxnField(raw, ['bankName', 'bank', 'bank_name']),
    raw,
  };
  return enrichTxnResultFromRaw(base, raw);
};

export const buildCashWithdrawalPayload = async (
  input: CashWithdrawalInput,
): Promise<CashWithdrawalPayload> => {
  const aadhaar = input.aadhaar.replace(/\D/g, '');
  if (aadhaar.length !== 12) {
    throw new AepsApiError('Enter a valid 12-digit Aadhaar number', {
      status: 422,
    });
  }
  if (!input.bankIIN?.trim()) {
    throw new AepsApiError('Bank IIN missing. Please reselect bank.', {
      status: 422,
    });
  }
  if (!input.pidDataXml?.trim()) {
    throw new AepsApiError('Biometric data missing. Capture fingerprint again.', {
      status: 422,
    });
  }

  const amount = toAmountString(input.amount);
  const geo = await getGeoPoint({ forceLive: true });
  const biometricData = mapMantraResponseToBiometricData(input.pidDataXml);
  if (!biometricData.pidData) {
    throw new AepsApiError('Incomplete fingerprint data. Capture again.', {
      status: 422,
    });
  }
  const externalRef = makeAepsLoginRef();
  const mobile = (input.mobile || input.retailerMobile || '').replace(/\D/g, '');
  if (!/^\d{10}$/.test(mobile)) {
    throw new AepsApiError('Enter a valid 10-digit mobile number', {
      status: 422,
    });
  }
  const bankIIN = input.bankIIN.trim();

  const base = {
    latitude: String(geo.latitude ?? ''),
    longitude: String(geo.longitude ?? ''),
    externalRef,
    aadhaar,
    aadhaarNumber: aadhaar,
    amount,
    bankIIN,
    bankiin: bankIIN,
    biometricData,
    captureType: input.captureType || 'FINGER',
    mobile,
    mobileNumber: mobile,
  };

  let withService: JsonMap = base;
  try {
    withService = ServiceManager.withServiceId(
      ServiceLookup.AEPS.parent,
      resolveAepsChild('cash_withdrawal'),
      base,
    );
  } catch {
    // serviceId is required; caller must have catalog loaded
  }

  const serviceId = String(withService.serviceId ?? '').trim();
  if (!serviceId) {
    throw new AepsApiError(
      'AEPS Cash Withdrawal service is not assigned. Refresh services and try again.',
      { status: 422 },
    );
  }

  return toWebCashWithdrawalPayload({
    latitude: String(withService.latitude ?? base.latitude),
    longitude: String(withService.longitude ?? base.longitude),
    externalRef: String(withService.externalRef ?? externalRef),
    aadhaar,
    amount,
    bankIIN,
    biometricData,
    mobile,
    serviceId,
  });
};

export const aepsCashWithdrawalService = {
  async withdraw(input: CashWithdrawalInput): Promise<AepsTxnResult> {
    const started = Date.now();
    let payload: CashWithdrawalPayload | null = null;
    try {
      payload = await buildCashWithdrawalPayload(input);
      if (__DEV__) {
        console.log(
          '[AEPS CashWithdrawal] REQUEST',
          JSON.stringify(redactPayload(payload)),
        );
      }
      const raw = await aepsApi.cashWithdrawal(payload);
      const result = toResult(raw, payload.externalRef, Number(payload.amount));
      if (__DEV__) {
        console.log('[AEPS CashWithdrawal] RESPONSE', {
          responseTimeMs: Date.now() - started,
          status: result.status,
          externalRef: result.externalRef,
          amount: result.amount,
          message: result.message,
        });
      }
      return result;
    } catch (error) {
      throw toAepsApiError(error);
    }
  },
};
