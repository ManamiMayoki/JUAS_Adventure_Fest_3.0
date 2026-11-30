import React, { useState } from 'react';
import {
  Shield,
  Compass,
  Sparkles,
  Check,
  ArrowRight,
  Gamepad2,
  RotateCcw,
  Zap,
  Target,
  Award,
  ChevronRight,
  Eye,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useQuest } from '../../context/QuestContext';
import { useAudio } from '../../context/AudioContext';

const QUESTIONS = [
  {
    id: 1,
    location: 'Central Shaheed Minar // 05:30 AM',
    scenario: 'Dense winter fog blankets the campus red-brick loop right before the starting horn. What is your opening race tactic?',
    options: [
      {
        text: 'Surge aggressively into the fog, attacking switchbacks with explosive leg power and low-center agility.',
        classMatch: 'Pathfinder Fox',
        icon: '🦊',
        statBonus: '+15% Trail Speed & Agility',
      },
      {
        text: 'Hold composed positioning behind the pack, calculating tangents, wind drag, and elevation splits from above.',
        classMatch: 'Skywatcher Bird',
        icon: '🦅',
        statBonus: '+15% Aerial Strategy & Pacing',
      },
    ],
  },
  {
    id: 2,
    location: 'Botanical Reserve Corridors // 7.5 KM',
    scenario: 'You encounter a weathered wooden milestone etched with a cryptic botanical cipher pointing to a trail branch. How do you navigate?',
    options: [
      {
        text: 'Track fresh footprints in the damp mud and sprint toward the next physical trail landmark on pure instinct.',
        classMatch: 'Pathfinder Fox',
        icon: '🦊',
        statBonus: '+20% Wilderness Reflex',
      },
      {
        text: 'Decipher the celestial coordinates on the milestone and take the elevated boardwalk shortcut with zero wasted energy.',
        classMatch: 'Skywatcher Bird',
        icon: '🦅',
        statBonus: '+20% Cryptic Cipher Solving',
      },
    ],
  },
  {
    id: 3,
    location: 'Taragonj Wildlife Lake Corridors // 15 KM',
    scenario: 'Lakeside headwinds rise and afternoon humidity peaks. Fatigue is setting in. Where does your second wind come from?',
    options: [
      {
        text: 'Pure ferocity and pack pride — locking eyes on the next runner ahead and hunting down their bib stride by stride!',
        classMatch: 'Pathfinder Fox',
        icon: '🦊',
        statBonus: '+25% Tenacity & Stamina',
      },
      {
        text: 'Skywatcher flow state — finding steady rhythmic breathing, gliding effortlessly like a migratory flock catching thermal drafts.',
        classMatch: 'Skywatcher Bird',
        icon: '🦅',
        statBonus: '+25% Long-Range Conservation',
      },
    ],
  },
  {
    id: 4,
    location: 'Selim Al Deen Muktomoncho // Final 300M',
    scenario: 'The roaring amphitheater crowd echoes through the sal forest. You have 300 meters left to the finish banner!',
    options: [
      {
        text: 'Unleash an unstoppable sprint finish, pumping fists, high-fiving the crowd, and claiming podium glory!',
        classMatch: 'Pathfinder Fox',
        icon: '🦊',
        statBonus: '+30% Golden Fox Surge',
      },
      {
        text: 'Execute a surgical negative split with flawless poise, soaring over the RFID timing mat with calm tactical mastery.',
        classMatch: 'Skywatcher Bird',
        icon: '🦅',
        statBonus: '+30% High-Altitude Triumph',
      },
    ],
  },
];

