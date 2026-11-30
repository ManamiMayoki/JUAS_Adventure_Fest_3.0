import React, { useState } from 'react';
import { Menu, X, Volume2, VolumeX } from 'lucide-react';
import { WantedStarMeter } from '../hud/WantedStarMeter';
import { useAudio } from '../../context/AudioContext';

export const Navbar = ({ onOpenRulesModal, onOpenLookupModal, onOpenRegisterModal }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isMuted, toggleMute, playClick } = useAudio();

  const navLinks = [
    { name: 'Home', href: '#home' },
    { name: 'Register Quests', href: '#register-segments' },
    { name: 'Quests (Segments)', href: '#segments' },
    { name: '3-Day Schedule', href: '#schedule' },
    { name: 'Memories & Gallery', href: '#gallery' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-[#0B0F19]/90 backdrop-blur-md border-b border-[#2A3655]/50 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Official Brand Logo */}
        <a
          href="#home"
          onClick={playClick}
          className="flex items-center gap-2.5 select-none shrink-0 group"
        >
          <img
            src="/juas-logo.png"
            alt="JUAS Adventure Fest 3.0"
            className="w-9 h-9 object-contain drop-shadow-[0_0_12px_rgba(0,229,255,0.4)] group-hover:scale-105 transition-transform"
          />
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-base sm:text-lg tracking-tight text-white hover:text-[#00E5FF] transition-colors">
              ADVENTURE FEST
            </span>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FF2A85] text-white">
              3.0
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={playClick}
              className="text-xs font-medium text-slate-300 hover:text-[#00E5FF] transition-colors"
            >
              {link.name}
            </a>
          ))}

          <button
            onClick={() => {
              playClick();
              if (onOpenRulesModal) onOpenRulesModal();
            }}
            className="text-xs font-semibold text-[#FF9E00] hover:text-white transition-colors"
          >
            Rules & Regulations
          </button>
        </nav>

        {/* Right Actions: Compact & Minimal */}
        <div className="flex items-center gap-3">
          {/* Wanted Star Meter (Minimal 5-star view) */}
          <WantedStarMeter minimal />

          {/* Sound FX Toggle */}
          <button
            onClick={toggleMute}
            className="p-2 rounded-xl bg-[#121829] border border-[#2A3655] text-slate-400 hover:text-[#00E5FF] hover:border-[#00E5FF]/40 transition-colors"
            title={isMuted ? 'Unmute Audio FX' : 'Mute Audio FX'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-slate-500" /> : <Volume2 className="w-4 h-4 text-[#00E5FF]" />}
          </button>

          {/* Minimal Register CTA Button */}
          <button
            type="button"
            onClick={() => {
              playClick();
              if (onOpenRegisterModal) {
                onOpenRegisterModal('10k Run');
              } else {
                const el = document.getElementById('register-segments');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="px-4 py-2 rounded-xl font-display font-black text-xs tracking-wide text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_15px_rgba(0,229,255,0.4)] transition-all shrink-0 cursor-pointer"
          >
            Register Now
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl bg-[#121829] border border-[#2A3655] text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Tactical Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0B0F19]/98 border-b border-[#2A3655] px-4 pt-3 pb-5 space-y-2 backdrop-blur-2xl">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={() => {
                playClick();
                setMobileMenuOpen(false);
              }}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:bg-[#121829] hover:text-[#00E5FF]"
            >
              {link.name}
            </a>
          ))}

          <button
            onClick={() => {
              playClick();
              setMobileMenuOpen(false);
              if (onOpenRulesModal) onOpenRulesModal();
            }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#FF9E00] hover:bg-[#121829]"
          >
            Rules & Regulations
          </button>

          <button
            onClick={() => {
              playClick();
              setMobileMenuOpen(false);
              if (onOpenRegisterModal) {
                onOpenRegisterModal('10k Run');
              } else {
                const el = document.getElementById('register-segments');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="w-full py-2.5 rounded-xl font-bold text-xs text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] to-[#FF9E00]"
          >
            Register Now
          </button>
        </div>
      )}
    </header>
  );
};
