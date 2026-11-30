'use client';

import React, { useEffect, useRef } from 'react';
import { useAmbientMotion } from '@/context/AmbientMotionContext';

type FlowerKind = 'poppy' | 'daisy' | 'cosmos';

interface BotanicalBloom {
  side: 'left' | 'right';
  xRatio: number;
  yRatio: number;
  size: number;
  kind: FlowerKind;
  phase: number;
  parallax: number;
  swaySpeed: number;
  spinFactor: number;
}

const BLOOMS: BotanicalBloom[] = [
  { side: 'left', xRatio: 0.055, yRatio: 0.14, size: 34, kind: 'poppy', phase: 0.2, parallax: 0.26, swaySpeed: 0.55, spinFactor: 0.0007 },
  { side: 'right', xRatio: 0.945, yRatio: 0.18, size: 30, kind: 'daisy', phase: 1.4, parallax: 0.32, swaySpeed: 0.62, spinFactor: -0.0009 },
  { side: 'left', xRatio: 0.08, yRatio: 0.36, size: 26, kind: 'cosmos', phase: 2.3, parallax: 0.22, swaySpeed: 0.48, spinFactor: 0.0008 },
  { side: 'right', xRatio: 0.915, yRatio: 0.42, size: 36, kind: 'poppy', phase: 3.1, parallax: 0.28, swaySpeed: 0.5, spinFactor: -0.0006 },
  { side: 'left', xRatio: 0.045, yRatio: 0.62, size: 32, kind: 'daisy', phase: 4.0, parallax: 0.34, swaySpeed: 0.65, spinFactor: 0.001 },
  { side: 'right', xRatio: 0.95, yRatio: 0.68, size: 28, kind: 'cosmos', phase: 5.1, parallax: 0.24, swaySpeed: 0.52, spinFactor: -0.0008 },
  { side: 'left', xRatio: 0.09, yRatio: 0.86, size: 35, kind: 'poppy', phase: 0.9, parallax: 0.3, swaySpeed: 0.58, spinFactor: 0.0007 },
  { side: 'right', xRatio: 0.92, yRatio: 0.89, size: 31, kind: 'daisy', phase: 2.7, parallax: 0.25, swaySpeed: 0.6, spinFactor: -0.0009 },
];

function drawPoppy(ctx: CanvasRenderingContext2D, r: number) {
  // 4 broad silk-cupped California golden poppy petals
  const colors = ['#EE9B22', '#F2B438', '#E07A1F', '#F4BE4A'];
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 2 + 0.25);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.72, -r * 0.45, -r * 0.62, -r * 1.15, 0, -r * 1.05);
    ctx.bezierCurveTo(r * 0.62, -r * 1.15, r * 0.72, -r * 0.45, 0, 0);
    ctx.fillStyle = colors[i];
    ctx.globalAlpha *= 0.9;
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 50, 25, 0.24)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
  }
  // Warm mahogany-ochre center
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = '#773219';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.1, 0, Math.PI * 2);
  ctx.fillStyle = '#F2B438';
  ctx.fill();
}

function drawDaisy(ctx: CanvasRenderingContext2D, r: number) {
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.19, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF6EB';
    ctx.fill();
    ctx.strokeStyle = 'rgba(106, 116, 66, 0.28)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }
  // Ochre vintage button center
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.27, 0, Math.PI * 2);
  ctx.fillStyle = '#D99326';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.17, 0, Math.PI * 2);
  ctx.fillStyle = '#CE6023';
  ctx.fill();
}

function drawCosmos(ctx: CanvasRenderingContext2D, r: number) {
  const petals = 8;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.34, -r * 0.42, -r * 0.36, -r * 0.96, 0, -r * 1.02);
    ctx.bezierCurveTo(r * 0.36, -r * 0.96, r * 0.34, -r * 0.42, 0, 0);
    ctx.fillStyle = i % 2 === 0 ? '#D2A0AC' : '#E5BAC3';
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 50, 25, 0.2)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#EE9B22';
  ctx.fill();
}

/**
 * Period-accurate 1968–1972 Laurel Canyon vintage floral & groovy ribbon scroll canvas
 * matching Semi & Cubby's Electric album cover palette.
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

      // 1. Undeniably vintage 1970s stacked groovy ribbon waves (Peach -> Burnt Tangerine -> Mahogany)
      const ribbonPalette = [
        { color: 'rgba(239, 154, 125, 0.16)', offset: -28, amp: 24, freq: 0.0032 },
        { color: 'rgba(206, 96, 35, 0.14)', offset: 0, amp: 28, freq: 0.0028 },
        { color: 'rgba(119, 50, 25, 0.11)', offset: 28, amp: 22, freq: 0.0035 },
      ];

      const baseRibbonY = height * (0.28 + scrollProgress * 0.44);
      for (const band of ribbonPalette) {
        ctx.beginPath();
        for (let x = -20; x <= width + 20; x += 24) {
          const wave =
            Math.sin(x * band.freq + scrollY * 0.0035 + t * 0.45) * band.amp +
            Math.cos(x * 0.0014 - scrollY * 0.002) * 14;
          const y = baseRibbonY + band.offset + wave;
          if (x === -20) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = band.color;
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // 2. Pressed 1960s/70s botanical stems & blooms drifting in scroll parallax
      const mobileScale = width < 640 ? 0.68 : 1;
      for (const b of BLOOMS) {
        const swayX = Math.sin(t * b.swaySpeed + b.phase + scrollY * 0.0025) * 12;
        const x = b.xRatio * width + swayX;
        const rawY = b.yRatio * height - scrollY * b.parallax;
        const wrappedY = (((rawY % (height + 160)) + (height + 160)) % (height + 160)) - 80;
        const radius = b.size * mobileScale;
        const rot = scrollY * b.spinFactor + Math.sin(t * 0.5 + b.phase) * 0.16;

        // Delicate olive stem curving gently below the blossom
        ctx.save();
        ctx.globalAlpha = width < 640 ? 0.28 : 0.42;
        ctx.beginPath();
        ctx.moveTo(x, wrappedY + radius * 0.4);
        ctx.quadraticCurveTo(
          x + (b.side === 'left' ? -18 : 18),
          wrappedY + radius * 1.9,
          x + (b.side === 'left' ? -8 : 8),
          wrappedY + radius * 3.1
        );
        ctx.strokeStyle = '#6A7442';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();

        // Blossom with scroll-driven vintage spin
        ctx.save();
        ctx.translate(x, wrappedY);
        ctx.rotate(rot);
        ctx.globalAlpha = width < 640 ? 0.42 : 0.68;
        if (b.kind === 'poppy') drawPoppy(ctx, radius);
        else if (b.kind === 'daisy') drawDaisy(ctx, radius);
        else drawCosmos(ctx, radius);
        ctx.restore();
      }

      if (motionActive) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const onScroll = () => {
      if (!motionActive) {
        renderFrame(0);
      }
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
