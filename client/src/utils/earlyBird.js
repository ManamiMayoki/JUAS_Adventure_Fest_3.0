/**
 * Early Bird Window (Strict 7 Days / 1st Week Window)
 */
export const getEarlyBirdTarget = () => {
  if (import.meta.env.VITE_EARLY_BIRD_END_DATE) {
    return new Date(import.meta.env.VITE_EARLY_BIRD_END_DATE).getTime();
  }

  const storageKey = 'juas_early_bird_deadline_7d_v2';
  if (typeof window !== 'undefined') {
    // Clear legacy countdown keys so refreshed deployments honor the updated 7-day window
    localStorage.removeItem('juas_early_bird_deadline_7d');
    localStorage.removeItem('juas_early_bird_deadline_9d');

    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed) && parsed > Date.now()) {
        return parsed;
      }
    }
    // 7 days + 59 minutes window so DAYS tile starts cleanly at 07
    const target = Date.now() + (7 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
    localStorage.setItem(storageKey, String(target));
    return target;
  }
  return Date.now() + (7 * 24 * 60 * 60 * 1000) + (59 * 60 * 1000);
};

export const checkIsEarlyBird = () => {
  return Date.now() <= getEarlyBirdTarget();
};
