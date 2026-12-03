import React, { useEffect, useRef, useState } from 'react';
import { useQuest } from '../../context/QuestContext';

const THEME_CONFIG = {
  fox: {
    sparkColors: ['#FF9E00', '#F97316', '#FACC15', '#FB923C', '#FF5722', '#FFF7ED'],
    flameColors: ['#FF9E00', '#F97316', '#EA580C', '#FDBA74', '#FDE047'],
    smokeRgba: '255, 138, 28',
    ringColor: '#FF9E00',
    glowShadow: 'drop-shadow(0 0 6px rgba(255, 158, 0, 0.7))',
  },
  bird: {
    sparkColors: ['#00E5FF', '#38BDF8', '#0EA5E9', '#7DD3FC', '#22D3EE', '#F0F9FF'],
    flameColors: ['#00E5FF', '#38BDF8', '#0284C7', '#67E8F9', '#BAE6FD'],
    smokeRgba: '0, 200, 255',
    ringColor: '#00E5FF',
    glowShadow: 'drop-shadow(0 0 6px rgba(0, 229, 255, 0.7))',
  },
};

const DESKTOP_MEDIA_QUERY = '(hover: hover) and (pointer: fine)';
const MIN_DESKTOP_WIDTH = 768;

const checkIsDesktopDevice = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches && window.innerWidth >= MIN_DESKTOP_WIDTH;
};

