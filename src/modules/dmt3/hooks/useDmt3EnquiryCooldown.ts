import { useEffect, useState } from 'react';
import { DMT3_ENQUIRY_COOLDOWN_MS } from '@/modules/dmt3/types';

export const useDmt3EnquiryCooldown = (createdAt?: string | null) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const createdMs = createdAt ? Date.parse(createdAt) : NaN;
  const remainingMs = Number.isFinite(createdMs)
    ? Math.max(0, createdMs + DMT3_ENQUIRY_COOLDOWN_MS - now)
    : 0;

  return {
    remainingMs,
    remainingSec: Math.ceil(remainingMs / 1000),
    isCoolingDown: remainingMs > 0,
  };
};
