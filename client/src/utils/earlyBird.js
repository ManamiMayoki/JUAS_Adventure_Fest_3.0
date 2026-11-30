/**
 * Early Bird Window (9-Day Countdown Window)
 */
export const getEarlyBirdTarget = () => {
  if (import.meta.env.VITE_EARLY_BIRD_END_DATE) {
    return new Date(import.meta.env.VITE_EARLY_BIRD_END_DATE).getTime();
  }

  const storageKey = 'juas_early_bird_deadline_9d';
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed) && parsed > Date.now()) {
        return parsed;
      }
    }
    // 9 days + 1 hour window so DAYS tile displays 09 on active start
    const target = Date.now() + (9 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
    localStorage.setItem(storageKey, String(target));
    return target;
  }
  return Date.now() + (9 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
};

export const checkIsEarlyBird = () => {
  return Date.now() <= getEarlyBirdTarget();
};
