import { useEffect, useState } from 'react';

export const useOtpTimer = (initialTime: number = 29) => {
  const [resendTimer, setResendTimer] = useState(initialTime);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => {
        setResendTimer(resendTimer - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendTimer]);

  const resetTimer = () => {
    setResendTimer(initialTime);
    setCanResend(false);
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    resendTimer,
    canResend,
    resetTimer,
    formatTimer,
  };
};
