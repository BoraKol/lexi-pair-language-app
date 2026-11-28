import { useEffect, useState } from 'react';

/**
 * Visibility-aware periodic clock tick.
 * Pauses background timers while the browser tab is hidden to conserve memory and battery.
 */
export function useNowTick(intervalMs = 60_000): number {
  const [nowTick, setNowTick] = useState(() => Date.now());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    let timerId: number | null = null;

    const startTimer = () => {
      if (timerId !== null) return;
      timerId = window.setInterval(() => setNowTick(Date.now()), intervalMs);
    };

    const stopTimer = () => {
      if (timerId === null) return;
      window.clearInterval(timerId);
      timerId = null;
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNowTick(Date.now());
        startTimer();
      } else {
        stopTimer();
      }
    };

    if (document.visibilityState === 'visible') {
      startTimer();
    }

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [intervalMs]);

  return nowTick;
}
