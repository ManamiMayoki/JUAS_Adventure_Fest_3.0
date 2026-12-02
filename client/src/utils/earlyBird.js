/**
 * Early Bird Window (7-Day Countdown starting from 2026-12-02 -> ends 2026-12-09 23:59:59 UTC+6)
 */
const OFFICIAL_EARLY_BIRD_END = new Date('2026-12-09T23:59:59+06:00').getTime();

export const getEarlyBirdTarget = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('juas_early_bird_deadline_7d');
    localStorage.removeItem('juas_early_bird_deadline_9d');
    localStorage.removeItem('juas_early_bird_deadline_7d_v2');
  }

  const envDate = import.meta.env.VITE_EARLY_BIRD_END_DATE
    ? new Date(import.meta.env.VITE_EARLY_BIRD_END_DATE).getTime()
    : NaN;

  // Only honor VITE_EARLY_BIRD_END_DATE if it extends past the 7-day window starting 2026-12-02
  if (!isNaN(envDate) && envDate > OFFICIAL_EARLY_BIRD_END) {
    return envDate;
  }

  return OFFICIAL_EARLY_BIRD_END;
};

export const checkIsEarlyBird = () => {
  return Date.now() <= getEarlyBirdTarget();
};
