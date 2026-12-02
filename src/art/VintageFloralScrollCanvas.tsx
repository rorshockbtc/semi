'use client';

import React, { useEffect, useRef } from 'react';
import { useAmbientMotion } from '@/context/AmbientMotionContext';

type SpecimenKind =
  | 'california-poppy'
  | 'chamomile'
  | 'cosmos'
  | 'marigold'
  | 'yarrow'
  | 'lavender'
  | 'black-eyed-susan'
  | 'wild-rose'
  | 'goldenrod'
  | 'cornflower'
  | 'buttercup'
  | 'zinnia'
  | 'queen-annes-lace'
  | 'foxglove'
  | 'nasturtium'
  | 'sweet-pea'
  | 'forget-me-not'
  | 'dahlia';

interface UniqueSpecimen {
  kind: SpecimenKind;
  side: 'left' | 'right';
  xRatio: number;
  anchorY: number;
  revealStart: number;
  revealEnd: number;
  size: number;
  stemLen: number;
  curveDir: number;
  phase: number;
  depth: number;
}

/**
 * Eighteen completely unique 1960s/70s pressed-botanical specimens—zero repetition.
 * Staggered gracefully along both margins with parallax depth so flowers bloom and
 * glide with botanical richness as you scroll.
 */
const SPECIMENS: readonly UniqueSpecimen[] = [
  { kind: 'california-poppy', side: 'left', xRatio: 0.042, anchorY: 0.2, revealStart: 0.0, revealEnd: 0.1, size: 32, stemLen: 112, curveDir: 1, phase: 0.4, depth: 1.15 },
  { kind: 'chamomile', side: 'right', xRatio: 0.952, anchorY: 0.22, revealStart: 0.0, revealEnd: 0.13, size: 28, stemLen: 102, curveDir: -1, phase: 1.7, depth: 0.85 },
  { kind: 'forget-me-not', side: 'left', xRatio: 0.088, anchorY: 0.31, revealStart: 0.03, revealEnd: 0.18, size: 23, stemLen: 84, curveDir: -1, phase: 2.8, depth: 0.72 },
  { kind: 'nasturtium', side: 'right', xRatio: 0.908, anchorY: 0.33, revealStart: 0.07, revealEnd: 0.23, size: 28, stemLen: 92, curveDir: 1, phase: 0.9, depth: 1.25 },
  { kind: 'wild-rose', side: 'left', xRatio: 0.048, anchorY: 0.42, revealStart: 0.12, revealEnd: 0.28, size: 27, stemLen: 95, curveDir: 1, phase: 2.2, depth: 1.0 },
  { kind: 'cornflower', side: 'right', xRatio: 0.946, anchorY: 0.44, revealStart: 0.16, revealEnd: 0.33, size: 25, stemLen: 98, curveDir: -1, phase: 3.1, depth: 0.8 },
  { kind: 'sweet-pea', side: 'left', xRatio: 0.086, anchorY: 0.51, revealStart: 0.22, revealEnd: 0.39, size: 26, stemLen: 104, curveDir: -1, phase: 4.0, depth: 1.2 },
  { kind: 'queen-annes-lace', side: 'right', xRatio: 0.912, anchorY: 0.53, revealStart: 0.27, revealEnd: 0.45, size: 30, stemLen: 116, curveDir: 1, phase: 1.4, depth: 0.75 },
  { kind: 'cosmos', side: 'left', xRatio: 0.045, anchorY: 0.6, revealStart: 0.33, revealEnd: 0.51, size: 30, stemLen: 118, curveDir: 1, phase: 2.9, depth: 1.1 },
  { kind: 'black-eyed-susan', side: 'right', xRatio: 0.948, anchorY: 0.62, revealStart: 0.38, revealEnd: 0.57, size: 29, stemLen: 108, curveDir: -1, phase: 4.5, depth: 1.25 },
  { kind: 'buttercup', side: 'left', xRatio: 0.088, anchorY: 0.7, revealStart: 0.44, revealEnd: 0.63, size: 24, stemLen: 88, curveDir: -1, phase: 1.1, depth: 0.78 },
  { kind: 'marigold', side: 'right', xRatio: 0.914, anchorY: 0.71, revealStart: 0.5, revealEnd: 0.69, size: 29, stemLen: 106, curveDir: 1, phase: 4.1, depth: 1.05 },
  { kind: 'foxglove', side: 'left', xRatio: 0.044, anchorY: 0.79, revealStart: 0.56, revealEnd: 0.76, size: 32, stemLen: 124, curveDir: 1, phase: 5.5, depth: 1.2 },
  { kind: 'dahlia', side: 'right', xRatio: 0.95, anchorY: 0.8, revealStart: 0.62, revealEnd: 0.82, size: 31, stemLen: 102, curveDir: -1, phase: 2.1, depth: 0.9 },
  { kind: 'yarrow', side: 'left', xRatio: 0.084, anchorY: 0.86, revealStart: 0.68, revealEnd: 0.87, size: 30, stemLen: 114, curveDir: -1, phase: 5.2, depth: 0.82 },
  { kind: 'goldenrod', side: 'right', xRatio: 0.916, anchorY: 0.87, revealStart: 0.74, revealEnd: 0.92, size: 32, stemLen: 120, curveDir: 1, phase: 0.6, depth: 1.18 },
  { kind: 'zinnia', side: 'left', xRatio: 0.05, anchorY: 0.92, revealStart: 0.8, revealEnd: 0.96, size: 28, stemLen: 96, curveDir: 1, phase: 3.7, depth: 1.0 },
  { kind: 'lavender', side: 'right', xRatio: 0.946, anchorY: 0.92, revealStart: 0.84, revealEnd: 0.99, size: 34, stemLen: 122, curveDir: -1, phase: 0.9, depth: 0.88 },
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
  const cpX = headX + curveDir * 18;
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
  ctx.lineWidth = 1.3;
  ctx.lineCap = 'round';
  ctx.stroke();

  if (progress > 0.45) {
    const leafScale = easeOutCubic((progress - 0.45) / 0.55);
    const lx = headX + curveDir * 8;
    const ly = headY + len * 0.54;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(curveDir * 0.65);
    ctx.scale(leafScale, leafScale);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(curveDir * 9, -7, curveDir * 18, -2);
    ctx.quadraticCurveTo(curveDir * 9, 5, 0, 0);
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
    ctx.beginPath();
    ctx.moveTo(0, r * 0.45);
    ctx.quadraticCurveTo(fx * 0.4, r * 0.15, fx, fy);
    ctx.strokeStyle = 'rgba(106, 116, 66, 0.5)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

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

function drawBlackEyedSusan(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const rays = 10;
  for (let i = 0; i < rays; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / rays);
    ctx.scale(0.3 + 0.7 * bloom, 0.2 + 0.8 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.58, 0, -r * 1.06);
    ctx.quadraticCurveTo(r * 0.22, -r * 0.58, 0, 0);
    ctx.fillStyle = i % 2 === 0 ? '#E8A825' : '#F3BE3A';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.29 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#4B2112';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.06, -r * 0.06, r * 0.1 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(239, 154, 125, 0.35)';
  ctx.fill();
}

function drawWildRose(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const petals = 5;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals - Math.PI / 2);
    ctx.scale(0.32 + 0.68 * bloom, 0.32 + 0.68 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.56, -r * 0.35, -r * 0.52, -r * 0.96, -r * 0.1, -r * 0.92);
    ctx.quadraticCurveTo(0, -r * 0.82, r * 0.1, -r * 0.92);
    ctx.bezierCurveTo(r * 0.52, -r * 0.96, r * 0.56, -r * 0.35, 0, 0);
    ctx.fillStyle = i % 2 === 0 ? '#F2B8A2' : '#EF9A7D';
    ctx.fill();
    ctx.strokeStyle = 'rgba(119, 50, 25, 0.18)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  // Golden stamen ring
  for (let s = 0; s < 8; s++) {
    const a = (s * Math.PI * 2) / 8;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.18 * bloom, Math.sin(a) * r * 0.18 * bloom, r * 0.055 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = '#EE9B22';
    ctx.fill();
  }
}

function drawGoldenrod(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  // Arching feathery spray of tiny golden star florets
  const branches = 7;
  for (let i = 0; i < branches; i++) {
    const u = i / (branches - 1);
    const b = easeOutCubic((bloom - u * 0.3) / 0.7);
    if (b <= 0.02) continue;
    const y = r * 0.6 - u * r * 1.45;
    const span = r * (0.58 - u * 0.36) * b;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.quadraticCurveTo(dir * span * 0.5, y - 6, dir * span, y - 2);
      ctx.strokeStyle = 'rgba(106, 116, 66, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      for (let d = 1; d <= 3; d++) {
        const px = dir * (span * d) / 3;
        const py = y - 2 - (d === 2 ? 3 : 0);
        ctx.beginPath();
        ctx.arc(px, py, r * 0.085 * b, 0, Math.PI * 2);
        ctx.fillStyle = d % 2 === 0 ? '#F2B438' : '#E09A1F';
        ctx.fill();
      }
    }
  }
}

