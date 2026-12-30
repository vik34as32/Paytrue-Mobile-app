import { aepsApi, type JsonMap } from '@/modules/aeps/api/aeps.api';
import type { AepsTxnResult } from '@/modules/aeps/types';
import {
  AepsApiError,
  pickExternalRef,
  pickTxnField,
  pickTxnNumber,
  pickTxnStatus,
  toAepsApiError,
} from '@/modules/aeps/utils/aepsHelpers';
import { getGeoPoint, makeAepsBalanceEnquiryRef } from '@/modules/dmt/utils/location';
import { mapMantraResponseToBiometricData } from '@/modules/aeps/utils/mapMantraResponseToBiometricData';
import { resolveAepsChild, ServiceManager } from '@/services/serviceManager';
import { ServiceLookup } from '@/types/serviceMaster';

export interface BalanceEnquiryInput {
  bankIIN: string;
  mobile: string;
  aadhaar: string;
  pidDataXml: string;
  /** OTP override — normally merchant login referenceKey is used. */
  referenceKey?: string;
  captureType?: string;
  encryptedAadhaar?: string;
  retailerMobile?: string;
}

export interface BalanceEnquiryPayload {
  serviceId: string;
  bankIIN: string;
  bankiin: string;
  latitude: string;
  longitude: string;
  mobile: string;
  mobileNumber: string;
  externalRef: string;
  captureType: string;
  aadhaar: string;
  aadhaarNumber: string;
  biometricData: Record<string, unknown>;
  [key: string]: unknown;
}

const redactPayload = (payload: BalanceEnquiryPayload) => {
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

const toResult = (
  raw: JsonMap,
  fallbackExternalRef: string,
): AepsTxnResult => {
  const status = pickTxnStatus(raw);
  const externalRef = pickExternalRef(raw, fallbackExternalRef);
  const rrnRaw = pickTxnField(raw, ['bankRRN', 'bankRrn', 'rrn', 'RRN']);
  const rrn = rrnRaw && !/^(0+|00)$/.test(rrnRaw) ? rrnRaw : '';
  return {
    service: 'balance_enquiry',
    status,
    externalRef,
    amount: 0,
    balance: pickTxnNumber(
      raw,
      [
        'bankAccountBalance',
        'accountBalance',
        'availableBalance',
        'available_balance',
        'bankBalance',
        'availableBal',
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
      'status',
      'statusDesc',
      'statusMessage',
    ]),
    miniStatement: [],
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
};

/**
 * Build InstantPay-compatible Balance Enquiry payload.
 * serviceId is injected via ServiceManager (catalog child UUID).
 */
export const buildBalanceEnquiryPayload = async (
  input: BalanceEnquiryInput,
): Promise<BalanceEnquiryPayload> => {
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

  const geo = await getGeoPoint({ forceLive: true });
  console.log('[AEPS] Location received', {
    hasLatitude: Boolean(geo.latitude),
    hasLongitude: Boolean(geo.longitude),
  });
  const biometricData = mapMantraResponseToBiometricData(input.pidDataXml);
  if (!biometricData.pidData) {
    throw new AepsApiError('Incomplete fingerprint data. Capture again.', {
      status: 422,
    });
  }
  const externalRef = makeAepsBalanceEnquiryRef();
  const mobile = (input.mobile || input.retailerMobile || '').replace(/\D/g, '');
  if (!/^\d{10}$/.test(mobile)) {
    throw new AepsApiError('Enter a valid 10-digit mobile number', {
      status: 422,
    });
  }
  const bankIIN = input.bankIIN.trim();

  const base: JsonMap = {
    latitude: String(geo.latitude ?? ''),
    longitude: String(geo.longitude ?? ''),
    externalRef,
    aadhaar,
    aadhaarNumber: aadhaar,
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
      resolveAepsChild('balance_enquiry'),
      base,
    );
  } catch {
    // serviceId is required by live BE; retry after catalog load is the caller's concern
  }

  if (!String(withService.serviceId ?? '').trim()) {
    throw new AepsApiError(
      'AEPS Balance Enquiry service is not assigned. Refresh services and try again.',
      { status: 422 },
    );
  }

  return {
    ...withService,
    serviceId: String(withService.serviceId ?? ''),
    bankIIN,
    bankiin: bankIIN,
    latitude: String(withService.latitude ?? base.latitude),
    longitude: String(withService.longitude ?? base.longitude),
    mobile,
    mobileNumber: mobile,
    externalRef: String(withService.externalRef ?? externalRef),
    captureType: 'FINGER',
    aadhaar,
    aadhaarNumber: aadhaar,
    biometricData,
  } as BalanceEnquiryPayload;
};

export const aepsBalanceEnquiryService = {
  async enquire(input: BalanceEnquiryInput): Promise<AepsTxnResult> {
    const started = Date.now();
    let payload: BalanceEnquiryPayload | null = null;
    try {
      payload = await buildBalanceEnquiryPayload(input);

      console.log('[AEPS] Calling /balance-enquiry', {
        serviceId: payload.serviceId ? '[present]' : '',
        bankIIN: payload.bankIIN,
        captureType: payload.captureType,
        hasBiometricData: Boolean(payload.biometricData),
        hasPidData: Boolean(payload.biometricData?.pidData),
        mobileMasked:
          payload.mobile.length >= 4
            ? `XXXXXX${payload.mobile.slice(-4)}`
            : '[redacted]',
      });
      if (__DEV__) {
        console.log(
          '[AEPS BalanceEnquiry] REQUEST',
          JSON.stringify(redactPayload(payload)),
        );
      }

      const raw = await aepsApi.balanceEnquiry(payload);
      const result = toResult(raw, payload.externalRef);

      console.log('[AEPS] Balance enquiry response', {
        status: result.status,
        hasBalance: Number.isFinite(result.balance),
        externalRef: result.externalRef,
        rrn: result.rrn,
      });
      if (Number.isFinite(result.balance)) {
        console.log('[AEPS] Balance extracted');
      }
      if (__DEV__) {
        console.log('[AEPS BalanceEnquiry] RESPONSE', {
          statusCode: 200,
          responseTimeMs: Date.now() - started,
          status: result.status,
          externalRef: result.externalRef,
          rrn: result.rrn,
          hasBalance: Number.isFinite(result.balance),
          message: result.message,
        });
      }

      return result;
    } catch (error) {
      const mapped = toAepsApiError(error);
      if (__DEV__) {
        console.log('[AEPS BalanceEnquiry] ERROR', {
          responseTimeMs: Date.now() - started,
          status: mapped.status,
          message: mapped.message,
          referenceExpired: mapped.referenceExpired,
          externalRef: payload?.externalRef,
        });
      }
      throw mapped;
    }
  },
};
