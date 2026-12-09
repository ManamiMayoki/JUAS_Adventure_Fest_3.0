/**
 * Early Bird Window (Disabled — Regular Registration Pricing Active)
 */
const OFFICIAL_EARLY_BIRD_END = new Date('2026-12-09T23:59:59+06:00').getTime();

export const getEarlyBirdTarget = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('juas_early_bird_deadline_7d');
    localStorage.removeItem('juas_early_bird_deadline_9d');
    localStorage.removeItem('juas_early_bird_deadline_7d_v2');
  }
  return OFFICIAL_EARLY_BIRD_END;
};

export const checkIsEarlyBird = () => {
  return false;
};
