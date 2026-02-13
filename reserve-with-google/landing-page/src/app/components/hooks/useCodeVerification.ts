'use client';

import { useEffect, useState } from 'react';

export function useCodeVerification() {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verifyCooldown, setVerifyCooldown] = useState(0);

  useEffect(() => {
    if (verifyCooldown > 0) {
      const timer = setTimeout(() => setVerifyCooldown(verifyCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [verifyCooldown]);

  const startVerifyCooldown = (seconds: number) => {
    setVerifyCooldown(seconds);
  };

  const setVerified = () => {
    setIsVerified(true);
    setVerifyCooldown(0);
  };

  return {
    isVerifying,
    setIsVerifying,
    isVerified,
    verifyCooldown,
    startVerifyCooldown,
    setVerified,
  };
}

