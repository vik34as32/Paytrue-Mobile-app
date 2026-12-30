import React, {
  createContext,
  memo,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { VerifyMpinBottomSheet } from '@/modules/mpin/components/VerifyMpinBottomSheet';

interface MpinVerifyContextValue {
  /**
   * Opens the verify sheet.
   * Resolves with the verified MPIN on success, or `null` when dismissed.
   */
  requestMpinVerification: (options?: {
    title?: string;
    subtitle?: string;
  }) => Promise<string | null>;
}

const MpinVerifyContext = createContext<MpinVerifyContextValue | null>(null);

interface ProviderProps {
  children: ReactNode;
}

const MpinVerifyProviderComponent = ({ children }: ProviderProps) => {
  const [visible, setVisible] = useState(false);
  const [title, setTitle] = useState('Verify MPIN');
  const [subtitle, setSubtitle] = useState(
    'Enter your MPIN to authorize this transfer',
  );
  const resolverRef = useRef<((mpin: string | null) => void) | null>(null);

  const closeWith = useCallback((mpin: string | null) => {
    setVisible(false);
    const resolve = resolverRef.current;
    resolverRef.current = null;
    resolve?.(mpin);
  }, []);

  const requestMpinVerification = useCallback(
    (options?: { title?: string; subtitle?: string }) => {
      setTitle(options?.title ?? 'Verify MPIN');
      setSubtitle(
        options?.subtitle ?? 'Enter your MPIN to authorize this transfer',
      );

      return new Promise<string | null>(resolve => {
        resolverRef.current = resolve;
        setVisible(true);
      });
    },
    [],
  );

  const value = useMemo(
    () => ({ requestMpinVerification }),
    [requestMpinVerification],
  );

  return (
    <MpinVerifyContext.Provider value={value}>
      {children}
      <VerifyMpinBottomSheet
        visible={visible}
        title={title}
        subtitle={subtitle}
        onClose={() => closeWith(null)}
        onVerified={mpin => closeWith(mpin)}
      />
    </MpinVerifyContext.Provider>
  );
};

export const MpinVerifyProvider = memo(MpinVerifyProviderComponent);

export const useMpinVerifyGate = (): MpinVerifyContextValue => {
  const ctx = useContext(MpinVerifyContext);
  if (!ctx) {
    throw new Error('useMpinVerifyGate must be used within MpinVerifyProvider');
  }
  return ctx;
};

/** Safe optional access when provider may be absent in tests. */
export const useOptionalMpinVerifyGate = (): MpinVerifyContextValue | null =>
  useContext(MpinVerifyContext);
