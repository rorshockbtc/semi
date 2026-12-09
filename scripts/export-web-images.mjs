#!/usr/bin/env node
/**
 * Local web-image exporter for Semi (AVIF + JPEG fallback from uncompressed/high-res masters).
 * Runs locally before `cf:deploy` so Cloudflare Workers does ZERO image processing at runtime.
 *
 * Usage:
 *   node scripts/export-web-images.mjs <input-file-or-dir> <output-dir> [max-width=1200]
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const [, , inputArg, outputDirArg, maxWidthArg] = process.argv;

if (!inputArg || !outputDirArg) {
  console.error('Usage: node scripts/export-web-images.mjs <input-file-or-dir> <output-dir> [max-width=1200]');
  process.exit(1);
}

const maxWidth = Number(maxWidthArg || 1200);
const outDir = path.resolve(outputDirArg);
fs.mkdirSync(outDir, { recursive: true });

const SUPPORTED_EXT = new Set(['.png', '.jpg', '.jpeg', '.tiff', '.tif', '.webp']);

function collectFiles(target) {
  const resolved = path.resolve(target);
  const stat = fs.statSync(resolved);
  if (stat.isFile()) return [resolved];
  return fs
    .readdirSync(resolved)
    .filter((f) => SUPPORTED_EXT.has(path.extname(f).toLowerCase()))
    .map((f) => path.join(resolved, f));
}

const files = collectFiles(inputArg);

for (const file of files) {
  const base = path.basename(file, path.extname(file));
  const avifOut = path.join(outDir, `${base}.avif`);
  const jpgOut = path.join(outDir, `${base}.jpg`);

  const pipeline = sharp(file).rotate().resize({
    width: maxWidth,
    withoutEnlargement: true,
  });

  await pipeline.clone().avif({ quality: 62, effort: 4 }).toFile(avifOut);
  await pipeline.clone().jpeg({ quality: 82, mozjpeg: true }).toFile(jpgOut);

  const avifKB = Math.round(fs.statSync(avifOut).size / 1024);
  const jpgKB = Math.round(fs.statSync(jpgOut).size / 1024);
  console.log(`${base}: ${avifKB} KB (.avif) | ${jpgKB} KB (.jpg)`);
}
