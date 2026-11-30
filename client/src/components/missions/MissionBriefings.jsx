import React, { useState, useEffect } from 'react';
import {
  Compass,
  Footprints,
  Flame,
  Camera,
  Clock,
  MapPin,
  Users,
  Award,
  CheckCircle2,
  FileText,
  Sparkles,
  Zap,
} from 'lucide-react';
import api from '../../services/api';
import { useAudio } from '../../context/AudioContext';
import { useQuest } from '../../context/QuestContext';

const ICON_MAP = {
  Footprints,
  Flame,
  Compass,
  Camera,
};

export const MissionBriefings = ({ onOpenRulebook }) => {
  const [segments, setSegments] = useState([]);
  const [loading, setLoading] = useState(true);
  const { playClick, playRadarPing } = useAudio();
  const { selectedSegments, setSelectedSegments } = useQuest();

  useEffect(() => {
    const fetchSegments = async () => {
      try {
        const res = await api.get('/segments');
        if (res.data.success) {
          setSegments(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load segments:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSegments();
  }, []);

  const toggleSelectSegment = (segment) => {
    playClick();
    setSelectedSegments((prev) => {
      const exists = prev.find((s) => s._id === segment._id);
      if (exists) {
        return prev.filter((s) => s._id !== segment._id);
      } else {
        return [...prev, segment];
      }
    });
  };

  return (
    <section id="segments" className="py-20 relative bg-[#0B0F19]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#00E5FF] tracking-widest uppercase mb-2">
              <Compass className="w-4 h-4 text-[#FF9E00]" />
              <span>OFFICIAL MISSION DIRECTORY // 28–30 JAN 2027</span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
              EXPLORE <span className="text-neon-sunset">QUEST SEGMENTS</span>
            </h2>
          </div>
          <p className="mt-3 md:mt-0 text-slate-300 max-w-md text-sm leading-relaxed">
            Experience Jahangirnagar University's red-brick trails, lake corridors, and wildlife habitats through our 4 signature festival quests.
          </p>
        </div>

        {/* Official Running Pricing Matrix Card */}
        <div className="mb-12 p-6 rounded-2xl bg-[#121829] border border-[#00E5FF]/40 shadow-[0_0_25px_rgba(0,229,255,0.1)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-[#2A3655]/60 gap-2">
            <div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#FF9E00]" />
                <h3 className="font-display font-black text-lg text-white">
                  Official Running Pricing Matrix
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5 font-mono">
                Auto-calculated in BDT (৳) during registration based on student status & early bird window.
              </p>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#FF9E00]/15 text-[#FF9E00] border border-[#FF9E00]/40">
              EARLY BIRD = 1ST WEEK ONLY
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs text-slate-300">
              <thead>
                <tr className="border-b border-[#2A3655] text-[#00E5FF] text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Running Category</th>
                  <th className="py-2.5 px-3">Participant Type</th>
                  <th className="py-2.5 px-3 text-[#FF9E00]">Early Bird Fee (1st Week)</th>
                  <th className="py-2.5 px-3 text-slate-400">Regular Fee (After 1st Week)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
                <tr className="hover:bg-[#182035]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                    Half Marathon (21.1K)
                  </td>
                  <td className="py-3 px-3">Campus (JU Student)</td>
                  <td className="py-3 px-3 font-bold text-[#FF9E00]">৳ 1,099</td>
                  <td className="py-3 px-3 text-slate-400">৳ 1,199</td>
                </tr>
                <tr className="hover:bg-[#182035]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00E5FF]" />
                    Half Marathon (21.1K)
                  </td>
                  <td className="py-3 px-3">General / Non-JU</td>
                  <td className="py-3 px-3 font-bold text-[#FF9E00]">৳ 1,099</td>
                  <td className="py-3 px-3 text-slate-400">৳ 1,299</td>
                </tr>
                <tr className="hover:bg-[#182035]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF2A85]" />
                    10k Run
                  </td>
                  <td className="py-3 px-3">Campus (JU Student)</td>
                  <td className="py-3 px-3 font-bold text-[#FF9E00]">৳ 899</td>
                  <td className="py-3 px-3 text-slate-400">৳ 999</td>
                </tr>
                <tr className="hover:bg-[#182035]/50 transition-colors">
                  <td className="py-3 px-3 font-bold text-white flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#FF2A85]" />
                    10k Run
                  </td>
                  <td className="py-3 px-3">General / Non-JU</td>
                  <td className="py-3 px-3 font-bold text-[#FF9E00]">৳ 999</td>
                  <td className="py-3 px-3 text-slate-400">৳ 1,199</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Mission Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {segments.map((segment) => {
            const IconComponent = ICON_MAP[segment.iconName] || Compass;
            const isSelected = selectedSegments.some((s) => s._id === segment._id);
            const remaining = Math.max(0, segment.totalSlots - segment.registeredSlots);
            const fillPercentage = Math.min(100, (segment.registeredSlots / segment.totalSlots) * 100);

            return (
              <div
                key={segment._id}
                className={`hud-panel rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden ${
                  isSelected
                    ? 'border-[#00E5FF] shadow-[0_0_25px_rgba(0,229,255,0.25)] ring-1 ring-[#00E5FF]'
                    : 'hover:border-[#2A3655]/90 hover:-translate-y-1'
                }`}
              >
                {/* Glowing Top Border Accent */}
                <div
                  className={`absolute top-0 left-0 right-0 h-1 transition-all ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF9E00]'
                      : 'bg-[#2A3655] group-hover:bg-[#00E5FF]'
                  }`}
                />

                {/* Top Badge & Difficulty */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 rounded text-[10px] font-mono font-bold tracking-wider uppercase bg-[#182035] text-[#00E5FF] border border-[#2A3655]">
                      {segment.code}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-extrabold uppercase ${
                        segment.difficulty === 'Elite'
                          ? 'bg-[#FF2A85]/20 text-[#FF2A85] border border-[#FF2A85]/40'
                          : segment.difficulty === 'Veteran'
                          ? 'bg-[#FF9E00]/20 text-[#FF9E00] border border-[#FF9E00]/40'
                          : 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/40'
                      }`}
                    >
                      {segment.difficulty}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-3 rounded-xl bg-[#182035] border border-[#2A3655] text-[#FF9E00] group-hover:text-[#00E5FF] transition-colors shrink-0">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-xl text-white group-hover:text-[#00E5FF] transition-colors">
                        {segment.title}
                      </h3>
                      <p className="text-xs text-[#00E5FF] font-mono mt-0.5">
                        {segment.tagline}
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-300 line-clamp-3 mb-5 leading-relaxed">
                    {segment.description}
                  </p>

                  {/* Tactical Specs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-slate-400 mb-5 p-3 rounded-xl bg-[#0B0F19]/80 border border-[#2A3655]/50">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                      <span className="truncate">{segment.scheduleTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF9E00] shrink-0" />
                      <span className="truncate">{segment.location}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#FF2A85] shrink-0" />
                      <span>
                        Squad: {segment.squadMin === segment.squadMax ? segment.squadMin : `${segment.squadMin}-${segment.squadMax}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-white font-bold">
                      <Award className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>From ৳{segment.feeBDT} BDT</span>
                    </div>
                  </div>

                  {/* Slot Capacity Meter */}
                  <div className="mb-5">
                    <div className="flex justify-between text-[10px] font-mono mb-1">
                      <span className="text-slate-400">SLOT CAPACITY</span>
                      <span className="text-[#00E5FF] font-bold">
                        {remaining} LEFT ({segment.totalSlots} TOTAL)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div
                        style={{ width: `${fillPercentage}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          fillPercentage > 85 ? 'bg-[#FF2A85]' : 'bg-[#00E5FF]'
                        }`}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-[#2A3655]/60">
                  <button
                    onClick={() => {
                      playRadarPing();
                      onOpenRulebook(segment);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#182035] hover:bg-[#202945] text-slate-300 hover:text-white border border-[#2A3655] text-xs font-mono flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#FF9E00]" />
                    <span>Rulebook</span>
                  </button>

                  <a
                    href="#register-segments"
                    onClick={() => {
                      playClick();
                      const el = document.getElementById('register-segments');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl text-xs font-display font-bold flex items-center justify-center gap-1.5 transition-all bg-gradient-to-r from-[#00E5FF] to-[#FF9E00] text-[#0B0F19] hover:opacity-95"
                  >
                    <span>Register Track</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
