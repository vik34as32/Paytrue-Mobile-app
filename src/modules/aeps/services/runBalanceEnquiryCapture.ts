import { aepsBalanceEnquiryService } from '@/modules/aeps/services/aepsBalanceEnquiry';
import { biometricService } from '@/modules/aeps/services/biometric.service';
import { useAepsStore } from '@/modules/aeps/store/aeps.store';
import { AepsApiError } from '@/modules/aeps/utils/aepsHelpers';
import { aepsLocalCache } from '@/modules/aeps/utils/aepsLocalCache';

/** Survives screen remount while Mantra activity is in the foreground. */
let inFlight = false;

const aepsLog = (message: string, extra?: Record<string, unknown>) => {
  if (extra) {
    console.log(`[AEPS] ${message}`, extra);
    return;
  }
  console.log(`[AEPS] ${message}`);
};

export const isBalanceEnquiryInFlight = (): boolean => inFlight;

export const startBalanceEnquiryCapture = async (
  retailerMobile?: string,
  options?: { skipCapture?: boolean },
): Promise<void> => {
  if (inFlight) {
    return;
  }
  inFlight = true;

  const store = useAepsStore.getState();
  const aadhaar = store.aadhaarNumber.replace(/\D/g, '');
  const mobile = store.customerMobile.replace(/\D/g, '');
  const bankIin = String(store.selectedBankIin || '').trim();
  const bank = store.banks.find(
    item =>
      item.id === store.selectedBankId ||
      item.iin === bankIin ||
      String(item.iin) === bankIin,
  );

  const fail = (message: string) => {
    useAepsStore.getState().setBalanceEnquiryError(message);
    useAepsStore.getState().setBalanceEnquiryPhase('idle');
  };

  try {
    if (!/^\d{12}$/.test(aadhaar)) {
      fail('Enter a valid 12-digit Aadhaar number');
      return;
    }
    if (!/^\d{10}$/.test(mobile)) {
      fail('Enter a valid 10-digit mobile number');
      return;
    }
    if (!bankIin) {
      fail('Please select a bank first');
      return;
    }

    const cachedDevice = await aepsLocalCache.getDevice();
    const device =
      store.selectedDevice || cachedDevice?.deviceType || null;
    const packageName =
      store.rdPackageName || cachedDevice?.packageName || null;
    const existingPid = store.lastPidData || '';
    const skipCapture = Boolean(options?.skipCapture && existingPid);

    if (!skipCapture && !device) {
      fail('No biometric device selected. Complete Merchant Login first.');
      return;
    }

    aepsLog('Balance enquiry started');
    aepsLog('Bank selected', { bankName: bank?.name || null });
    aepsLog('Bank IIN selected', { bankIIN: bankIin });

    store.setBalanceEnquiryError(null);
    store.setLastTxnResult(null);

    let pidXml = existingPid;
    if (!skipCapture) {
      if (!device) {
        fail('No biometric device selected. Complete Merchant Login first.');
        return;
      }
      store.setBalanceEnquiryPhase('connecting');
      aepsLog('Connecting to fingerprint device...');
      store.setBalanceEnquiryPhase('capturing');
      aepsLog('Mantra capture started');

      const capture = await biometricService.capture(device, packageName);
      aepsLog('Mantra capture response received', {
        success: capture.success,
        errCode: capture.errCode || null,
        hasPid: Boolean(capture.pidData),
      });

      if (!capture.success || !capture.pidData) {
        fail(
          capture.errInfo ||
            `Fingerprint capture failed${capture.errCode ? ` (${capture.errCode})` : ''}`,
        );
        return;
      }

      aepsLog('Mantra capture successful');
      pidXml = capture.pidData;
      useAepsStore.getState().setLastPidData(pidXml);
    }

    useAepsStore.getState().setBalanceEnquiryPhase('checking');
    aepsLog('Calling /balance-enquiry');

    const result = await aepsBalanceEnquiryService.enquire({
      bankIIN: bankIin,
      mobile,
      retailerMobile: (retailerMobile || '').replace(/\D/g, ''),
      aadhaar,
      pidDataXml: pidXml,
      captureType: 'FINGER',
    });

    aepsLog('Balance enquiry response', {
      status: result.status,
      hasBalance: Number.isFinite(result.balance),
      externalRef: result.externalRef,
      rrn: result.rrn || null,
      transactionId: result.transactionId || null,
    });
    aepsLog('Balance extracted', {
      hasBalance: Number.isFinite(result.balance),
    });

    const latest = useAepsStore.getState();
    latest.setLastTxnResult({
      ...result,
      bankName: result.bankName || bank?.name || '',
    });
    latest.setExternalRef(result.externalRef);

    const failedStatus =
      String(result.status || '').toUpperCase() === 'FAILED' ||
      String(result.status || '').toUpperCase() === 'FAILURE' ||
      String(result.status || '').toUpperCase() === 'ERROR';

    if (failedStatus && !Number.isFinite(result.balance)) {
      fail(
        result.message ||
          `Balance enquiry ${result.status || 'FAILED'}. Please try again.`,
      );
      return;
    }

    latest.setBalanceEnquiryError(null);
    latest.setBalanceEnquiryPhase('idle');
    aepsLog('Balance received');
  } catch (err) {
    const message =
      err instanceof AepsApiError
        ? err.message
        : err instanceof Error
          ? err.message
          : 'Unable to check balance. Please try again.';
    fail(message);
  } finally {
    inFlight = false;
    const latest = useAepsStore.getState();
    if (latest.balanceEnquiryPhase !== 'idle') {
      latest.setBalanceEnquiryPhase('idle');
    }
  }
};
