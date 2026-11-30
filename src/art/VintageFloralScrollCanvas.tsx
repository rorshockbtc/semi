'use client';

import React, { useEffect, useRef } from 'react';
import { useAmbientMotion } from '@/context/AmbientMotionContext';

type SpecimenKind =
  | 'california-poppy'
  | 'chamomile'
  | 'cosmos'
  | 'marigold'
  | 'yarrow'
  | 'lavender';

interface UniqueSpecimen {
  kind: SpecimenKind;
  side: 'left' | 'right';
  xRatio: number;
  anchorY: number; // viewport Y ratio when centered
  revealStart: number; // 0..1 scroll progress where stem begins drawing
  revealEnd: number; // 0..1 scroll progress where flower reaches full bloom
  size: number;
  stemLen: number;
  curveDir: number;
  phase: number;
}

/**
 * Six completely unique 1960s/70s pressed-botanical specimens—zero repetition.
 * Each unfurls gracefully as the reader scrolls down the page.
 */
const SPECIMENS: readonly UniqueSpecimen[] = [
  {
    kind: 'california-poppy',
    side: 'left',
    xRatio: 0.055,
    anchorY: 0.28,
    revealStart: 0.0,
    revealEnd: 0.14,
    size: 32,
    stemLen: 115,
    curveDir: 1,
    phase: 0.4,
  },
  {
    kind: 'chamomile',
    side: 'right',
    xRatio: 0.945,
    anchorY: 0.34,
    revealStart: 0.05,
    revealEnd: 0.26,
    size: 28,
    stemLen: 105,
    curveDir: -1,
    phase: 1.7,
  },
  {
    kind: 'cosmos',
    side: 'left',
    xRatio: 0.06,
    anchorY: 0.56,
    revealStart: 0.18,
    revealEnd: 0.44,
    size: 30,
    stemLen: 120,
    curveDir: 1,
    phase: 2.9,
  },
  {
    kind: 'marigold',
    side: 'right',
    xRatio: 0.94,
    anchorY: 0.62,
    revealStart: 0.34,
    revealEnd: 0.62,
    size: 29,
    stemLen: 110,
    curveDir: -1,
    phase: 4.1,
  },
  {
    kind: 'yarrow',
    side: 'left',
    xRatio: 0.055,
    anchorY: 0.78,
    revealStart: 0.52,
    revealEnd: 0.8,
    size: 30,
    stemLen: 115,
    curveDir: 1,
    phase: 5.2,
  },
  {
    kind: 'lavender',
    side: 'right',
    xRatio: 0.945,
    anchorY: 0.8,
    revealStart: 0.68,
    revealEnd: 0.96,
    size: 34,
    stemLen: 125,
    curveDir: -1,
    phase: 0.9,
  },
];

function easeOutCubic(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return 1 - Math.pow(1 - c, 3);
}