export const CampusMascots = ({ onOpenRegisterModal }) => {
  const { selectedAvatar, setSelectedAvatar } = useQuest();
  const { playClick, playHover, playBirdChirp, playLevelUp } = useAudio();

  // Mode: 'game' or 'dossier'
  const [activeTab, setActiveTab] = useState('game');

  // Game state
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [scores, setScores] = useState({ 'Pathfinder Fox': 0, 'Skywatcher Bird': 0 });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [gameResult, setGameResult] = useState(null);

  const handleAnswer = (classMatch) => {
    playClick();
    const newScores = {
      ...scores,
      [classMatch]: scores[classMatch] + 1,
    };
    setScores(newScores);

    if (currentQuestion < QUESTIONS.length - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // Analyze final result
      setIsAnalyzing(true);
      setTimeout(() => {
        setIsAnalyzing(false);
        const winner =
          newScores['Pathfinder Fox'] >= newScores['Skywatcher Bird']
            ? 'Pathfinder Fox'
            : 'Skywatcher Bird';
        setGameResult(winner);
        setSelectedAvatar(winner);

        if (winner === 'Pathfinder Fox') {
          playLevelUp();
        } else {
          playBirdChirp();
        }

        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: winner === 'Pathfinder Fox' ? ['#FF9E00', '#FF2A85', '#FFF'] : ['#00E5FF', '#10B981', '#FFF'],
        });
      }, 900);
    }
  };

  const resetGame = () => {
    playClick();
    setCurrentQuestion(0);
    setScores({ 'Pathfinder Fox': 0, 'Skywatcher Bird': 0 });
    setGameResult(null);
    setIsAnalyzing(false);
  };

  const handleSelectClass = (avatarName) => {
    if (avatarName === 'Pathfinder Fox') {
      playLevelUp();
    } else {
      playBirdChirp();
    }
    setSelectedAvatar(avatarName);
  };

  const handleRegisterWithClass = () => {
    playLevelUp();
    if (onOpenRegisterModal) {
      onOpenRegisterModal(selectedAvatar === 'Skywatcher Bird' ? 'Treasure Hunt' : '10k Run');
    } else {
      const el = document.getElementById('register-segments');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="spirit-class" className="py-20 bg-[#070A12] relative select-none border-y border-[#2A3655]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#121829] border border-[#00E5FF]/40 text-xs font-mono text-[#00E5FF] mb-3 shadow-[0_0_15px_rgba(0,229,255,0.15)]">
            <Gamepad2 className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>CAMPUS WILDLIFE SPIRITS // RECON SIMULATOR</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            CHOOSE YOUR <span className="text-neon-sunset">SPIRIT CLASS</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Jahangirnagar University is guarded by two legendary wildlife spirits. Play the interactive tactical recon game below to discover your innate spirit resonance!
          </p>

          {/* Tab Selector */}
          <div className="mt-6 inline-flex p-1 rounded-2xl bg-[#121829] border border-[#2A3655]">
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveTab('game');
              }}
              className={`px-4 sm:px-6 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                activeTab === 'game'
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF9E00] text-[#0B0F19] shadow-[0_0_15px_rgba(0,229,255,0.35)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>PLAY SPIRIT QUIZ GAME</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveTab('dossier');
              }}
              className={`px-4 sm:px-6 py-2 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 ${
                activeTab === 'dossier'
                  ? 'bg-gradient-to-r from-[#00E5FF] to-[#FF9E00] text-[#0B0F19] shadow-[0_0_15px_rgba(0,229,255,0.35)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>VIEW BOTH SPIRIT DOSSIERS</span>
            </button>
          </div>
        </div>

        {/* TAB 1: INTERACTIVE GAME MODE */}
        {activeTab === 'game' && (
          <div className="max-w-3xl mx-auto">
            {/* 1. Analyzing State */}
            {isAnalyzing && (
              <div className="hud-panel p-10 rounded-3xl bg-[#0B0F19] border border-[#00E5FF]/60 text-center animate-pulse space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#182035] border-2 border-[#00E5FF] flex items-center justify-center text-3xl">
                  ⚡
                </div>
                <div className="font-mono font-bold text-sm text-[#00E5FF] uppercase tracking-widest">
                  CALIBRATING WILDLIFE TELEMETRY...
                </div>
                <p className="text-xs text-slate-400 font-mono">
                  Synthesizing terrain instincts, biometric stride, and cipher reflex...
                </p>
                <div className="w-full max-w-md mx-auto h-2 rounded-full bg-[#182035] overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] animate-pulse w-full" />
                </div>
              </div>
            )}

            {/* 2. Game In Progress State */}
            {!isAnalyzing && !gameResult && (
              <div className="hud-panel p-6 sm:p-8 rounded-3xl bg-[#0e1424] border border-[#2A3655] shadow-2xl relative overflow-hidden">
                {/* Top Accent Strip */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85]" />

                {/* Progress Bar & Header */}
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#2A3655]/60 text-xs font-mono">
                  <span className="text-[#00E5FF] font-bold">
                    SCENARIO 0{currentQuestion + 1} // 0{QUESTIONS.length}
                  </span>
                  <span className="text-[#FF9E00] font-bold">
                    {Math.round(((currentQuestion + 1) / QUESTIONS.length) * 100)}% CALIBRATED
                  </span>
                </div>

                {/* Location Badge */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#182035] border border-[#2A3655] text-[11px] font-mono text-slate-300 mb-3">
                  <Target className="w-3.5 h-3.5 text-[#FF2A85]" />
                  <span>{QUESTIONS[currentQuestion].location}</span>
                </div>

                {/* Question Prompt */}
                <h3 className="font-display font-black text-xl sm:text-2xl text-white mb-6 leading-snug">
                  {QUESTIONS[currentQuestion].scenario}
                </h3>

                {/* Options Grid */}
                <div className="space-y-3.5">
                  {QUESTIONS[currentQuestion].options.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={playHover}
                      onClick={() => handleAnswer(opt.classMatch)}
                      className="w-full text-left p-4 sm:p-5 rounded-2xl bg-[#0B0F19] border border-[#2A3655] hover:border-[#00E5FF] hover:bg-[#121829] hover:shadow-[0_0_25px_rgba(0,229,255,0.2)] transition-all duration-200 group cursor-pointer flex items-start gap-4"
                    >
                      <span className="text-2xl p-2 rounded-xl bg-[#182035] border border-[#2A3655] group-hover:scale-110 transition-transform shrink-0">
                        {opt.icon}
                      </span>
                      <div className="flex-1">
                        <p className="text-sm text-slate-200 group-hover:text-white leading-relaxed font-sans font-medium">
                          {opt.text}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-[#00E5FF]">
                          <Zap className="w-3.5 h-3.5 text-[#FF9E00]" />
                          <span>{opt.statBonus}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-[#00E5FF] group-hover:translate-x-1 transition-all shrink-0 self-center" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Game Result Card */}
            {!isAnalyzing && gameResult && (
              <div
                className={`hud-panel p-6 sm:p-8 rounded-3xl bg-[#0e1424] border relative overflow-hidden transition-all duration-300 ${
                  gameResult === 'Pathfinder Fox'
                    ? 'border-[#FF9E00] shadow-[0_0_40px_rgba(255,158,0,0.3)]'
                    : 'border-[#00E5FF] shadow-[0_0_40px_rgba(0,229,255,0.3)]'
                }`}
              >
                {/* Accent Top */}
                <div
                  className={`absolute top-0 left-0 right-0 h-2 ${
                    gameResult === 'Pathfinder Fox'
                      ? 'bg-gradient-to-r from-[#FF9E00] to-[#FF2A85]'
                      : 'bg-gradient-to-r from-[#00E5FF] to-[#10B981]'
                  }`}
                />

                <div className="text-center pb-6 border-b border-[#2A3655]">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#182035] border border-white/20 text-xs font-mono mb-4 text-[#FF9E00]">
                    <Award className="w-4 h-4" />
                    <span>CALIBRATION RESULT // MATCH CONFIRMED</span>
                  </div>

                  <div className="text-6xl mb-3">
                    {gameResult === 'Pathfinder Fox' ? '🦊' : '🦅'}
                  </div>

                  <h3 className="font-display font-black text-3xl sm:text-4xl text-white">
                    {gameResult === 'Pathfinder Fox'
                      ? 'THE GOLDEN FOX'
                      : 'THE MIGRATORY BIRD'}
                  </h3>

                  <div
                    className={`text-sm font-mono font-bold uppercase tracking-wider mt-1 ${
                      gameResult === 'Pathfinder Fox' ? 'text-[#FF9E00]' : 'text-[#00E5FF]'
                    }`}
                  >
                    {gameResult === 'Pathfinder Fox'
                      ? 'GROUND NAVIGATOR // PATHFINDER MASTER'
                      : 'AERIAL STRATEGIST // SKYWATCHER CIPHER'}
                  </div>

                  <p className="mt-3 text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                    {gameResult === 'Pathfinder Fox'
                      ? 'Your tactical biometric favors raw ground speed, trail instinct, and rapid reflex switches through the red-brick switchbacks.'
                      : 'Your tactical biometric favors high-altitude elevation analysis, long-distance wind pacing, and cryptic puzzle-cracking intellect.'}
                  </p>
                </div>

                {/* Calibrated Class Perks */}
                <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs font-mono">
                  <div className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#2A3655]">
                    <span className="text-[#FF9E00] font-bold block mb-1">
                      {gameResult === 'Pathfinder Fox' ? '⚡ TRAIL BLITZ PERK' : '⚡ THERMAL GLIDE PERK'}
                    </span>
                    <span className="text-slate-300">
                      {gameResult === 'Pathfinder Fox'
                        ? '+20% stamina surge on uphill red-brick trails and lakeside twists.'
                        : '+20% stamina conservation during long steady-state pacing corridors.'}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0B0F19] border border-[#2A3655]">
                    <span className="text-[#00E5FF] font-bold block mb-1">
                      {gameResult === 'Pathfinder Fox' ? '🎯 INSTINCT SCOUT PERK' : '🎯 CIPHER EYE PERK'}
                    </span>
                    <span className="text-slate-300">
                      {gameResult === 'Pathfinder Fox'
                        ? 'Rapid obstacle maneuvering & mud terrain grip mastery.'
                        : '+25% speed solving cryptic clues during campus treasure hunts.'}
                    </span>
                  </div>
                </div>

                {/* CTA Action Bar */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleRegisterWithClass}
                    className="flex-1 py-4 px-6 rounded-xl font-display font-black text-xs sm:text-sm text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_25px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>CLAIM CLASS & REGISTER NOW</span>
                    <ArrowRight className="w-4 h-4 text-[#0B0F19]" />
                  </button>

                  <button
                    type="button"
                    onClick={resetGame}
                    className="py-3 px-5 rounded-xl font-mono text-xs text-slate-300 bg-[#121829] border border-[#2A3655] hover:text-white hover:border-slate-400 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>PLAY AGAIN</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: DUAL CLASS DOSSIERS (SIDE BY SIDE CARDS) */}
        {activeTab === 'dossier' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Card 1: The Golden Fox */}
            <div
              onMouseEnter={playHover}
              className={`hud-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden border ${
                selectedAvatar === 'Pathfinder Fox'
                  ? 'border-[#FF9E00] shadow-[0_0_35px_rgba(255,158,0,0.35)] ring-2 ring-[#FF9E00]/60 -translate-y-1'
                  : 'border-[#2A3655] hover:border-[#FF9E00]/60 hover:-translate-y-1'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#FF9E00] to-[#FF2A85]" />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl p-2 rounded-2xl bg-[#182035] border border-[#FF9E00]/40 shadow-inner">
                    🦊
                  </span>
                  <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-[#FF9E00]/20 text-[#FF9E00] border border-[#FF9E00]/40 uppercase tracking-wider">
                    GROUND NAVIGATOR
                  </span>
                </div>

                <h3 className="font-display font-black text-2xl sm:text-3xl text-white group-hover:text-[#FF9E00] transition-colors">
                  The Golden Fox
                </h3>
                <div className="text-xs font-mono font-bold text-[#FF9E00] tracking-wide mt-1">
                  PATHFINDER FOX // TRAIL MASTER
                </div>

                <p className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed font-sans">
                  Embody the clever, agile <strong className="text-white">Golden Jackal</strong> of Jahangirnagar. Masters of the 10K perimeter loop, red-brick pathways, and obstacle relays. Built for runners, sprinters, and endurance athletes who thrive on physical grit.
                </p>

                {/* Tactical Stats Radar Bars */}
                <div className="mt-6 p-4 rounded-2xl bg-[#0B0F19] border border-[#2A3655]/60 space-y-2.5 text-xs font-mono">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Speed & Stamina:</span>
                      <span className="text-[#FF9E00] font-bold">95%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#FF9E00] rounded-full w-[95%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Campus Trail Mastery:</span>
                      <span className="text-[#FF9E00] font-bold">98%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#FF9E00] rounded-full w-[98%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Wilderness Reflex:</span>
                      <span className="text-[#FF9E00] font-bold">90%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#FF9E00] rounded-full w-[90%]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Select Button */}
              <div className="mt-6 pt-4 border-t border-[#2A3655]/60">
                <button
                  type="button"
                  onMouseEnter={playHover}
                  onClick={() => handleSelectClass('Pathfinder Fox')}
                  className={`w-full py-3.5 rounded-xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    selectedAvatar === 'Pathfinder Fox'
                      ? 'bg-[#FF9E00] text-[#0B0F19] shadow-[0_0_25px_rgba(255,158,0,0.5)]'
                      : 'bg-[#182035] text-slate-200 border border-[#2A3655] hover:border-[#FF9E00] hover:text-[#FF9E00]'
                  }`}
                >
                  {selectedAvatar === 'Pathfinder Fox' ? (
                    <>
                      <Check className="w-4 h-4 text-[#0B0F19]" />
                      <span>Pathfinder Fox Selected</span>
                    </>
                  ) : (
                    <>
                      <span>Choose Pathfinder Fox</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Card 2: The Migratory Bird */}
            <div
              onMouseEnter={playHover}
              className={`hud-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 relative group overflow-hidden border ${
                selectedAvatar === 'Skywatcher Bird'
                  ? 'border-[#00E5FF] shadow-[0_0_35px_rgba(0,229,255,0.35)] ring-2 ring-[#00E5FF]/60 -translate-y-1'
                  : 'border-[#2A3655] hover:border-[#00E5FF]/60 hover:-translate-y-1'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#00E5FF] to-[#10B981]" />

              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-4xl p-2 rounded-2xl bg-[#182035] border border-[#00E5FF]/40 shadow-inner">
                    🦅
                  </span>
                  <span className="px-3 py-1 rounded-xl text-xs font-mono font-bold bg-[#00E5FF]/20 text-[#00E5FF] border border-[#00E5FF]/40 uppercase tracking-wider">
                    AERIAL STRATEGIST
                  </span>
                </div>

                <h3 className="font-display font-black text-2xl sm:text-3xl text-white group-hover:text-[#00E5FF] transition-colors">
                  The Migratory Bird
                </h3>
                <div className="text-xs font-mono font-bold text-[#00E5FF] tracking-wide mt-1">
                  SKYWATCHER BIRD // CIPHER CRACKER
                </div>

                <p className="text-xs sm:text-sm text-slate-300 mt-4 leading-relaxed font-sans">
                  Embody the majestic <strong className="text-white">Siberian and Himalayan winter guests</strong> soaring above JU lakes. Masters of bird sanctuary habitats, tactical treasure hunts, and BioQuest Olympiads. Built for puzzle squads, photographers, and thinkers.
                </p>

                {/* Tactical Stats Radar Bars */}
                <div className="mt-6 p-4 rounded-2xl bg-[#0B0F19] border border-[#2A3655]/60 space-y-2.5 text-xs font-mono">
                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Cipher & Cryptics:</span>
                      <span className="text-[#00E5FF] font-bold">96%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#00E5FF] rounded-full w-[96%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Aerial Observation:</span>
                      <span className="text-[#00E5FF] font-bold">99%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#00E5FF] rounded-full w-[99%]" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>Strategy & Lore:</span>
                      <span className="text-[#00E5FF] font-bold">92%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#182035] overflow-hidden">
                      <div className="h-full bg-[#00E5FF] rounded-full w-[92%]" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Select Button */}
              <div className="mt-6 pt-4 border-t border-[#2A3655]/60">
                <button
                  type="button"
                  onMouseEnter={playHover}
                  onClick={() => handleSelectClass('Skywatcher Bird')}
                  className={`w-full py-3.5 rounded-xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    selectedAvatar === 'Skywatcher Bird'
                      ? 'bg-[#00E5FF] text-[#0B0F19] shadow-[0_0_25px_rgba(0,229,255,0.5)]'
                      : 'bg-[#182035] text-slate-200 border border-[#2A3655] hover:border-[#00E5FF] hover:text-[#00E5FF]'
                  }`}
                >
                  {selectedAvatar === 'Skywatcher Bird' ? (
                    <>
                      <Check className="w-4 h-4 text-[#0B0F19]" />
                      <span>Skywatcher Bird Selected</span>
                    </>
                  ) : (
                    <>
                      <span>Choose Skywatcher Bird</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
