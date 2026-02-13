'use client';

import { useEffect, useState } from 'react';

export function useCodeSending() {
  const [isSending, setIsSending] = useState(false);
  const [hasSentCode, setHasSentCode] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const startCooldown = (seconds: number) => {
    setHasSentCode(true);
    setCooldown(seconds);
  };

  return {
    isSending,
    setIsSending,
    hasSentCode,
    cooldown,
    startCooldown,
  };
}


