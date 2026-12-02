import React, { useEffect, useRef } from 'react';
import { useQuest } from '../../context/QuestContext';

const THEME_CONFIG = {
  fox: {
    sparkColors: ['#FF9E00', '#F97316', '#FACC15', '#FB923C', '#FF5722', '#FFF7ED'],
    flameColors: ['#FF9E00', '#F97316', '#EA580C', '#FDBA74', '#FDE047'],
    smokeRgba: '255, 138, 28',
    coreRgba: '255, 224, 102',
    ringColor: '#FF9E00',
    glowShadow: 'drop-shadow(0 0 8px rgba(255, 158, 0, 0.75))',
  },
  bird: {
    sparkColors: ['#00E5FF', '#38BDF8', '#0EA5E9', '#7DD3FC', '#22D3EE', '#F0F9FF'],
    flameColors: ['#00E5FF', '#38BDF8', '#0284C7', '#67E8F9', '#BAE6FD'],
    smokeRgba: '0, 200, 255',
    coreRgba: '186, 242, 255',
    ringColor: '#00E5FF',
    glowShadow: 'drop-shadow(0 0 8px rgba(0, 229, 255, 0.75))',
  },
};

/**
 * Custom Fox Cursor SVG — pointy snout/ear oriented at top-left (1, 1) click hotspot
 */
const FoxCursorSvg = () => (
  <svg
    width="34"
    height="34"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="foxHeadGrad" x1="2" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FDE047" />
        <stop offset="45%" stopColor="#FF9E00" />
        <stop offset="100%" stopColor="#EA580C" />
      </linearGradient>
      <linearGradient id="foxEarGrad" x1="6" y1="2" x2="26" y2="20" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FB923C" />
        <stop offset="100%" stopColor="#C2410C" />
      </linearGradient>
    </defs>
    {/* Back / right ear */}
    <path
      d="M17 9L28 3.5L26.5 16L17 9Z"
      fill="url(#foxEarGrad)"
      stroke="#FFF7ED"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Main origami fox head & left ear aiming at hotspot (2,2) */}
    <path
      d="M2.5 2.5L19.5 7.5L29 19L23.5 29.5L11.5 23.5L7 14L2.5 2.5Z"
      fill="url(#foxHeadGrad)"
      stroke="#FFF7ED"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    {/* Crisp white cheek & muzzle trim */}
    <path
      d="M11.5 23.5L23.5 29.5L27.5 22L18 19.5L11.5 23.5Z"
      fill="#FFF7ED"
      fillOpacity="0.92"
    />
    {/* Inner ear accent */}
    <path d="M21 8.2L26 5.8L24.8 12.2L21 8.2Z" fill="#0B0F19" fillOpacity="0.7" />
    {/* Nose tip highlight */}
    <circle cx="3" cy="3" r="1.6" fill="#FFFFFF" />
    {/* Eye */}
    <path
      d="M14.2 14.5L17.6 15.8L15.4 17.6L14.2 14.5Z"
      fill="#0B0F19"
    />
    <circle cx="15.8" cy="15.7" r="0.6" fill="#FDE047" />
  </svg>
);

/**
 * Custom Migratory Bird Cursor SVG — sharp beak oriented at top-left (1, 1) click hotspot
 */
const BirdCursorSvg = () => (
  <svg
    width="36"
    height="36"
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="birdWingGrad" x1="2" y1="2" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#BAE6FD" />
        <stop offset="40%" stopColor="#00E5FF" />
        <stop offset="100%" stopColor="#0284C7" />
      </linearGradient>
      <linearGradient id="birdTailGrad" x1="12" y1="14" x2="32" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
    </defs>
    {/* Swept upper wing */}
    <path
      d="M11 9.5L28 4L22.5 16L11 9.5Z"
      fill="url(#birdTailGrad)"
      stroke="#E0F2FE"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Main aerodynamic bird silhouette aiming beak at hotspot (2,2) */}
    <path
      d="M2.2 2.2L15.5 7.5L26 16.5L31.5 28.5L19 24L13.5 31L11.5 19.5L6.5 11.5L2.2 2.2Z"
      fill="url(#birdWingGrad)"
      stroke="#F0F9FF"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    {/* Crisp icy feather breast accent */}
    <path
      d="M11.5 19.5L13.5 27.5L18.2 22L24.5 23.5L17.5 16.5L11.5 19.5Z"
      fill="#F0F9FF"
      fillOpacity="0.9"
    />
    {/* Beak tip highlight */}
    <circle cx="2.8" cy="2.8" r="1.5" fill="#FFFFFF" />
    {/* Eye */}
    <circle cx="11.2" cy="10.2" r="1.5" fill="#0B0F19" />
    <circle cx="10.8" cy="9.8" r="0.55" fill="#00E5FF" />
  </svg>
);

