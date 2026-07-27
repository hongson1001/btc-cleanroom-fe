'use client';
import { useEffect, useState } from 'react';

/** Re-renders the caller every `intervalMs` so time-based UI (clock, online state) stays fresh. */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
