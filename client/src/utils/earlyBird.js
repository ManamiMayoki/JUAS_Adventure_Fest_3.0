/**
 * Early Bird Window (Strict 7 Days / 1st Week Window)
 */
export const getEarlyBirdTarget = () => {
  if (import.meta.env.VITE_EARLY_BIRD_END_DATE) {
    return new Date(import.meta.env.VITE_EARLY_BIRD_END_DATE).getTime();
  }

  const storageKey = 'juas_early_bird_deadline_7d';
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed) && parsed > Date.now()) {
        return parsed;
      }
    }
    // 7 days + 1 hour window so DAYS tile displays 07 on active week
    const target = Date.now() + (7 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
    localStorage.setItem(storageKey, String(target));
    return target;
  }
  return Date.now() + (7 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
};

export const checkIsEarlyBird = () => {
  return Date.now() <= getEarlyBirdTarget();
};
