import React, { useState, useEffect } from 'react';
import { Clock, Zap } from 'lucide-react';

export const EarlyBirdCountdown = ({ onStatusChange }) => {
  // Configured Early Bird End Date
  const targetDateStr = import.meta.env.VITE_EARLY_BIRD_END_DATE || '2027-01-15T23:59:59+06:00';
  const targetDate = new Date(targetDateStr).getTime();

  const calculateTimeLeft = () => {
    const now = new Date().getTime();
    const difference = targetDate - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      expired: false,
    };
  };

  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      const updated = calculateTimeLeft();
      setTimeLeft(updated);
      if (onStatusChange) {
        onStatusChange(!updated.expired);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatNumber = (num) => String(num).padStart(2, '0');

  return (
    <div className="w-full max-w-xl mx-auto my-6 p-4 sm:p-5 rounded-2xl bg-[#0B0F19]/85 backdrop-blur-xl border border-[#00E5FF]/40 shadow-[0_0_25px_rgba(0,229,255,0.15)] relative overflow-hidden group">
      {/* Top Accent Strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85]" />

      {/* Monospace Cyan Header */}
      <div className="flex items-center justify-between mb-3 text-xs font-mono font-bold tracking-wider">
        <div className="flex items-center gap-2 text-[#00E5FF]">
          <Clock className="w-4 h-4 text-[#FF9E00] animate-pulse" />
          <span>EARLY BIRD REGISTRATION CLOSES IN</span>
        </div>
        <span className="px-2 py-0.5 rounded bg-[#FF9E00]/15 text-[#FF9E00] border border-[#FF9E00]/40 text-[10px] uppercase font-mono">
          {timeLeft.expired ? 'REGULAR TIER ACTIVE' : 'SAVE UP TO ৳200'}
        </span>
      </div>

      {/* Digit Tiles */}
      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 text-center">
        {[
          { label: 'DAYS', value: formatNumber(timeLeft.days) },
          { label: 'HOURS', value: formatNumber(timeLeft.hours) },
          { label: 'MINS', value: formatNumber(timeLeft.minutes) },
          { label: 'SECS', value: formatNumber(timeLeft.seconds) },
        ].map((tile, i) => (
          <div
            key={tile.label}
            className="p-2.5 sm:p-3 rounded-xl bg-[#121829] border border-[#2A3655] shadow-inner flex flex-col items-center justify-center group-hover:border-[#00E5FF]/50 transition-colors"
          >
            <span className="font-mono font-black text-2xl sm:text-3xl text-white tracking-tight drop-shadow-[0_0_10px_rgba(0,229,255,0.4)]">
              {tile.value}
            </span>
            <span className="text-[9px] sm:text-[10px] font-mono font-bold text-slate-400 mt-0.5 tracking-wider">
              {tile.label}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-mono text-slate-400">
        <Zap className="w-3.5 h-3.5 text-[#00E5FF]" />
        <span>1st-Week Early Bird Window Active • Direct MongoDB Secure Enrollment</span>
      </div>
    </div>
  );
};
