import React from 'react';
import { ArrowRight, Compass, Flame, Shield, MapPin, Calendar } from 'lucide-react';
import { WildernessCanvas } from '../3d/WildernessCanvas';
import { useAudio } from '../../context/AudioContext';

export const HeroBanner = ({ onOpenRegisterModal, pauseScene = false }) => {
  const { playClick, playHover, playBirdChirp, playLevelUp } = useAudio();

  return (
    <section id="home" className="relative min-h-[95vh] flex items-center justify-center overflow-hidden pt-4 pb-16">
      {/* 3D Scene Background Canvas - PRESERVED & UNTOUCHED */}
      <div className="absolute inset-0 z-0 opacity-90 pointer-events-auto">
        <WildernessCanvas paused={pauseScene} />
      </div>

      {/* Atmospheric Vignette Gradients */}
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0B0F19] via-transparent to-[#0B0F19]/45 pointer-events-none" />
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#0B0F19]/40 via-transparent to-[#0B0F19]/40 pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
        {/* Official JUAS Logo Before Title */}
        <div className="flex items-center justify-center mb-3">
          <img
            src="/juas-logo.png"
            alt="JUAS Official Emblem"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_0_25px_rgba(0,229,255,0.45)] hover:scale-105 transition-transform"
          />
        </div>

        {/* Top Tactical Tagline */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B0F19]/80 border border-[#00E5FF]/40 backdrop-blur-md mb-4 shadow-[0_0_15px_rgba(0,229,255,0.2)]">
          <Flame className="w-4 h-4 text-[#FF9E00] animate-bounce" />
          <span className="text-xs font-mono font-bold tracking-widest text-[#00E5FF]">
            JAHANGIRNAGAR UNIVERSITY ADVENTURE SOCIETY (JUAS)
          </span>
        </div>

        {/* Title Sponsor Showcase */}
        <div className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-2xl bg-[#0B0F19]/85 border border-[#C70A0C]/60 backdrop-blur-md mb-4 shadow-[0_0_24px_rgba(199,10,12,0.25)]">
          <span className="text-[10px] font-mono font-bold tracking-widest text-[#FF9E00] uppercase">
            TITLE SPONSOR
          </span>
          <div className="bg-white/95 px-3 py-1.5 rounded-xl shadow-sm flex items-center">
            <img
              src="/logos/sponsors/turkish-airlines.png"
              alt="Turkish Airlines — Title Sponsor"
              className="h-5 sm:h-6 w-auto object-contain"
            />
          </div>
        </div>

        {/* Hero Title */}
        <h1 className="font-display font-black text-4xl sm:text-6xl md:text-7xl lg:text-8xl tracking-tight text-white uppercase max-w-5xl leading-[1.05] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]">
          ADVENTURE FEST <br />
          <span className="text-neon-sunset drop-shadow-[0_0_35px_rgba(255,42,133,0.5)]">
            3.0
          </span>
        </h1>

        {/* Official Tagline Badge */}
        <div className="mt-3 inline-block px-5 py-1.5 rounded-full bg-[#121829]/90 border border-[#FF9E00]/50 shadow-[0_0_20px_rgba(255,158,0,0.25)]">
          <span className="font-display font-black text-sm sm:text-lg text-[#FF9E00] tracking-wide italic">
            "Their Home, Our Responsibility"
          </span>
        </div>

        {/* Hero Subtitle */}
        <div className="mt-4 px-5 py-2.5 rounded-2xl bg-[#0B0F19]/75 backdrop-blur-md border border-[#2A3655]/60 max-w-3xl">
          <p className="text-sm sm:text-base text-slate-200 font-normal leading-relaxed">
            A 2-day campus program (<strong>29–30 January, 2027</strong>) celebrating Jahangirnagar University's iconic wildlife. Featuring the <strong>Half Marathon (21.1K)</strong>, <strong>10k Run</strong>, <strong>Treasure Hunt & Maze Run</strong>, and <strong>Photography Exhibition</strong> inspired by the cunning <strong className="text-[#FF9E00]">Golden Fox</strong> and soaring <strong className="text-[#00E5FF]">Siberian Migratory Birds</strong>.
          </p>
        </div>

        {/* CTA Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <a
            href="#register-segments"
            onMouseEnter={playHover}
            onClick={(e) => {
              playLevelUp();
              playBirdChirp();
              const el = document.getElementById('register-segments');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="flex items-center gap-3 px-8 py-3.5 rounded-xl font-display font-black text-sm sm:text-base text-[#0B0F19] bg-[#00E5FF] border-2 border-[#00E5FF] hover:bg-white hover:text-[#0B0F19] hover:border-white hover:shadow-[0_0_35px_rgba(0,229,255,0.85)] hover:scale-105 active:scale-95 active:translate-y-0.5 transition-all duration-150 uppercase tracking-wider group cursor-pointer"
          >
            <span>JOIN THE QUEST</span>
            <ArrowRight className="w-5 h-5 text-[#0B0F19] group-hover:translate-x-1.5 transition-transform" />
          </a>

          <a
            href="#segments"
            onMouseEnter={playHover}
            onClick={playClick}
            className="flex items-center gap-2 px-6 py-3.5 rounded-xl font-mono text-xs sm:text-sm font-semibold text-white bg-[#0B0F19]/85 border border-[#2A3655] hover:border-[#00E5FF] hover:text-[#00E5FF] hover:bg-[#121829] hover:scale-105 active:scale-95 backdrop-blur-md shadow-lg transition-all"
          >
            <Compass className="w-4 h-4 text-[#00E5FF]" />
            <span>EXPLORE QUEST SEGMENTS</span>
          </a>
        </div>

        {/* Quick Highlights Grid */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full max-w-4xl">
          <div className="hud-panel p-3.5 rounded-2xl text-left border-l-4 border-l-[#00E5FF] bg-[#0B0F19]/80 backdrop-blur-md">
            <div className="text-2xl font-black font-display text-white">21.1K & 10k</div>
            <div className="text-[11px] font-mono text-[#00E5FF] uppercase font-bold">Marathon Tracks</div>
          </div>
          <div className="hud-panel p-3.5 rounded-2xl text-left border-l-4 border-l-[#FF9E00] bg-[#0B0F19]/80 backdrop-blur-md">
            <div className="text-2xl font-black font-display text-white">MARATHON</div>
            <div className="text-[11px] font-mono text-[#FF9E00] uppercase font-bold">30 January Saturday</div>
          </div>
          <div className="hud-panel p-3.5 rounded-2xl text-left border-l-4 border-l-[#FF2A85] bg-[#0B0F19]/80 backdrop-blur-md">
            <div className="text-2xl font-black font-display text-white">LIMITED</div>
            <div className="text-[11px] font-mono text-[#FF2A85] uppercase font-bold">Slots Limited</div>
          </div>
          <div className="hud-panel p-3.5 rounded-2xl text-left border-l-4 border-l-[#10B981] bg-[#0B0F19]/80 backdrop-blur-md">
            <div className="text-2xl font-black font-display text-white">2 DAYS</div>
            <div className="text-[11px] font-mono text-[#10B981] uppercase font-bold">29–30 Jan 2027</div>
          </div>
        </div>
      </div>
    </section>
  );
};
