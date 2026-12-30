import { useCallback, useEffect, useState } from 'react';

export const useOtpTimer = (initialSeconds = 30) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      return undefined;
    }

    const timer = setInterval(() => {
      setSeconds(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [seconds]);

  const restart = useCallback(() => {
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  return {
    seconds,
    canResend: seconds <= 0,
    restart,
  };
};
