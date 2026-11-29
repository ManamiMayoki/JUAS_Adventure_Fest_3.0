import React from 'react';
import { Compass, Footprints, Flame, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const DirectSegmentCards = ({ onSelectSegment }) => {
  const { playClick, playLevelUp } = useAudio();

  const targetDateStr = import.meta.env.VITE_EARLY_BIRD_END_DATE || '2027-01-15T23:59:59+06:00';
  const isEarlyBird = new Date() <= new Date(targetDateStr);

  const segments = [
    {
      id: 'Treasure Hunt',
      title: 'Treasure Hunt',
      badge: 'INDIVIDUAL QUEST',
      icon: Compass,
      accent: '#00E5FF',
      overview: 'Day 1 Preliminary Clue Hunt + Day 2 Final Maze Run at JU Campus. Solve encrypted ciphers and conquer campus ruins.',
      feeInfo: [
        { type: 'Campus (JU)', early: '৳ 350', regular: '৳ 450' },
        { type: 'General', early: '৳ 450', regular: '৳ 550' },
      ],
      tagline: 'Cryptic Ciphers & Maze Run',
    },
    {
      id: 'Half Marathon (21.1K)',
      title: 'Half Marathon (21.1K)',
      badge: 'INDIVIDUAL QUEST // 21.1K',
      icon: Footprints,
      accent: '#FF9E00',
      overview: 'Endurance across perimeter lake corridors and botanical reserves. RFID chip timing, brass medals, and finisher feast.',
      feeInfo: [
        { type: 'Campus (JU)', early: '৳ 1,050', regular: '৳ 1,099' },
        { type: 'General', early: '৳ 1,099', regular: '৳ 1,299' },
      ],
      tagline: '21.1 KM Campus Perimeter Loop',
    },
    {
      id: '10k Run',
      title: '10k Run',
      badge: 'INDIVIDUAL QUEST // 10k RUN',
      icon: Flame,
      accent: '#FF2A85',
      overview: 'A fast-paced 10K running challenge navigating JU’s red-brick pathways, scenic lake banks, and lush woodlands.',
      feeInfo: [
        { type: 'Campus (JU)', early: '৳ 899', regular: '৳ 999' },
        { type: 'General', early: '৳ 999', regular: '৳ 1,199' },
      ],
      tagline: 'Speed & Stamina Lake Trails',
    },
  ];

  return (
    <section id="register-segments" className="py-16 relative bg-[#070A12] border-t border-b border-[#2A3655]/60 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-[#00E5FF]/40 text-xs font-mono text-[#00E5FF] mb-3 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>DIRECT REGISTRATION PORTAL</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            CHOOSE YOUR QUEST // <span className="text-neon-sunset">INDIVIDUAL REGISTRATION</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Select your preferred individual challenge below. Click <strong>Register Now</strong> to open the direct registration modal with instant bKash/Nagad verification and email confirmation.
          </p>
        </div>

        {/* 3 Individual Segment Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {segments.map((segment) => {
            const Icon = segment.icon;
            return (
              <div
                key={segment.id}
                className="hud-panel rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden bg-[#0B0F19] border border-[#2A3655] hover:border-[#00E5FF]/80 hover:shadow-[0_0_35px_rgba(0,229,255,0.2)] hover:-translate-y-1.5"
              >
                {/* Top Accent Strip */}
                <div
                  style={{ backgroundColor: segment.accent }}
                  className="absolute top-0 left-0 right-0 h-1.5 opacity-90 group-hover:opacity-100 transition-opacity"
                />

                <div>
                  {/* Top Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span
                      style={{ color: segment.accent, borderColor: `${segment.accent}55` }}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold tracking-wider uppercase bg-[#121829] border"
                    >
                      {segment.badge}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                      28–30 JAN 2027
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <div
                      style={{ color: segment.accent, borderColor: `${segment.accent}44` }}
                      className="p-3 rounded-2xl bg-[#121829] border shadow-inner shrink-0 group-hover:scale-105 transition-transform"
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-display font-black text-xl sm:text-2xl text-white group-hover:text-[#00E5FF] transition-colors">
                        {segment.title}
                      </h3>
                      <p className="text-xs font-mono text-[#00E5FF] mt-0.5">
                        {segment.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Overview */}
                  <p className="text-xs text-slate-300 leading-relaxed mb-6 font-sans">
                    {segment.overview}
                  </p>

                  {/* Dynamic Fee Box */}
                  <div className="p-3.5 rounded-2xl bg-[#121829] border border-[#2A3655] mb-6 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase pb-1 border-b border-[#2A3655]/60">
                      <span>PARTICIPANT TIER</span>
                      <span className="text-[#FF9E00]">
                        {isEarlyBird ? 'EARLY BIRD (1ST WEEK)' : 'REGULAR FEE'}
                      </span>
                    </div>
                    {segment.feeInfo.map((fee) => (
                      <div key={fee.type} className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-300">{fee.type}:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#00E5FF]">
                            {isEarlyBird ? fee.early : fee.regular}
                          </span>
                          <span className="text-[10px] text-slate-500 line-through">
                            {isEarlyBird ? fee.regular : ''}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="button"
                  onClick={() => {
                    playLevelUp();
                    onSelectSegment(segment.id);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl font-display font-black text-xs sm:text-sm text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_20px_rgba(0,229,255,0.35)] flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <span>REGISTER NOW</span>
                  <ArrowRight className="w-4 h-4 text-[#0B0F19]" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