export const WildlifeCursorEffects = () => {
  const quest = useQuest();
  const selectedAvatar = quest?.selectedAvatar || 'Pathfinder Fox';
  const spiritKey = selectedAvatar === 'Skywatcher Bird' ? 'bird' : 'fox';

  const canvasRef = useRef(null);
  const cursorWrapperRef = useRef(null);
  const cursorInnerRef = useRef(null);
  const spiritRef = useRef(spiritKey);

  // Keep latest spirit in ref so RAF & event handlers always use up-to-date palette
  useEffect(() => {
    spiritRef.current = spiritKey;
  }, [spiritKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const finePointerQuery = window.matchMedia('(any-pointer: fine), (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isFinePointer = finePointerQuery.matches;
    let prefersReducedMotion = reducedMotionQuery.matches;

    const updateBodyCursorClass = (active) => {
      if (active && isFinePointer) {
        document.body.classList.add('wildlife-custom-cursor');
      } else {
        document.body.classList.remove('wildlife-custom-cursor');
      }
    };

    updateBodyCursorClass(isFinePointer);

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const particles = [];
    const MAX_PARTICLES = 180;

    const pointer = {
      x: -100,
      y: -100,
      lastTrailX: -100,
      lastTrailY: -100,
      visible: false,
      hoveringInteractive: false,
      pressed: false,
    };

    const pickColor = (arr) => arr[Math.floor(Math.random() * arr.length)];

    const pushParticle = (p) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(p);
    };

    const spawnTrailEmber = (x, y, vxMove, vyMove) => {
      if (prefersReducedMotion) return;
      const theme = THEME_CONFIG[spiritRef.current];

      // Subtle rising flame ember
      pushParticle({
        kind: 'flame',
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: -vxMove * 0.08 + (Math.random() - 0.5) * 0.7,
        vy: -vyMove * 0.08 - (0.45 + Math.random() * 1.1),
        size: 2.2 + Math.random() * 3.4,
        alpha: 0.75,
        life: 0,
        maxLife: 24 + Math.random() * 16,
        color: pickColor(theme.flameColors),
      });

      // Soft atmospheric smoke / mist puff
      if (Math.random() < 0.55) {
        pushParticle({
          kind: 'smoke',
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -(0.3 + Math.random() * 0.75),
          size: 5 + Math.random() * 6,
          alpha: 0.24,
          life: 0,
          maxLife: 34 + Math.random() * 18,
          rgb: theme.smokeRgba,
        });
      }
    };

    const spawnClickBurst = (x, y) => {
      const theme = THEME_CONFIG[spiritRef.current];
      const sparkCount = prefersReducedMotion ? 5 : 12;
      const burstCount = prefersReducedMotion ? 6 : 16;

      // 1. Expanding pulse ring
      pushParticle({
        kind: 'ring',
        x,
        y,
        radius: 4,
        maxRadius: prefersReducedMotion ? 26 : 44,
        alpha: 0.85,
        life: 0,
        maxLife: 24,
        color: theme.ringColor,
      });

      // 2. Crisp directional Click Sparks (lines)
      for (let i = 0; i < sparkCount; i += 1) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        const speed = 3.2 + Math.random() * 4.8;
        pushParticle({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          length: 6 + Math.random() * 8,
          alpha: 1,
          life: 0,
          maxLife: 18 + Math.random() * 10,
          color: pickColor(theme.sparkColors),
        });
      }

      // 3. Glowing Particle Burst / Flame embers
      for (let i = 0; i < burstCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * 3.8;
        pushParticle({
          kind: 'flame',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 2.2 + Math.random() * 3.8,
          alpha: 0.95,
          life: 0,
          maxLife: 24 + Math.random() * 20,
          color: pickColor(theme.sparkColors),
        });
      }
    };

    const isInteractiveElement = (target) => {
      if (!target || typeof target.closest !== 'function') return false;
      return Boolean(
        target.closest(
          'a, button, input, textarea, select, [role="button"], label, summary, .cursor-pointer'
        )
      );
    };

    const syncCursorStyle = () => {
      const wrapper = cursorWrapperRef.current;
      const inner = cursorInnerRef.current;
      if (!wrapper || !inner) return;

      if (!isFinePointer || !pointer.visible) {
        wrapper.style.opacity = '0';
        return;
      }

      wrapper.style.opacity = '1';
      wrapper.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;

      const scale = pointer.pressed ? 0.86 : pointer.hoveringInteractive ? 1.16 : 1;
      const rotate = pointer.pressed ? -8 : pointer.hoveringInteractive ? -4 : 0;
      inner.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') {
        isFinePointer = false;
        pointer.visible = false;
        updateBodyCursorClass(false);
        syncCursorStyle();
        return;
      }

      isFinePointer = true;
      updateBodyCursorClass(true);
      const x = e.clientX;
      const y = e.clientY;
      const dx = pointer.lastTrailX < 0 ? 0 : x - pointer.lastTrailX;
      const dy = pointer.lastTrailY < 0 ? 0 : y - pointer.lastTrailY;
      const dist = Math.hypot(dx, dy);

      pointer.x = x;
      pointer.y = y;
      pointer.visible = true;
      pointer.hoveringInteractive = isInteractiveElement(e.target);

      // Emit flame/smoke wisps along cursor path based on movement distance
      if (dist >= 6) {
        const steps = Math.min(Math.floor(dist / 10), 4);
        for (let s = 0; s <= steps; s += 1) {
          const t = steps === 0 ? 1 : s / steps;
          spawnTrailEmber(
            pointer.lastTrailX + dx * t,
            pointer.lastTrailY + dy * t,
            dx * 0.25,
            dy * 0.25
          );
        }
        pointer.lastTrailX = x;
        pointer.lastTrailY = y;
      } else if (pointer.lastTrailX < 0) {
        pointer.lastTrailX = x;
        pointer.lastTrailY = y;
      }

      syncCursorStyle();
    };

    const handlePointerDown = (e) => {
      if (e.pointerType !== 'touch') {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.visible = true;
        pointer.pressed = true;
        syncCursorStyle();
      }
      spawnClickBurst(e.clientX, e.clientY);
    };

    const handlePointerUp = () => {
      if (pointer.pressed) {
        pointer.pressed = false;
        syncCursorStyle();
      }
    };

    const handleWindowLeave = () => {
      pointer.visible = false;
      pointer.pressed = false;
      pointer.lastTrailX = -100;
      pointer.lastTrailY = -100;
      syncCursorStyle();
    };

    const handleFinePointerChange = (event) => {
      isFinePointer = event.matches;
      updateBodyCursorClass(isFinePointer);
      if (!isFinePointer) {
        pointer.visible = false;
      }
      syncCursorStyle();
    };

    const handleReducedMotionChange = (event) => {
      prefersReducedMotion = event.matches;
    };

    let rafId = null;
    const renderFrame = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fade = 1 - progress;

        if (p.kind === 'smoke') {
          p.x += p.vx + Math.sin(p.life * 0.18) * 0.25;
          p.y += p.vy;
          p.size += 0.35;

          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(${p.rgb}, ${(p.alpha * fade).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${p.rgb}, 0)`);

          ctx.save();
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'flame') {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96;
          p.vy = p.vy * 0.96 - 0.025;
          const r = Math.max(0.4, p.size * (1 - progress * 0.72));

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * fade;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === 'spark') {
          const prevX = p.x;
          const prevY = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.9;
          p.vy *= 0.9;

          const speed = Math.hypot(p.vx, p.vy) || 1;
          const tailX = prevX - (p.vx / speed) * p.length * fade;
          const tailY = prevY - (p.vy / speed) * p.length * fade;

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * fade;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2.1 * fade + 0.5;
          ctx.lineCap = 'round';
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        } else if (p.kind === 'ring') {
          const curRadius = p.radius + (p.maxRadius - p.radius) * (1 - Math.pow(1 - progress, 2));
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * fade * 0.65;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.8 * fade + 0.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, curRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { capture: true, passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('pointerup', handlePointerUp, { capture: true, passive: true });
    document.addEventListener('mouseleave', handleWindowLeave);
    window.addEventListener('blur', handleWindowLeave);
    finePointerQuery.addEventListener?.('change', handleFinePointerChange);
    reducedMotionQuery.addEventListener?.('change', handleReducedMotionChange);

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      updateBodyCursorClass(false);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove, true);
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('pointerup', handlePointerUp, true);
      document.removeEventListener('mouseleave', handleWindowLeave);
      window.removeEventListener('blur', handleWindowLeave);
      finePointerQuery.removeEventListener?.('change', handleFinePointerChange);
      reducedMotionQuery.removeEventListener?.('change', handleReducedMotionChange);
    };
  }, []);

  const theme = THEME_CONFIG[spiritKey];

  return (
    <>
      {/* Full-viewport Interactive Smoke/Flame + Click Spark Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="no-print fixed inset-0 pointer-events-none z-[9998]"
      />

      {/* Custom Fox / Migratory Bird Cursor */}
      <div
        ref={cursorWrapperRef}
        aria-hidden="true"
        style={{
          opacity: 0,
          transform: 'translate3d(-100px, -100px, 0)',
          transition: 'opacity 140ms ease',
        }}
        className="no-print fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform"
      >
        <div
          ref={cursorInnerRef}
          style={{
            filter: theme.glowShadow,
            transformOrigin: '2px 2px',
            transition: 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {spiritKey === 'bird' ? <BirdCursorSvg /> : <FoxCursorSvg />}
        </div>
      </div>
    </>
  );
};
