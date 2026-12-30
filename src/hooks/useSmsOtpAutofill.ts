import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

type SmsOtpOptions = {
  length: number;
  enabled: boolean;
  onOtp: (otp: string) => void;
};

type WebNavigator = {
  credentials?: {
    get: (options: Record<string, unknown>) => Promise<{ code?: string } | null>;
  };
};

const extractDigits = (value: string, length: number) =>
  value.replace(/\D/g, '').slice(0, length);

/**
 * OTP auto-fill:
 * - iOS / Android: native SMS autocomplete via textContentType / autoComplete on inputs
 * - Web: Web OTP API when the browser supports it
 * Manual entry always remains the fallback.
 */
export const useSmsOtpAutofill = ({
  length,
  enabled,
  onOtp,
}: SmsOtpOptions) => {
  const onOtpRef = useRef(onOtp);
  onOtpRef.current = onOtp;

  useEffect(() => {
    if (!enabled || length < 4) {
      return;
    }

    if (Platform.OS !== 'web') {
      return;
    }

    const webNavigator = (globalThis as { navigator?: WebNavigator }).navigator;

    const credentials = webNavigator?.credentials;
    if (typeof credentials?.get !== 'function') {
      return;
    }

    const abort = new AbortController();
    let cancelled = false;

    void credentials
      .get({
        otp: { transport: ['sms'] },
        signal: abort.signal,
      })
      .then(credential => {
        if (cancelled) {
          return;
        }
        const code = extractDigits(String(credential?.code || ''), length);
        if (code.length === length) {
          onOtpRef.current(code);
        }
      })
      .catch(() => {
        // Unsupported, aborted, or user dismissed — manual OTP still works.
      });

    return () => {
      cancelled = true;
      abort.abort();
    };
  }, [enabled, length]);
};

export const useOtpAutoSubmit = (
  otp: string,
  length: number,
  submit: () => void,
  enabled: boolean,
) => {
  const submittedRef = useRef('');

  useEffect(() => {
    if (otp.length !== length) {
      submittedRef.current = '';
      return;
    }
    if (!enabled) {
      return;
    }
    if (submittedRef.current === otp) {
      return;
    }
    submittedRef.current = otp;
    submit();
  }, [enabled, length, otp, submit]);
};

export const digitsOnly = (value: string, maxLength: number) =>
  extractDigits(value, maxLength);
