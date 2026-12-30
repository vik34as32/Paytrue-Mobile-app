import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { upiAtmService } from '@/modules/aeps/services/upiAtm.service';
import { useUpiAtmStore } from '@/modules/aeps/store/upiAtm.store';
import {
  isUpiAtmTerminal,
  UPI_ATM_POLL_MS,
} from '@/modules/aeps/types/upiAtm.types';

export type UpiAtmPollTerminal = 'SUCCESS' | 'FAILED' | 'EXPIRED';

interface UseUpiAtmPaymentPollOptions {
  enabled: boolean;
  onTerminal: (outcome: UpiAtmPollTerminal) => void;
}

/**
 * Polls UPI ATM status every 5s while QR payment is active.
 * PENDING → stay on QR. SUCCESS / FAILED / EXPIRED → leave QR via onTerminal.
 * On expiry (00:00): final status check → if still pending, mark EXPIRED.
 */
export const useUpiAtmPaymentPoll = ({
  enabled,
  onTerminal,
}: UseUpiAtmPaymentPollOptions) => {
  const referenceId = useUpiAtmStore(state => state.referenceId);
  const txnId = useUpiAtmStore(state => state.txnId);
  const externalRef = useUpiAtmStore(state => state.externalRef);
  const providerReference = useUpiAtmStore(state => state.providerReference);
  const amount = useUpiAtmStore(state => state.amount);
  const mobile = useUpiAtmStore(state => state.mobile);
  const expiresAt = useUpiAtmStore(state => state.expiresAt);
  const outcome = useUpiAtmStore(state => state.outcome);
  const applyStatusResult = useUpiAtmStore(state => state.applyStatusResult);
  const markExpired = useUpiAtmStore(state => state.markExpired);

  const [polling, setPolling] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [appActive, setAppActive] = useState(
    () => AppState.currentState === 'active',
  );
  const [remaining, setRemaining] = useState(() =>
    expiresAt ? Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)) : 0,
  );

  const terminalHandled = useRef(false);
  const timeoutHandled = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const onTerminalRef = useRef(onTerminal);
  onTerminalRef.current = onTerminal;

  const finish = useCallback((next: UpiAtmPollTerminal) => {
    if (terminalHandled.current) {
      return;
    }
    terminalHandled.current = true;
    setPolling(false);
    abortRef.current?.abort();
    onTerminalRef.current(next);
  }, []);

  const checkOnce = useCallback(async () => {
    const statusRef = (referenceId || externalRef || '').trim();
    if (!statusRef) {
      return null;
    }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await upiAtmService.getStatus({
        referenceId: statusRef,
        txnId: txnId || undefined,
        externalRef: externalRef || undefined,
        providerReference: providerReference || undefined,
        amount,
        customerMobile: mobile,
        signal: controller.signal,
      });
      if (controller.signal.aborted) {
        return null;
      }
      applyStatusResult(result);
      setLastError(null);
      // PENDING / non-terminal → keep QR; only leave on SUCCESS / FAILED / EXPIRED
      if (isUpiAtmTerminal(result.status)) {
        const store = useUpiAtmStore.getState();
        if (store.outcome === 'SUCCESS') {
          finish('SUCCESS');
        } else if (store.outcome === 'EXPIRED') {
          finish('EXPIRED');
        } else {
          finish('FAILED');
        }
      }
      return result;
    } catch (error) {
      if (controller.signal.aborted) {
        return null;
      }
      setLastError(
        error instanceof Error ? error.message : 'Status check failed',
      );
      return null;
    }
  }, [
    amount,
    applyStatusResult,
    externalRef,
    finish,
    mobile,
    providerReference,
    referenceId,
    txnId,
  ]);

  useEffect(() => {
    const onChange = (next: AppStateStatus) => {
      setAppActive(next === 'active');
      if (next !== 'active') {
        abortRef.current?.abort();
        setPolling(false);
      }
    };
    const sub = AppState.addEventListener('change', onChange);
    return () => sub.remove();
  }, []);

  // Countdown
  useEffect(() => {
    if (!expiresAt) {
      setRemaining(0);
      return;
    }
    const tick = () => {
      setRemaining(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  // Poll every 5s while foreground + enabled (PENDING keeps QR)
  useEffect(() => {
    if (!enabled || !appActive || outcome || terminalHandled.current) {
      return;
    }
    if (!(referenceId || externalRef)) {
      return;
    }

    let cancelled = false;
    setPolling(true);

    const loop = async () => {
      if (cancelled || terminalHandled.current) {
        return;
      }
      await checkOnce();
    };

    loop();
    const id = setInterval(loop, UPI_ATM_POLL_MS);

    return () => {
      cancelled = true;
      clearInterval(id);
      abortRef.current?.abort();
      setPolling(false);
    };
  }, [
    appActive,
    checkOnce,
    enabled,
    externalRef,
    outcome,
    referenceId,
  ]);

  // Expiry → final status check → EXPIRED receipt (never stay on QR)
  useEffect(() => {
    if (
      !enabled ||
      !expiresAt ||
      remaining > 0 ||
      timeoutHandled.current ||
      outcome ||
      terminalHandled.current
    ) {
      return;
    }
    timeoutHandled.current = true;

    const run = async () => {
      try {
        const result = await checkOnce();
        if (terminalHandled.current) {
          return;
        }
        // Payment already settled (success/fail) — finish() already ran in checkOnce
        if (result && isUpiAtmTerminal(result.status)) {
          const store = useUpiAtmStore.getState();
          if (store.outcome === 'SUCCESS') {
            finish('SUCCESS');
          } else if (store.outcome === 'EXPIRED') {
            finish('EXPIRED');
          } else if (store.outcome === 'FAILED') {
            finish('FAILED');
          }
          return;
        }
      } catch {
        // ignore — still expire locally
      }
      if (terminalHandled.current) {
        return;
      }
      markExpired();
      finish('EXPIRED');
    };

    void run();
  }, [
    checkOnce,
    enabled,
    expiresAt,
    finish,
    markExpired,
    outcome,
    remaining,
  ]);

  // Reset guards when a new QR is generated
  useEffect(() => {
    terminalHandled.current = false;
    timeoutHandled.current = false;
  }, [referenceId, txnId, externalRef, expiresAt]);

  return {
    remaining,
    // Only treat as expired when we had a real countdown that hit zero
    expired: Boolean(expiresAt) && remaining <= 0,
    polling,
    lastError,
    checkOnce,
  };
};