/**
 * Custom Fox Cursor SVG — pointy snout/ear oriented at top-left (2, 2) click hotspot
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
    <path
      d="M17 9L28 3.5L26.5 16L17 9Z"
      fill="url(#foxEarGrad)"
      stroke="#FFF7ED"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M2.5 2.5L19.5 7.5L29 19L23.5 29.5L11.5 23.5L7 14L2.5 2.5Z"
      fill="url(#foxHeadGrad)"
      stroke="#FFF7ED"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path
      d="M11.5 23.5L23.5 29.5L27.5 22L18 19.5L11.5 23.5Z"
      fill="#FFF7ED"
      fillOpacity="0.92"
    />
    <path d="M21 8.2L26 5.8L24.8 12.2L21 8.2Z" fill="#0B0F19" fillOpacity="0.7" />
    <circle cx="3" cy="3" r="1.6" fill="#FFFFFF" />
    <path d="M14.2 14.5L17.6 15.8L15.4 17.6L14.2 14.5Z" fill="#0B0F19" />
    <circle cx="15.8" cy="15.7" r="0.6" fill="#FDE047" />
  </svg>
);

/**
 * Custom Migratory Bird Cursor SVG — sharp beak oriented at top-left (2, 2) click hotspot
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
    <path
      d="M11 9.5L28 4L22.5 16L11 9.5Z"
      fill="url(#birdTailGrad)"
      stroke="#E0F2FE"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M2.2 2.2L15.5 7.5L26 16.5L31.5 28.5L19 24L13.5 31L11.5 19.5L6.5 11.5L2.2 2.2Z"
      fill="url(#birdWingGrad)"
      stroke="#F0F9FF"
      strokeWidth="1.35"
      strokeLinejoin="round"
    />
    <path
      d="M11.5 19.5L13.5 27.5L18.2 22L24.5 23.5L17.5 16.5L11.5 19.5Z"
      fill="#F0F9FF"
      fillOpacity="0.9"
    />
    <circle cx="2.8" cy="2.8" r="1.5" fill="#FFFFFF" />
    <circle cx="11.2" cy="10.2" r="1.5" fill="#0B0F19" />
    <circle cx="10.8" cy="9.8" r="0.55" fill="#00E5FF" />
  </svg>
);

export const WildlifeCursorEffects = () => {
  const quest = useQuest();
  const selectedAvatar = quest?.selectedAvatar || 'Pathfinder Fox';
  const spiritKey = selectedAvatar === 'Skywatcher Bird' ? 'bird' : 'fox';

  const [isDesktop, setIsDesktop] = useState(checkIsDesktopDevice);
  const canvasRef = useRef(null);
  const cursorWrapperRef = useRef(null);
  const cursorInnerRef = useRef(null);
  const spiritRef = useRef(spiritKey);

  useEffect(() => {
    spiritRef.current = spiritKey;
  }, [spiritKey]);

  // Monitor viewport / pointer capability so mobile/phone screens never mount cursor or canvas
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const updateDeviceFlag = () => {
      setIsDesktop(mediaQuery.matches && window.innerWidth >= MIN_DESKTOP_WIDTH);
    };

    updateDeviceFlag();
    mediaQuery.addEventListener?.('change', updateDeviceFlag);
    window.addEventListener('resize', updateDeviceFlag, { passive: true });

    return () => {
      mediaQuery.removeEventListener?.('change', updateDeviceFlag);
      window.removeEventListener('resize', updateDeviceFlag);
    };
  }, []);

  useEffect(() => {
    if (!isDesktop || typeof window === 'undefined') {
      document.body.classList.remove('wildlife-custom-cursor');
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    document.body.classList.add('wildlife-custom-cursor');

    let viewportW = window.innerWidth;
    let viewportH = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resizeCanvas = () => {
      viewportW = window.innerWidth;
      viewportH = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(viewportW * dpr);
      canvas.height = Math.floor(viewportH * dpr);
      canvas.style.width = `${viewportW}px`;
      canvas.style.height = `${viewportH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const particles = [];
    const MAX_PARTICLES = 80;
    let rafId = null;

    const pointer = {
      x: -100,
      y: -100,
      lastTrailX: -100,
      lastTrailY: -100,
      visible: false,
      hoveringInteractive: false,
      pressed: false,
      lastTarget: null,
    };

    const pickColor = (arr) => arr[Math.floor(Math.random() * arr.length)];

    const pushParticle = (p) => {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(p);
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, viewportW, viewportH);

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
          p.x += p.vx + Math.sin(p.life * 0.16) * 0.2;
          p.y += p.vy;
          p.size += 0.3;

          // Lightweight dual-circle soft puff (no expensive per-frame gradient or shadowBlur)
          ctx.globalCompositeOperation = 'source-over';
          ctx.fillStyle = `rgba(${p.rgb}, ${(p.alpha * fade * 0.45).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${p.rgb}, ${(p.alpha * fade * 0.7).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'flame') {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.95;
          p.vy = p.vy * 0.95 - 0.025;
          const r = Math.max(0.5, p.size * (1 - progress * 0.7));

          ctx.globalCompositeOperation = 'lighter';
          // Outer soft halo
          ctx.globalAlpha = p.alpha * fade * 0.3;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 2.1, 0, Math.PI * 2);
          ctx.fill();

          // Bright ember core
          ctx.globalAlpha = p.alpha * fade;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'spark') {
          const prevX = p.x;
          const prevY = p.y;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.89;
          p.vy *= 0.89;

          const speed = Math.hypot(p.vx, p.vy) || 1;
          const tailX = prevX - (p.vx / speed) * p.length * fade;
          const tailY = prevY - (p.vy / speed) * p.length * fade;

          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * fade;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2 * fade + 0.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        } else if (p.kind === 'ring') {
          const curRadius = p.radius + (p.maxRadius - p.radius) * (1 - Math.pow(1 - progress, 2));
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = p.alpha * fade * 0.6;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.6 * fade + 0.4;
          ctx.beginPath();
          ctx.arc(p.x, p.y, curRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      // Stop RAF immediately when no particles remain so idle CPU/GPU overhead is 0%
      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    };

    const scheduleRender = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const spawnTrailEmber = (x, y, vxMove, vyMove) => {
      if (prefersReducedMotion) return;
      const theme = THEME_CONFIG[spiritRef.current];

      pushParticle({
        kind: 'flame',
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: -vxMove * 0.08 + (Math.random() - 0.5) * 0.65,
        vy: -vyMove * 0.08 - (0.45 + Math.random() * 1.0),
        size: 2.0 + Math.random() * 3.0,
        alpha: 0.78,
        life: 0,
        maxLife: 20 + Math.random() * 14,
        color: pickColor(theme.flameColors),
      });

      if (Math.random() < 0.45) {
        pushParticle({
          kind: 'smoke',
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 0.4,
          vy: -(0.3 + Math.random() * 0.65),
          size: 4.5 + Math.random() * 5,
          alpha: 0.25,
          life: 0,
          maxLife: 26 + Math.random() * 14,
          rgb: theme.smokeRgba,
        });
      }

      scheduleRender();
    };

    const spawnClickBurst = (x, y) => {
      const theme = THEME_CONFIG[spiritRef.current];
      const sparkCount = prefersReducedMotion ? 5 : 10;
      const burstCount = prefersReducedMotion ? 5 : 14;

      pushParticle({
        kind: 'ring',
        x,
        y,
        radius: 4,
        maxRadius: prefersReducedMotion ? 24 : 42,
        alpha: 0.85,
        life: 0,
        maxLife: 20,
        color: theme.ringColor,
      });

      for (let i = 0; i < sparkCount; i += 1) {
        const angle = (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.35;
        const speed = 3.2 + Math.random() * 4.5;
        pushParticle({
          kind: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          length: 6 + Math.random() * 7,
          alpha: 1,
          life: 0,
          maxLife: 16 + Math.random() * 8,
          color: pickColor(theme.sparkColors),
        });
      }

      for (let i = 0; i < burstCount; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * 3.5;
        pushParticle({
          kind: 'flame',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          size: 2.0 + Math.random() * 3.4,
          alpha: 0.95,
          life: 0,
          maxLife: 20 + Math.random() * 16,
          color: pickColor(theme.sparkColors),
        });
      }

      scheduleRender();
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

      if (!pointer.visible) {
        wrapper.style.opacity = '0';
        return;
      }

      wrapper.style.opacity = '1';
      wrapper.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;

      const scale = pointer.pressed ? 0.86 : pointer.hoveringInteractive ? 1.15 : 1;
      const rotate = pointer.pressed ? -8 : pointer.hoveringInteractive ? -4 : 0;
      inner.style.transform = `scale(${scale}) rotate(${rotate}deg)`;
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch') {
        pointer.visible = false;
        document.body.classList.remove('wildlife-custom-cursor');
        syncCursorStyle();
        return;
      }

      const x = e.clientX;
      const y = e.clientY;
      const dx = pointer.lastTrailX < 0 ? 0 : x - pointer.lastTrailX;
      const dy = pointer.lastTrailY < 0 ? 0 : y - pointer.lastTrailY;
      const dist = Math.hypot(dx, dy);

      pointer.x = x;
      pointer.y = y;
      pointer.visible = true;

      if (e.target !== pointer.lastTarget) {
        pointer.lastTarget = e.target;
        pointer.hoveringInteractive = isInteractiveElement(e.target);
      }

      if (dist >= 10) {
        const steps = Math.min(Math.floor(dist / 14), 3);
        for (let s = 0; s <= steps; s += 1) {
          const t = steps === 0 ? 1 : s / steps;
          spawnTrailEmber(
            pointer.lastTrailX + dx * t,
            pointer.lastTrailY + dy * t,
            dx * 0.22,
            dy * 0.22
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
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.visible = true;
      pointer.pressed = true;
      syncCursorStyle();
      spawnClickBurst(e.clientX, e.clientY);
    };

    const handlePointerUp = (e) => {
      if (e.pointerType === 'touch') return;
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
      pointer.lastTarget = null;
      syncCursorStyle();
    };

    const handleReducedMotionChange = (event) => {
      prefersReducedMotion = event.matches;
    };

    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { capture: true, passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true });
    window.addEventListener('pointerup', handlePointerUp, { capture: true, passive: true });
    document.addEventListener('mouseleave', handleWindowLeave);
    window.addEventListener('blur', handleWindowLeave);
    reducedMotionQuery.addEventListener?.('change', handleReducedMotionChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.body.classList.remove('wildlife-custom-cursor');
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove, true);
      window.removeEventListener('pointerdown', handlePointerDown, true);
      window.removeEventListener('pointerup', handlePointerUp, true);
      document.removeEventListener('mouseleave', handleWindowLeave);
      window.removeEventListener('blur', handleWindowLeave);
      reducedMotionQuery.removeEventListener?.('change', handleReducedMotionChange);
    };
  }, [isDesktop]);

  if (!isDesktop) {
    return null;
  }

  const theme = THEME_CONFIG[spiritKey];

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="no-print fixed inset-0 pointer-events-none z-[9998]"
      />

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
