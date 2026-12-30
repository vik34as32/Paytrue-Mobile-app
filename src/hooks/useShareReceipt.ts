import { useCallback, useRef, useState } from 'react';
import type { ShareableReceiptHandle } from '@/components/ReceiptCard';
import { showToast } from '@/components/common/AppToast';

export const useShareReceipt = () => {
  const receiptRef = useRef<ShareableReceiptHandle>(null);
  const [sharing, setSharing] = useState(false);

  const share = useCallback(async () => {
    if (!receiptRef.current) {
      showToast('Receipt is not ready', 'error');
      return;
    }
    setSharing(true);
    try {
      await receiptRef.current.share();
    } finally {
      setSharing(false);
    }
  }, []);

  const capture = useCallback(async () => {
    if (!receiptRef.current) {
      throw new Error('Receipt is not ready');
    }
    return receiptRef.current.capture();
  }, []);

  return {
    receiptRef,
    sharing,
    share,
    capture,
  };
};