function drawGrowingStem(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  len: number,
  curveDir: number,
  progress: number
) {
  if (progress <= 0.01) return;
  const startY = headY + len;
  const cpX = headX + curveDir * 20;
  const cpY = headY + len * 0.52;

  ctx.save();
  ctx.beginPath();
  const steps = 18;
  const maxStep = Math.max(1, Math.floor(steps * progress));
  for (let i = 0; i <= maxStep; i++) {
    const u = i / steps;
    const inv = 1 - u;
    const px = inv * inv * headX + 2 * inv * u * cpX + u * u * headX;
    const py = inv * inv * startY + 2 * inv * u * cpY + u * u * headY;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#6A7442';
  ctx.lineWidth = 1.35;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Single delicate olive leaf emerging mid-stem
  if (progress > 0.45) {
    const leafScale = easeOutCubic((progress - 0.45) / 0.55);
    const lx = headX + curveDir * 9;
    const ly = headY + len * 0.54;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(curveDir * 0.65);
    ctx.scale(leafScale, leafScale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(curveDir * 10, -8, curveDir * 20, -2);
    ctx.quadraticCurveTo(curveDir * 10, 5, 0, 0);
    ctx.fillStyle = 'rgba(106, 116, 66, 0.55)';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawCaliforniaPoppy(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const spread = 0.25 + 0.75 * bloom;
  const tones = ['#EE9B22', '#F2B438', '#DE771E', '#F4BE4A'];
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2 + 0.3);
    ctx.scale(spread, 0.4 + 0.6 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.68, -r * 0.42, -r * 0.58, -r * 1.12, 0, -r * 1.02);
    ctx.bezierCurveTo(r * 0.58, -r * 1.12, r * 0.68, -r * 0.42, 0, 0);
    ctx.fillStyle = tones[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 50, 25, 0.22)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.17 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#773219';
  ctx.fill();
}

function drawChamomile(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const petals = 13;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.scale(0.35 + 0.65 * bloom, 0.2 + 0.8 * bloom);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.16, r * 0.44, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF6EB';
    ctx.fill();
    ctx.strokeStyle = 'rgba(106, 116, 66, 0.26)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.24 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#D99326';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.13 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#CE6023';
  ctx.fill();
}

function drawCosmos(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.scale(0.3 + 0.7 * bloom, 0.25 + 0.75 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.34, -r * 0.45, -r * 0.36, -r * 0.96, -r * 0.08, -r * 0.98);
    ctx.lineTo(0, -r * 0.9);
    ctx.lineTo(r * 0.08, -r * 0.98);
    ctx.bezierCurveTo(r * 0.36, -r * 0.96, r * 0.34, -r * 0.45, 0, 0);
    ctx.fillStyle = i % 2 === 0 ? '#D2A0AC' : '#E3B9C2';
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 50, 25, 0.18)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.19 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#EE9B22';
  ctx.fill();
}

function drawMarigold(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const rings = [
    { count: 14, dist: r * 0.56, pr: r * 0.24, color: '#CE6023' },
    { count: 10, dist: r * 0.34, pr: r * 0.2, color: '#EF9A7D' },
    { count: 6, dist: r * 0.16, pr: r * 0.15, color: '#EE9B22' },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      const a = (i * Math.PI * 2) / ring.count + ring.dist;
      ctx.beginPath();
      ctx.arc(
        Math.cos(a) * ring.dist * bloom,
        Math.sin(a) * ring.dist * bloom,
        ring.pr * (0.3 + 0.7 * bloom),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = ring.color;
      ctx.fill();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.12 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#773219';
  ctx.fill();
}

function drawYarrow(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  // Delicate Queen Anne's Lace / wild yarrow umbel cluster
  const florets = [
    { x: 0, y: -0.42, s: 0.22, c: '#FAF6EB' },
    { x: -0.45, y: -0.25, s: 0.2, c: '#F4EFE4' },
    { x: 0.45, y: -0.25, s: 0.2, c: '#F4EFE4' },
    { x: -0.24, y: -0.05, s: 0.19, c: '#EF9A7D' },
    { x: 0.24, y: -0.05, s: 0.19, c: '#FAF6EB' },
    { x: 0, y: 0.12, s: 0.18, c: '#FAF6EB' },
  ];
  for (const fl of florets) {
    const fx = fl.x * r * bloom;
    const fy = fl.y * r * bloom;
    // Fine branching stemlet
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.quadraticCurveTo(fx * 0.4, r * 0.15, fx, fy);
    ctx.strokeStyle = 'rgba(106, 116, 66, 0.5)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Floret rosette
    for (let p = 0; p < 5; p++) {
      const a = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(
        fx + Math.cos(a) * fl.s * r * 0.55 * bloom,
        fy + Math.sin(a) * fl.s * r * 0.55 * bloom,
        fl.s * r * 0.42 * bloom,
        0,
        Math.PI * 2
      );
      ctx.fillStyle = fl.c;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(fx, fy, fl.s * r * 0.22 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = '#D99326';
    ctx.fill();
  }
}

function drawLavender(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  // Slender pressed wild sage / lavender sprig with tiered buds
  const tiers = 6;
  for (let i = 0; i < tiers; i++) {
    const u = i / (tiers - 1);
    const tierBloom = easeOutCubic((bloom - u * 0.35) / 0.65);
    if (tierBloom <= 0.02) continue;
    const y = r * 0.55 - u * r * 1.45;
    const budSize = r * (0.2 - u * 0.06) * tierBloom;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * r * 0.18 * tierBloom, y);
      ctx.rotate(dir * 0.45);
      ctx.beginPath();
      ctx.ellipse(0, 0, budSize * 0.62, budSize * 1.15, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#A07285' : '#D2A0AC';
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * Period-accurate 1968–1972 Laurel Canyon pressed-botanical scroll canvas.
 * Six unique flowers (zero repetition) that draw their stems and bloom gently on scroll
 * with extraordinary restraint and grace.
 */
export default function VintageFloralScrollCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { motionActive } = useAmbientMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const renderFrame = (timeMs: number) => {
      const t = motionActive ? timeMs * 0.001 : 0;
      const scrollY = window.scrollY || 0;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - height);
      const scrollProgress = Math.min(1, Math.max(0, scrollY / docHeight));

      ctx.clearRect(0, 0, width, height);

      // 1. Whisper-thin vintage 1970s archival ribbon hairlines (restraint & grace)
      const ribbons = [
        { color: 'rgba(239, 154, 125, 0.22)', offset: -14, width: 2.2, freq: 0.0026 },
        { color: 'rgba(206, 96, 35, 0.16)', offset: 0, width: 1.8, freq: 0.0023 },
        { color: 'rgba(119, 50, 25, 0.12)', offset: 14, width: 1.4, freq: 0.0029 },
      ];
      const baseRibbonY = height * (0.22 + scrollProgress * 0.56);
      for (const band of ribbons) {
        ctx.beginPath();
        for (let x = -10; x <= width + 10; x += 28) {
          const wave =
            Math.sin(x * band.freq + scrollProgress * 4.2 + t * 0.25) * 18 +
            Math.cos(x * 0.0012 - scrollProgress * 2.1) * 10;
          const y = baseRibbonY + band.offset + wave;
          if (x === -10) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = band.color;
        ctx.lineWidth = band.width;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 2. Six unique botanical specimens that grow & bloom gracefully as you scroll
      const mobileScale = width < 640 ? 0.62 : 1;
      const baseAlpha = width < 640 ? 0.34 : 0.62;

      for (const spec of SPECIMENS) {
        // Compute local progress (0 = dormant bud, 1 = full bloom)
        const span = Math.max(0.05, spec.revealEnd - spec.revealStart);
        // First specimen starts gracefully blooming at scroll 0 so the hero greets the visitor
        const rawProgress =
          spec.revealStart === 0
            ? Math.min(1, 0.55 + scrollProgress / span)
            : (scrollProgress - spec.revealStart) / span;
        const clamped = Math.min(1, Math.max(0, rawProgress));
        if (clamped <= 0.01) continue;

        const stemProgress = easeOutCubic(Math.min(1, clamped * 1.45));
        const bloomProgress = easeOutCubic(Math.max(0, (clamped - 0.18) / 0.82));

        const gentleSway = Math.sin(t * 0.45 + spec.phase) * 5;
        const x = spec.xRatio * width + gentleSway;
        const y = spec.anchorY * height + (1 - stemProgress) * 18;
        const r = spec.size * mobileScale;

        ctx.save();
        ctx.globalAlpha = baseAlpha * Math.min(1, clamped * 1.6);
        drawGrowingStem(ctx, x, y, spec.stemLen * mobileScale, spec.curveDir, stemProgress);

        if (bloomProgress > 0.02) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.sin(t * 0.35 + spec.phase) * 0.09 + (1 - bloomProgress) * -0.25);
          switch (spec.kind) {
            case 'california-poppy':
              drawCaliforniaPoppy(ctx, r, bloomProgress);
              break;
            case 'chamomile':
              drawChamomile(ctx, r, bloomProgress);
              break;
            case 'cosmos':
              drawCosmos(ctx, r, bloomProgress);
              break;
            case 'marigold':
              drawMarigold(ctx, r, bloomProgress);
              break;
            case 'yarrow':
              drawYarrow(ctx, r, bloomProgress);
              break;
            case 'lavender':
              drawLavender(ctx, r, bloomProgress);
              break;
          }
          ctx.restore();
        }
        ctx.restore();
      }

      if (motionActive) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onScroll = () => {
      if (!motionActive) renderFrame(0);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    if (motionActive) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      renderFrame(0);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [motionActive]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="electric-vintage-floral-canvas"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
