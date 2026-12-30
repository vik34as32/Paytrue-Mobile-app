import { toAepsBiometricData } from '@/modules/dmt/utils/pidData';

/**
 * Map actual Mantra / RD PidData XML into the AEPS backend biometricData object.
 * Does not invent HMAC, sessionKey, or PID values.
 */
export const mapMantraResponseToBiometricData = (
  pidXml: string,
): Record<string, unknown> => {
  const xml = String(pidXml || '').trim();
  if (!xml) {
    throw new Error('Empty PidData XML from RD Service');
  }
  return toAepsBiometricData(xml) as Record<string, unknown>;
};