function drawCornflower(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  // Vintage 1970s faded-denim blue fringed petals
  const petals = 11;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.scale(0.28 + 0.72 * bloom, 0.25 + 0.75 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-r * 0.16, -r * 0.88);
    ctx.lineTo(-r * 0.06, -r * 0.76);
    ctx.lineTo(0, -r * 0.96);
    ctx.lineTo(r * 0.06, -r * 0.76);
    ctx.lineTo(r * 0.16, -r * 0.88);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#7D8FA3' : '#96A7BA';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#4A5568';
  ctx.fill();
}

function drawButtercup(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const petals = 5;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    ctx.scale(0.35 + 0.65 * bloom, 0.35 + 0.65 * bloom);
    ctx.beginPath();
    ctx.arc(0, -r * 0.52, r * 0.38, 0, Math.PI * 2);
    ctx.fillStyle = '#F6C84C';
    ctx.fill();
    ctx.strokeStyle = 'rgba(206, 96, 35, 0.22)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#C87D18';
  ctx.fill();
}

function drawZinnia(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  // Layered vintage terracotta & peach sunburst zinnia
  const outer = 12;
  for (let i = 0; i < outer; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / outer);
    ctx.scale(0.3 + 0.7 * bloom, 0.25 + 0.75 * bloom);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.18, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#B84B24';
    ctx.fill();
    ctx.restore();
  }
  const inner = 12;
  for (let i = 0; i < inner; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / inner + Math.PI / inner);
    ctx.scale(0.25 + 0.75 * bloom, 0.25 + 0.75 * bloom);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.4, r * 0.14, r * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#EF9A7D';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#EE9B22';
  ctx.fill();
}

