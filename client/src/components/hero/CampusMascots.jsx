import React, { useState, useEffect, useRef } from 'react';
import {
  Gamepad2,
  RotateCcw,
  Sparkles,
  Award,
  ArrowRight,
  Zap,
  Volume2,
  VolumeX,
  Eye,
  Check,
  Trophy,
  Play,
  Footprints,
  Compass,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useQuest } from '../../context/QuestContext';
import { useAudio } from '../../context/AudioContext';

export const CampusMascots = ({ onOpenRegisterModal }) => {
  const { selectedAvatar, setSelectedAvatar } = useQuest();
  const { playClick, playHover, playBirdChirp, playLevelUp } = useAudio();

  // Tab: 'game' or 'dossier'
  const [activeTab, setActiveTab] = useState('game');

  // Game UI state: 'ready' | 'playing' | 'result'
  const [gameState, setGameState] = useState('ready');
  const [gameResult, setGameResult] = useState(null);
  const [gameStats, setGameStats] = useState({
    distance: 0,
    foxScore: 0,
    birdScore: 0,
    jumps: 0,
    airtime: 0,
  });

  const canvasRef = useRef(null);
  const animFrameId = useRef(null);

  // Mutable game state inside ref for 60fps loop
  const engineRef = useRef({
    distance: 0,
    maxDistance: 500, // 500m race course
    speed: 5.5,
    player: {
      x: 100,
      y: 200,
      vy: 0,
      width: 32,
      height: 32,
      isGrounded: true,
      isGliding: false,
    },
    gravity: 0.55,
    jumpForce: -11.5,
    glideLift: -0.22,
    groundY: 260,
    foxScore: 0,
    birdScore: 0,
    jumpsCount: 0,
    airtimeTicks: 0,
    items: [],
    particles: [],
    keys: { space: false, up: false },
    lastSpawnX: 400,
  });

  // Start the game
  const startGame = () => {
    playLevelUp();
    const eng = engineRef.current;
    eng.distance = 0;
    eng.foxScore = 0;
    eng.birdScore = 0;
    eng.jumpsCount = 0;
    eng.airtimeTicks = 0;
    eng.items = [];
    eng.particles = [];
    eng.player.y = eng.groundY;
    eng.player.vy = 0;
    eng.player.isGrounded = true;
    eng.player.isGliding = false;
    eng.lastSpawnX = 350;

    setGameState('playing');
  };

  // User input handlers
  const handleJumpPress = () => {
    const eng = engineRef.current;
    if (gameState !== 'playing') {
      if (gameState === 'ready') startGame();
      return;
    }

    if (eng.player.isGrounded) {
      eng.player.vy = eng.jumpForce;
      eng.player.isGrounded = false;
      eng.jumpsCount += 1;
      playClick();
      // Spawn ground jump sparks
      for (let i = 0; i < 6; i++) {
        eng.particles.push({
          x: eng.player.x + 10,
          y: eng.player.y + 28,
          vx: (Math.random() - 0.5) * 4 - 2,
          vy: Math.random() * -3,
          color: '#FF9E00',
          life: 18,
          maxLife: 18,
        });
      }
    } else {
      // Air glide/flap
      eng.player.isGliding = true;
      eng.player.vy = Math.min(eng.player.vy, 1.2);
    }
  };

  const handleJumpRelease = () => {
    const eng = engineRef.current;
    eng.player.isGliding = false;
  };

  // Keyboard controls
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJumpPress();
      }
    };

    const onKeyUp = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleJumpRelease();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gameState]);

  // Main 60fps Game Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const eng = engineRef.current;

    let isRunning = true;

    const spawnObstacleOrItem = () => {
      const typeChoice = Math.random();
      const spawnX = canvas.width + 60;

      if (typeChoice < 0.45) {
        // Ground Fox Ember
        eng.items.push({
          x: spawnX,
          y: eng.groundY - 14,
          type: 'fox_ember',
          width: 22,
          height: 22,
          color: '#FF9E00',
        });
      } else if (typeChoice < 0.8) {
        // Air Migratory Feather Ring
        eng.items.push({
          x: spawnX,
          y: eng.groundY - 95 - Math.random() * 45,
          type: 'bird_feather',
          width: 26,
          height: 26,
          color: '#00E5FF',
        });
      } else {
        // Red Brick Hurdle on Ground
        eng.items.push({
          x: spawnX,
          y: eng.groundY + 8,
          type: 'brick_hurdle',
          width: 18,
          height: 24,
          color: '#B91C1C',
        });
      }
    };

    const loop = () => {
      if (!isRunning) return;

      // Update distance & progress
      eng.distance += 0.85;

      // Check race finish
      if (eng.distance >= eng.maxDistance) {
        const winner =
          eng.foxScore >= eng.birdScore ? 'Pathfinder Fox' : 'Skywatcher Bird';

        setGameResult(winner);
        setSelectedAvatar(winner);
        setGameStats({
          distance: Math.round(eng.distance),
          foxScore: eng.foxScore,
          birdScore: eng.birdScore,
          jumps: eng.jumpsCount,
          airtime: Math.round(eng.airtimeTicks / 60),
        });
        setGameState('result');

        if (winner === 'Pathfinder Fox') {
          playLevelUp();
        } else {
          playBirdChirp();
        }

        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors:
            winner === 'Pathfinder Fox'
              ? ['#FF9E00', '#FF2A85', '#FFF']
              : ['#00E5FF', '#10B981', '#FFF'],
        });
        return;
      }

      // Physics update
      if (eng.player.isGliding) {
        eng.player.vy += eng.glideLift;
        eng.airtimeTicks += 1;
        // Float feather particles
        if (Math.random() < 0.3) {
          eng.particles.push({
            x: eng.player.x,
            y: eng.player.y + 16,
            vx: -3 + (Math.random() - 0.5),
            vy: 0.5,
            color: '#00E5FF',
            life: 20,
            maxLife: 20,
          });
        }
      } else {
        eng.player.vy += eng.gravity;
      }

      eng.player.y += eng.player.vy;

      // Ceiling & Ground collision
      if (eng.player.y < 40) {
        eng.player.y = 40;
        eng.player.vy = 0;
      }

      if (eng.player.y >= eng.groundY) {
        eng.player.y = eng.groundY;
        eng.player.vy = 0;
        eng.player.isGrounded = true;
        eng.player.isGliding = false;
      }

      // Spawning
      if (canvas.width + 100 - eng.lastSpawnX > 160 + Math.random() * 80) {
        spawnObstacleOrItem();
        eng.lastSpawnX = canvas.width + 100;
      }
      eng.lastSpawnX -= eng.speed;

      // Update & check collisions with items
      for (let i = eng.items.length - 1; i >= 0; i--) {
        const item = eng.items[i];
        item.x -= eng.speed;

        // Collision check
        const collides =
          eng.player.x < item.x + item.width &&
          eng.player.x + eng.player.width > item.x &&
          eng.player.y < item.y + item.height &&
          eng.player.y + eng.player.height > item.y;

        if (collides) {
          if (item.type === 'fox_ember') {
            eng.foxScore += 25;
            playClick();
            for (let p = 0; p < 8; p++) {
              eng.particles.push({
                x: item.x,
                y: item.y,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                color: '#FF9E00',
                life: 15,
                maxLife: 15,
              });
            }
            eng.items.splice(i, 1);
            continue;
          } else if (item.type === 'bird_feather') {
            eng.birdScore += 25;
            playBirdChirp();
            for (let p = 0; p < 8; p++) {
              eng.particles.push({
                x: item.x,
                y: item.y,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.5) * 5,
                color: '#00E5FF',
                life: 15,
                maxLife: 15,
              });
            }
            eng.items.splice(i, 1);
            continue;
          } else if (item.type === 'brick_hurdle') {
            // Player hit hurdle
            eng.foxScore = Math.max(0, eng.foxScore - 5);
            eng.items.splice(i, 1);
            continue;
          }
        }

        // Remove off-screen
        if (item.x < -60) {
          if (item.type === 'brick_hurdle') {
            // Player successfully leaped over the hurdle!
            eng.foxScore += 15;
          }
          eng.items.splice(i, 1);
        }
      }

      // Update particles
      for (let i = eng.particles.length - 1; i >= 0; i--) {
        const p = eng.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        if (p.life <= 0) {
          eng.particles.splice(i, 1);
        }
      }

      // ─── RENDER CANVAS FRAME ───────────────────────────────
      const W = canvas.width;
      const H = canvas.height;

      // 1. Sky & Parallax Stars
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, '#070A12');
      skyGrad.addColorStop(0.65, '#0F172A');
      skyGrad.addColorStop(1, '#1E1B4B');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Starry night speckles
      ctx.fillStyle = '#FFFFFF';
      for (let s = 0; s < 35; s++) {
        const sx = ((s * 47 - eng.distance * 0.15) % W + W) % W;
        const sy = (s * 29) % (H * 0.55);
        ctx.fillRect(sx, sy, 1.5, 1.5);
      }

      // 2. Far Skyline: Jahangirnagar Shaheed Minar silhouette
      ctx.fillStyle = '#111827';
      const smX = ((200 - eng.distance * 0.4) % (W + 200) + (W + 200)) % (W + 200) - 100;
      ctx.beginPath();
      ctx.moveTo(smX, eng.groundY + 30);
      ctx.lineTo(smX + 25, eng.groundY - 110);
      ctx.lineTo(smX + 50, eng.groundY + 30);
      ctx.fill();

      // Distant campus trees
      ctx.fillStyle = '#0F1D36';
      for (let t = 0; t < 12; t++) {
        const tx = ((t * 90 - eng.distance * 0.8) % (W + 100) + (W + 100)) % (W + 100) - 50;
        ctx.beginPath();
        ctx.arc(tx, eng.groundY + 20, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Lake Water & Red-Brick Pathway (Ground)
      ctx.fillStyle = '#07152D';
      ctx.fillRect(0, eng.groundY + 28, W, H - (eng.groundY + 28));

      // Red-brick pathway strip
      ctx.fillStyle = '#991B1B'; // Brick red
      ctx.fillRect(0, eng.groundY + 28, W, 8);

      // White/Yellow trail sprint markings (moving)
      ctx.fillStyle = '#F59E0B';
      const dashOffset = (eng.distance * 8) % 40;
      for (let d = -40; d < W + 40; d += 40) {
        ctx.fillRect(d - dashOffset, eng.groundY + 30, 20, 4);
      }

      // 4. Render Items & Obstacles
      eng.items.forEach((item) => {
        if (item.type === 'fox_ember') {
          // Glowing Fox Ember
          ctx.save();
          ctx.shadowColor = '#FF9E00';
          ctx.shadowBlur = 12;
          ctx.fillStyle = '#FF9E00';
          ctx.beginPath();
          ctx.arc(item.x + 11, item.y + 11, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(item.x + 11, item.y + 11, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '12px sans-serif';
          ctx.fillText('🦊', item.x + 4, item.y + 15);
          ctx.restore();
        } else if (item.type === 'bird_feather') {
          // Glowing Feather Ring
          ctx.save();
          ctx.shadowColor = '#00E5FF';
          ctx.shadowBlur = 14;
          ctx.strokeStyle = '#00E5FF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(item.x + 13, item.y + 13, 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.font = '14px sans-serif';
          ctx.fillText('🪶', item.x + 5, item.y + 18);
          ctx.restore();
        } else if (item.type === 'brick_hurdle') {
          // Hurdle obstacle
          ctx.fillStyle = '#DC2626';
          ctx.fillRect(item.x, item.y, item.width, item.height);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(item.x + 2, item.y + 4, item.width - 4, 3);
          ctx.fillRect(item.x + 2, item.y + 14, item.width - 4, 3);
        }
      });

      // 5. Render Particles
      eng.particles.forEach((p) => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // 6. Render Player Spirit Avatar
      ctx.save();
      const px = eng.player.x;
      const py = eng.player.y;

      if (eng.player.isGliding) {
        // Migratory Bird Form (Soaring with Wings)
        ctx.shadowColor = '#00E5FF';
        ctx.shadowBlur = 20;

        ctx.fillStyle = '#00E5FF';
        ctx.beginPath();
        ctx.arc(px + 16, py + 16, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.moveTo(px - 6, py + 16);
        ctx.lineTo(px + 16, py - 6);
        ctx.lineTo(px + 38, py + 16);
        ctx.lineTo(px + 16, py + 12);
        ctx.closePath();
        ctx.fill();

        ctx.font = '16px sans-serif';
        ctx.fillText('🦅', px + 7, py + 22);
      } else {
        // Golden Fox Form (Ground Sprinter)
        ctx.shadowColor = '#FF9E00';
        ctx.shadowBlur = 18;

        ctx.fillStyle = '#FF9E00';
        ctx.beginPath();
        ctx.arc(px + 16, py + 16, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF2A85';
        ctx.beginPath();
        ctx.arc(px - 4, py + 20, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = '16px sans-serif';
        ctx.fillText('🦊', px + 7, py + 22);
      }
      ctx.restore();

      // 7. On-Canvas Distance Progress Ticker
      const progressPercent = Math.min(100, Math.round((eng.distance / eng.maxDistance) * 100));
      ctx.fillStyle = 'rgba(11, 15, 25, 0.75)';
      ctx.fillRect(16, 14, W - 32, 28);
      ctx.strokeStyle = '#2A3655';
      ctx.strokeRect(16, 14, W - 32, 28);

      ctx.fillStyle = '#00E5FF';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(
        `COURSE: ${Math.round(eng.distance)}m / ${eng.maxDistance}m (${progressPercent}%)`,
        26,
        32
      );

      ctx.fillStyle = '#FF9E00';
      ctx.fillText(`🦊 FOX: ${eng.foxScore} PTS`, W - 220, 32);
      ctx.fillStyle = '#00E5FF';
      ctx.fillText(`🦅 BIRD: ${eng.birdScore} PTS`, W - 110, 32);

      animFrameId.current = requestAnimationFrame(loop);
    };

    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, [gameState]);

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
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#121829] border border-[#00E5FF]/40 text-xs font-mono text-[#00E5FF] mb-3 shadow-[0_0_15px_rgba(0,229,255,0.15)]">
            <Gamepad2 className="w-3.5 h-3.5 text-[#FF9E00]" />
            <span>PLAYABLE CAMPUS GAME // SPIRIT TRIAL</span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-5xl text-white">
            CHOOSE YOUR <span className="text-neon-sunset">SPIRIT CLASS</span>
          </h2>
          <p className="mt-2 text-sm text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Sprint the JU campus trails and soar over the lake! Collect ground embers and jump hurdles to awaken the <strong>Golden Fox</strong>, or glide through thermal rings to claim the <strong>Migratory Bird</strong>.
          </p>

          {/* Mode Switch Tabs */}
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
              <span>PLAY SPIRIT RUN GAME</span>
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
              <span>VIEW BOTH SPIRIT CLASSES</span>
            </button>
          </div>
        </div>

        {/* ─── TAB 1: PLAYABLE CANVAS GAME ─── */}
        {activeTab === 'game' && (
          <div className="max-w-4xl mx-auto">
            {/* Game Canvas Container */}
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#2A3655] bg-[#070A12] shadow-[0_0_50px_rgba(0,229,255,0.15)] group">
              {/* Canvas viewport */}
              <canvas
                ref={canvasRef}
                width={800}
                height={320}
                className="w-full h-[280px] sm:h-[340px] block cursor-pointer select-none touch-none"
                onMouseDown={handleJumpPress}
                onMouseUp={handleJumpRelease}
                onTouchStart={(e) => {
                  e.preventDefault();
                  handleJumpPress();
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  handleJumpRelease();
                }}
              />

              {/* OVERLAY: READY STATE */}
              {gameState === 'ready' && (
                <div className="absolute inset-0 bg-[#0B0F19]/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
                  <div className="flex items-center gap-3 text-4xl sm:text-5xl mb-3 animate-bounce">
                    <span>🦊</span>
                    <span className="text-2xl text-slate-500 font-mono">VS</span>
                    <span>🦅</span>
                  </div>

                  <h3 className="font-display font-black text-2xl sm:text-3xl text-white mb-2">
                    JU CAMPUS SPIRIT RUN
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-300 max-w-md mb-6 leading-relaxed">
                    A 30-second dash from <strong>Shaheed Minar</strong> to <strong>Muktomoncho</strong>. Your physical agility and soaring choices will calibrate your true wildlife spirit!
                  </p>

                  {/* Visual Controls Guide */}
                  <div className="grid grid-cols-2 gap-3 max-w-md w-full mb-6 text-xs font-mono">
                    <div className="p-3 rounded-xl bg-[#121829] border border-[#FF9E00]/40 text-left">
                      <div className="text-[#FF9E00] font-bold flex items-center gap-1.5 mb-1">
                        <span>🦊 GROUND PATH</span>
                      </div>
                      <div className="text-slate-300 text-[11px]">
                        <strong>Tap / Space</strong> to jump hurdles & collect Fox Embers!
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-[#121829] border border-[#00E5FF]/40 text-left">
                      <div className="text-[#00E5FF] font-bold flex items-center gap-1.5 mb-1">
                        <span>🦅 AIR GLIDE</span>
                      </div>
                      <div className="text-slate-300 text-[11px]">
                        <strong>Hold / Up Arrow</strong> to catch wind currents & feathers!
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={startGame}
                    className="px-8 py-3.5 rounded-xl font-display font-black text-sm text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_30px_rgba(0,229,255,0.5)] flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-[#0B0F19]" />
                    <span>START RUN TRIAL</span>
                  </button>
                </div>
              )}

              {/* OVERLAY: ACTIVE PLAYING CONTROLS HUD FOR MOBILE */}
              {gameState === 'playing' && (
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none sm:hidden">
                  <div className="text-[10px] font-mono text-slate-300 bg-[#0B0F19]/80 px-2 py-1 rounded backdrop-blur-sm">
                    Tap anywhere to Jump / Hold to Glide
                  </div>
                </div>
              )}

              {/* OVERLAY: RESULT STATE */}
              {gameState === 'result' && gameResult && (
                <div className="absolute inset-0 bg-[#0B0F19]/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-20 overflow-y-auto">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#182035] border border-white/20 text-xs font-mono text-[#FF9E00] mb-2">
                    <Trophy className="w-3.5 h-3.5" />
                    <span>TRIAL COMPLETE // FINISH LINE CROSSED!</span>
                  </div>

                  <div className="text-5xl sm:text-6xl my-1 animate-pulse">
                    {gameResult === 'Pathfinder Fox' ? '🦊' : '🦅'}
                  </div>

                  <h3 className="font-display font-black text-2xl sm:text-4xl text-white">
                    {gameResult === 'Pathfinder Fox' ? 'THE GOLDEN FOX' : 'THE MIGRATORY BIRD'}
                  </h3>

                  <div
                    className={`text-xs sm:text-sm font-mono font-bold tracking-wider mt-1 ${
                      gameResult === 'Pathfinder Fox' ? 'text-[#FF9E00]' : 'text-[#00E5FF]'
                    }`}
                  >
                    {gameResult === 'Pathfinder Fox'
                      ? 'GROUND NAVIGATOR // TRAIL MASTER'
                      : 'AERIAL STRATEGIST // SKYWATCHER CIPHER'}
                  </div>

                  <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
                    {gameResult === 'Pathfinder Fox'
                      ? 'You dominated the red-brick switchbacks with raw ground acceleration, sharp obstacle leaps, and relentless trail instincts.'
                      : 'You navigated the open skies with high-altitude thermal glides, effortless flow conservation, and precision aerial perspective.'}
                  </p>

                  {/* Performance Breakdown Ledger */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg w-full text-xs font-mono">
                    <div className="p-2.5 rounded-xl bg-[#121829] border border-[#2A3655]">
                      <span className="text-slate-400 text-[10px] block">DISTANCE</span>
                      <span className="font-bold text-white">500m (JU Loop)</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#121829] border border-[#FF9E00]/40">
                      <span className="text-[#FF9E00] text-[10px] block">FOX SCORE</span>
                      <span className="font-bold text-white">{gameStats.foxScore} PTS</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#121829] border border-[#00E5FF]/40">
                      <span className="text-[#00E5FF] text-[10px] block">BIRD SCORE</span>
                      <span className="font-bold text-white">{gameStats.birdScore} PTS</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#121829] border border-[#2A3655]">
                      <span className="text-slate-400 text-[10px] block">TOTAL JUMPS</span>
                      <span className="font-bold text-white">{gameStats.jumps} Jumps</span>
                    </div>
                  </div>

                  {/* Call to Actions */}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
                    <button
                      type="button"
                      onClick={handleRegisterWithClass}
                      className="flex-1 py-3.5 px-5 rounded-xl font-display font-black text-xs sm:text-sm text-[#0B0F19] bg-gradient-to-r from-[#00E5FF] via-[#FF9E00] to-[#FF2A85] hover:opacity-95 shadow-[0_0_25px_rgba(0,229,255,0.4)] flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <span>CLAIM CLASS & REGISTER NOW</span>
                      <ArrowRight className="w-4 h-4 text-[#0B0F19]" />
                    </button>

                    <button
                      type="button"
                      onClick={startGame}
                      className="py-3 px-4 rounded-xl font-mono text-xs text-slate-300 bg-[#121829] border border-[#2A3655] hover:text-white hover:border-slate-400 flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>PLAY AGAIN</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Arcade HUD Controls Hint */}
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#0e1424] border border-[#2A3655] text-xs font-mono text-slate-300">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#182035] text-[#FF9E00] font-bold border border-[#2A3655]">
                  SPACE / TAP
                </span>
                <span>= Jump Obstacles & Collect Fox Runes</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#182035] text-[#00E5FF] font-bold border border-[#2A3655]">
                  HOLD / ARROW UP
                </span>
                <span>= Soar Through Sky Rings & Feathers</span>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: DUAL CLASS DOSSIERS (SIDE BY SIDE CARDS) ─── */}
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
                  onClick={() => {
                    playLevelUp();
                    setSelectedAvatar('Pathfinder Fox');
                  }}
                  className={`w-full py-3.5 rounded-xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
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
                  onClick={() => {
                    playBirdChirp();
                    setSelectedAvatar('Skywatcher Bird');
                  }}
                  className={`w-full py-3.5 rounded-xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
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
export default CampusMascots;
