import { useEffect, useRef, useState } from 'react';
import {
  isCompleteIfscFormat,
  lookupIfsc,
  normalizeIfsc,
  type IfscLookupResult,
} from '@/services/ifsc.api';

const DEBOUNCE_MS = 450;

export interface UseIfscLookupResult {
  details: IfscLookupResult | null;
  loading: boolean;
  error: string | null;
  clear: () => void;
}

/**
 * Debounced Razorpay IFSC lookup.
 * Triggers only when normalized IFSC length is exactly 11.
 */
export const useIfscLookup = (ifscInput: string): UseIfscLookupResult => {
  const [details, setDetails] = useState<IfscLookupResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const lastFetchedRef = useRef('');

  const clear = () => {
    setDetails(null);
    setError(null);
    setLoading(false);
    lastFetchedRef.current = '';
  };

  useEffect(() => {
    const ifsc = normalizeIfsc(ifscInput);

    if (ifsc.length < 11) {
      setDetails(null);
      setError(null);
      setLoading(false);
      lastFetchedRef.current = '';
      return undefined;
    }

    if (!isCompleteIfscFormat(ifsc)) {
      setDetails(null);
      setError('Invalid IFSC Code');
      setLoading(false);
      return undefined;
    }

    if (lastFetchedRef.current === ifsc && details?.ifsc === ifsc) {
      return undefined;
    }

    const requestId = ++requestIdRef.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await lookupIfsc(ifsc);
        if (requestId !== requestIdRef.current) {
          return;
        }
        lastFetchedRef.current = ifsc;
        setDetails(result);
        setError(null);
      } catch (err) {
        if (requestId !== requestIdRef.current) {
          return;
        }
        lastFetchedRef.current = '';
        setDetails(null);
        setError(
          err instanceof Error ? err.message : 'Invalid IFSC Code',
        );
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
    // details intentionally omitted to avoid re-fetch loops
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ifscInput]);

  return { details, loading, error, clear };
};
