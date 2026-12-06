#!/usr/bin/env node
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SRC = fileURLToPath(new URL('../docs/assets/brand/medomics-mark.png', import.meta.url));
const PUB = fileURLToPath(new URL('../public/', import.meta.url));
const IVORY = '#F4F2E8';
mkdirSync(`${PUB}images/brand`, { recursive: true });

for (const w of [96, 192, 384, 768]) {
  const base = `${PUB}images/brand/medomics-mark-${w}`;
  await sharp(SRC).resize(w, w).avif({ quality: 62, effort: 9 }).toFile(`${base}.avif`);
  await sharp(SRC).resize(w, w).webp({ quality: 86, alphaQuality: 100, effort: 6 }).toFile(`${base}.webp`);
}
await sharp(SRC).resize(32, 32).png({ compressionLevel: 9 }).toFile(`${PUB}favicon-32.png`);
await sharp(SRC).resize(192, 192).png({ compressionLevel: 9 }).toFile(`${PUB}icon-192.png`);
const touch = await sharp(SRC).resize(150, 150).toBuffer();
await sharp({ create: { width: 180, height: 180, channels: 4, background: IVORY } })
  .composite([{ input: touch, left: 15, top: 15 }])
  .png({ compressionLevel: 9 })
  .toFile(`${PUB}apple-touch-icon.png`);
console.log('[logo] done');