/**
 * Period-accurate 1968–1972 Laurel Canyon pressed-botanical scroll canvas.
 * Twelve unique flowers (zero repetition) that draw their stems and bloom gently on scroll
 * with extraordinary restraint and grace.
 */
function drawQueenAnnesLace(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const spread = r * 0.95 * bloom;
  ctx.strokeStyle = 'rgba(106, 116, 66, 0.45)';
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI + (i / 10) * Math.PI;
    const tx = Math.cos(a) * spread * 0.85;
    const ty = Math.sin(a) * spread * 0.48 - r * 0.1;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.2);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(tx, ty, r * 0.14 * bloom, 0, Math.PI * 2);
    ctx.fillStyle = '#FAF6EB';
    ctx.fill();
    ctx.strokeStyle = 'rgba(182, 168, 146, 0.35)';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, -r * 0.18, r * 0.08 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#6B2D38';
  ctx.fill();
}

function drawFoxglove(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const bells = 6;
  for (let i = 0; i < bells; i++) {
    const p = Math.min(1, Math.max(0, bloom * 1.4 - i * 0.12));
    if (p <= 0.05) continue;
    const by = -r * 1.1 + i * (r * 0.42);
    const side = i % 2 === 0 ? 1 : -1;
    ctx.save();
    ctx.translate(side * r * 0.14, by);
    ctx.rotate(side * 0.45);
    ctx.scale(p, p);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.12);
    ctx.quadraticCurveTo(side * r * 0.45, 0, side * r * 0.38, r * 0.24);
    ctx.quadraticCurveTo(side * r * 0.1, r * 0.26, 0, r * 0.12);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? '#D88296' : '#C96D84';
    ctx.fill();
    ctx.fillStyle = '#773219';
    ctx.beginPath();
    ctx.arc(side * r * 0.22, r * 0.1, r * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawNasturtium(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const tones = ['#E85D22', '#F07829', '#D94B1A', '#F28F2E', '#E36622'];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.scale(0.35 + 0.65 * bloom, 0.4 + 0.6 * bloom);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-r * 0.42, -r * 0.45, -r * 0.46, -r * 0.98, 0, -r * 0.94);
    ctx.bezierCurveTo(r * 0.46, -r * 0.98, r * 0.42, -r * 0.45, 0, 0);
    ctx.fillStyle = tones[i];
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.18 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#F6C945';
  ctx.fill();
}

function drawSweetPea(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  ctx.save();
  ctx.scale(bloom, bloom);
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.36, r * 0.56, r * 0.44, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#E8A5B8';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-r * 0.24, r * 0.04, r * 0.32, r * 0.26, -0.4, 0, Math.PI * 2);
  ctx.ellipse(r * 0.24, r * 0.04, r * 0.32, r * 0.26, 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#D97B93';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, r * 0.16, r * 0.16, 0, Math.PI * 2);
  ctx.fillStyle = '#FAF6EB';
  ctx.fill();
  ctx.restore();
}

function drawForgetMeNot(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5);
    ctx.scale(bloom, bloom);
    ctx.beginPath();
    ctx.arc(0, -r * 0.46, r * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = '#7AA8D4';
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#F2C14E';
  ctx.fill();
}

function drawDahlia(ctx: CanvasRenderingContext2D, r: number, bloom: number) {
  const rings = [
    { count: 14, len: r * 0.98, w: r * 0.22, color: '#B83B32' },
    { count: 12, len: r * 0.72, w: r * 0.19, color: '#D4573B' },
    { count: 8, len: r * 0.45, w: r * 0.15, color: '#EA8C42' },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / ring.count + ring.len * 0.03);
      ctx.scale(bloom, bloom);
      ctx.beginPath();
      ctx.ellipse(0, -ring.len * 0.55, ring.w, ring.len * 0.48, 0, 0, Math.PI * 2);
      ctx.fillStyle = ring.color;
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16 * bloom, 0, Math.PI * 2);
  ctx.fillStyle = '#F4C95D';
  ctx.fill();
}

interface PollenMote {
  xRatio: number;
  yRatio: number;
  r: number;
  speed: number;
  phase: number;
  color: string;
}

const POLLEN_MOTES: readonly PollenMote[] = [
  { xRatio: 0.06, yRatio: 0.18, r: 2.2, speed: 0.32, phase: 0.4, color: 'rgba(238, 155, 34, 0.38)' },
  { xRatio: 0.93, yRatio: 0.27, r: 1.8, speed: 0.28, phase: 1.9, color: 'rgba(206, 96, 35, 0.32)' },
  { xRatio: 0.08, yRatio: 0.46, r: 2.5, speed: 0.24, phase: 3.1, color: 'rgba(244, 190, 74, 0.35)' },
  { xRatio: 0.91, yRatio: 0.54, r: 2.0, speed: 0.36, phase: 4.4, color: 'rgba(232, 165, 184, 0.36)' },
  { xRatio: 0.05, yRatio: 0.72, r: 1.9, speed: 0.3, phase: 2.2, color: 'rgba(238, 155, 34, 0.32)' },
  { xRatio: 0.94, yRatio: 0.79, r: 2.4, speed: 0.26, phase: 5.0, color: 'rgba(216, 130, 150, 0.34)' },
  { xRatio: 0.07, yRatio: 0.88, r: 2.1, speed: 0.34, phase: 1.1, color: 'rgba(242, 180, 56, 0.34)' },
  { xRatio: 0.92, yRatio: 0.12, r: 1.7, speed: 0.29, phase: 3.8, color: 'rgba(206, 96, 35, 0.3)' },
];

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
    let lastScrollY = window.scrollY || 0;
    let scrollVelocity = 0;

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
      const deltaY = scrollY - lastScrollY;
      lastScrollY = scrollY;
      scrollVelocity = scrollVelocity * 0.86 + Math.max(-40, Math.min(40, deltaY)) * 0.14;

      const docHeight = Math.max(1, document.documentElement.scrollHeight - height);
      const scrollProgress = Math.min(1, Math.max(0, scrollY / docHeight));

      ctx.clearRect(0, 0, width, height);

      // 0. Subtle vintage Kodachrome sun-wash shifting with scroll progress
      const topR = Math.round(238 + (206 - 238) * scrollProgress);
      const topG = Math.round(180 + (116 - 180) * scrollProgress);
      const topB = Math.round(92 + (112 - 92) * scrollProgress);
      const wash = ctx.createRadialGradient(
        width * (0.18 + scrollProgress * 0.64),
        height * (0.16 + scrollProgress * 0.35),
        width * 0.05,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      wash.addColorStop(0, `rgba(${topR}, ${topG}, ${topB}, 0.11)`);
      wash.addColorStop(0.55, 'rgba(239, 154, 125, 0.045)');
      wash.addColorStop(1, 'rgba(232, 226, 213, 0)');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      // 1. Whisper-thin vintage 1970s archival ribbon hairlines
      const ribbons = [
        { color: 'rgba(239, 154, 125, 0.2)', offset: -14, width: 2.0, freq: 0.0026 },
        { color: 'rgba(206, 96, 35, 0.15)', offset: 0, width: 1.6, freq: 0.0023 },
        { color: 'rgba(119, 50, 25, 0.11)', offset: 14, width: 1.3, freq: 0.0029 },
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

      // 2. Delicate floating pollen & petal motes in the margins
      if (width >= 640) {
        for (const mote of POLLEN_MOTES) {
          const mx = mote.xRatio * width + Math.sin(t * mote.speed + mote.phase) * 14;
          const my =
            ((mote.yRatio * height - scrollProgress * 120 * mote.speed + t * 6 * mote.speed) %
              height +
              height) %
            height;
          ctx.beginPath();
          ctx.arc(mx, my, mote.r, 0, Math.PI * 2);
          ctx.fillStyle = mote.color;
          ctx.fill();
        }
      }

      // 3. Eighteen unique botanical specimens blooming with scroll parallax & breeze sway
      const mobileScale = width < 640 ? 0.58 : 1;
      const baseAlpha = width < 640 ? 0.34 : 0.62;

      for (const spec of SPECIMENS) {
        const span = Math.max(0.05, spec.revealEnd - spec.revealStart);
        const rawProgress =
          spec.revealStart === 0
            ? Math.min(1, 0.6 + scrollProgress / span)
            : (scrollProgress - spec.revealStart) / span;
        const clamped = Math.min(1, Math.max(0, rawProgress));
        if (clamped <= 0.01) continue;

        const stemProgress = easeOutCubic(Math.min(1, clamped * 1.45));
        const bloomProgress = easeOutCubic(Math.max(0, (clamped - 0.16) / 0.84));

        const parallaxShift = (scrollProgress - 0.5) * (spec.depth - 1) * 90;
        const velocityTilt = scrollVelocity * 0.004 * spec.depth;
        const gentleSway = Math.sin(t * 0.45 + spec.phase) * (4.5 * spec.depth);
        const x = spec.xRatio * width + gentleSway;
        const y = spec.anchorY * height + parallaxShift + (1 - stemProgress) * 16;
        const r = spec.size * mobileScale * (0.9 + spec.depth * 0.1);

        ctx.save();
        ctx.globalAlpha = baseAlpha * Math.min(1, clamped * 1.6) * (0.78 + spec.depth * 0.18);
        drawGrowingStem(ctx, x, y, spec.stemLen * mobileScale, spec.curveDir, stemProgress);

        if (bloomProgress > 0.02) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(
            Math.sin(t * 0.35 + spec.phase) * 0.08 +
              velocityTilt +
              (1 - bloomProgress) * -0.22
          );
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
            case 'black-eyed-susan':
              drawBlackEyedSusan(ctx, r, bloomProgress);
              break;
            case 'wild-rose':
              drawWildRose(ctx, r, bloomProgress);
              break;
            case 'goldenrod':
              drawGoldenrod(ctx, r, bloomProgress);
              break;
            case 'cornflower':
              drawCornflower(ctx, r, bloomProgress);
              break;
            case 'buttercup':
              drawButtercup(ctx, r, bloomProgress);
              break;
            case 'zinnia':
              drawZinnia(ctx, r, bloomProgress);
              break;
            case 'queen-annes-lace':
              drawQueenAnnesLace(ctx, r, bloomProgress);
              break;
            case 'foxglove':
              drawFoxglove(ctx, r, bloomProgress);
              break;
            case 'nasturtium':
              drawNasturtium(ctx, r, bloomProgress);
              break;
            case 'sweet-pea':
              drawSweetPea(ctx, r, bloomProgress);
              break;
            case 'forget-me-not':
              drawForgetMeNot(ctx, r, bloomProgress);
              break;
            case 'dahlia':
              drawDahlia(ctx, r, bloomProgress);
              break;
          }
          ctx.restore();
        }
        ctx.restore();
      }

      if (motionActive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    // Throttle: full frame rate only while scrolling; ~15fps gentle idle sway; paused when hidden.
    let lastRenderAt = 0;
    let lastScrollAt = 0;
    const tick = (timeMs: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      const scrollingRecently = timeMs - lastScrollAt < 400;
      const minInterval = scrollingRecently ? 0 : 66;
      if (timeMs - lastRenderAt >= minInterval) {
        lastRenderAt = timeMs;
        renderFrame(timeMs);
      } else if (motionActive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      lastScrollAt = performance.now();
      if (!motionActive) renderFrame(0);
    };

    const onVisibility = () => {
      if (!document.hidden && motionActive && !rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (motionActive) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      renderFrame(0);
    }

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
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
