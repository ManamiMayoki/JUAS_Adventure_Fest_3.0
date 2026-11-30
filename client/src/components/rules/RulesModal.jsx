import React from 'react';
import {
  X,
  ShieldAlert,
  Scale,
  Camera,
  RefreshCw,
  HeartPulse,
  Timer,
  Compass,
  Ban,
  CigaretteOff,
  Clock,
  Printer,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useAudio } from '../../context/AudioContext';

export const RulesModal = ({ isOpen, onClose, onOpenRegisterModal }) => {
  const { playClick } = useAudio();

  if (!isOpen) return null;

  const rulesList = [
    {
      id: 'liability',
      title: 'Liability',
      icon: ShieldAlert,
      color: 'text-[#FF2A85]',
      border: 'border-[#FF2A85]/30',
      bg: 'bg-[#FF2A85]/10',
      description:
        'The organizers are not liable for any injuries, accidents, or loss of personal belongings during the events.',
    },
    {
      id: 'decisions',
      title: 'Decisions',
      icon: Scale,
      color: 'text-[#00E5FF]',
      border: 'border-[#00E5FF]/30',
      bg: 'bg-[#00E5FF]/10',
      description:
        'The decisions of judges and event organizers are final and binding in all matters.',
    },
    {
      id: 'media',
      title: 'Promotional Media Consent',
      icon: Camera,
      color: 'text-[#FF9E00]',
      border: 'border-[#FF9E00]/30',
      bg: 'bg-[#FF9E00]/10',
      description:
        'By participating, you consent to being photographed or filmed during the events for promotional purposes.',
    },
    {
      id: 'refunds',
      title: 'Refund Policy',
      icon: RefreshCw,
      color: 'text-[#10B981]',
      border: 'border-[#10B981]/30',
      bg: 'bg-[#10B981]/10',
      description:
        'Registration fees are non-refundable, except in the case of event cancellation.',
    },
    {
      id: 'health',
      title: 'Health Declaration',
      icon: HeartPulse,
      color: 'text-[#FF2A85]',
      border: 'border-[#FF2A85]/30',
      bg: 'bg-[#FF2A85]/10',
      description:
        'Participants must declare that they are physically fit to run. A medical certificate may be required.',
    },
    {
      id: 'time-limits',
      title: 'Time Limits & Cut-offs',
      icon: Timer,
      color: 'text-[#00E5FF]',
      border: 'border-[#00E5FF]/30',
      bg: 'bg-[#00E5FF]/10',
      description:
        'Participants must complete the race within the specified time frame of 3 Hours 30 Minutes to be eligible for awards in 21.1K Half Marathon. For 10K Mini Marathon, the time frame will be 90 Minutes.',
    },
    {
      id: 'route',
      title: 'Route Compliance & Checkpoints',
      icon: Compass,
      color: 'text-[#FF9E00]',
      border: 'border-[#FF9E00]/30',
      bg: 'bg-[#FF9E00]/10',
      description:
        'Participants must follow the designated route and checkpoints. Deviating from the route will lead to disqualification.',
    },
    {
      id: 'prohibited-items',
      title: 'Prohibited Items',
      icon: Ban,
      color: 'text-amber-400',
      border: 'border-amber-400/30',
      bg: 'bg-amber-400/10',
      description:
        'Use of bicycles, roller skates, or any other mobility aids is not allowed unless pre-approved by organizers.',
    },
    {
      id: 'prohibited-substances',
      title: 'Prohibited Substances',
      icon: CigaretteOff,
      color: 'text-red-400',
      border: 'border-red-400/30',
      bg: 'bg-red-400/10',
      description:
        'Use of drugs or smoking during the event is strictly prohibited.',
    },
    {
      id: 'reporting',
      title: 'Reporting Time',
      icon: Clock,
      color: 'text-[#00E5FF]',
      border: 'border-[#00E5FF]/30',
      bg: 'bg-[#00E5FF]/10',
      description:
        'Runners must report at least 30 minutes before the event time.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn select-none">
      <div className="relative w-full max-w-3xl my-6 bg-[#0B0F19] border border-[#00E5FF]/40 rounded-3xl shadow-[0_0_60px_rgba(0,229,255,0.25)] overflow-hidden">
        {/* Accent Bar */}
        <div className="h-2 bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85]" />

        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-[#121829] border-b border-[#2A3655] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/juas-logo.png"
              alt="JUAS Emblem"
              className="w-10 h-10 object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.4)]"
            />
            <div>
              <div className="text-[10px] font-mono font-bold tracking-widest text-[#00E5FF] uppercase">
                JUAS ADVENTURE FEST 3.0 // OFFICIAL DIRECTIVES
              </div>
              <h3 className="font-display font-black text-xl sm:text-2xl text-white">
                Rules & Regulations
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-2 rounded-xl bg-[#182035] text-slate-400 hover:text-white border border-[#2A3655] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 sm:p-7 max-h-[72vh] overflow-y-auto space-y-4">
          {/* Top Banner Notice */}
          <div className="p-4 rounded-2xl bg-[#00E5FF]/10 border border-[#00E5FF]/30 flex items-start gap-3 text-xs text-slate-300 leading-relaxed font-sans">
            <AlertTriangle className="w-5 h-5 text-[#00E5FF] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-white font-mono uppercase tracking-wider mb-0.5">
                Mandatory Operational Protocols
              </div>
              All registered runners, athletes, and team members must strictly abide by the following official regulations established by Jahangirnagar University Adventure Society (JUAS).
            </div>
          </div>

          {/* Rules Grid */}
          <div className="space-y-3">
            {rulesList.map((item, index) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#121829]/80 border border-[#2A3655] hover:border-slate-500 transition-all text-left flex items-start gap-3.5"
                >
                  <div className={`p-2.5 rounded-xl ${item.bg} ${item.border} border shrink-0 mt-0.5`}>
                    <Icon className={`w-4 h-4 ${item.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold text-[#FF9E00]">
                        👉 {item.title}:
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Wildlife & Conservation Ethics */}
          <div className="p-4 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/30 text-xs text-slate-300 leading-relaxed font-sans">
            <strong className="text-[#10B981] font-mono font-bold block mb-1">
              🌿 CAMPUS WILDLIFE & NATURE ETHICS ("Their Home, Our Responsibility")
            </strong>
            Jahangirnagar University is an eco-sensitive sanctuary for Siberian migratory waterfowl and native Golden Foxes. Littering, damaging shrubbery, or disturbing fauna will result in immediate disqualification and removal from campus grounds.
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="p-4 bg-[#121829] border-t border-[#2A3655] flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              playClick();
              window.print();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#182035] border border-[#2A3655] text-xs font-mono text-slate-300 hover:text-white transition-colors"
          >
            <Printer className="w-4 h-4 text-[#00E5FF]" />
            <span>Print Rules</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                playClick();
                onClose();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#182035] border border-[#2A3655] text-xs font-mono text-slate-300 hover:text-white transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                playClick();
                onClose();
                if (onOpenRegisterModal) {
                  onOpenRegisterModal('10k Run');
                }
              }}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF9E00] text-[#0B0F19] font-display font-black text-xs hover:opacity-95 shadow-[0_0_20px_rgba(0,229,255,0.4)] transition-all cursor-pointer"
            >
              I Understand & Register Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
