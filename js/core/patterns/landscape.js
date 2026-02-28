/**
 * Landscape Pattern
 *
 * Draws layered terrain silhouettes (mountains, hills, dunes, mesa) from back
 * to front using a seeded PRNG. Each layer uses a palette color with modified
 * lightness to create depth.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';
import {
  mulberry32 as createPRNG,
  generateJitteredGrid,
  triangulate,
  renderTriangles,
} from './lowpoly-utils.js';

export const name = 'landscape';

export function defaultConfig() {
  return {
    style: 'mountains',
    layers: 4,
    jaggedness: 0.5,
    heightMin: 0.2,
    heightMax: 0.7,
    horizon: 0.65,
    fill: 'solid',
    seed: 42,
  };
}

// --- Seeded PRNG (Mulberry32) ---

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Terrain profile generators ---

/**
 * Midpoint displacement algorithm for mountain-style terrain.
 * Higher jaggedness produces sharper, more varied peaks.
 */
function generateMountainProfile(rand, width, baseY, amplitude, jaggedness) {
  const steps = 6;
  let points = [baseY - amplitude * (0.3 + rand() * 0.7), baseY - amplitude * (0.3 + rand() * 0.7)];

  for (let step = 0; step < steps; step++) {
    const newPoints = [points[0]];
    for (let i = 0; i < points.length - 1; i++) {
      const mid = (points[i] + points[i + 1]) / 2;
      const displacement = amplitude * jaggedness * (rand() - 0.5) / (1 + step * 0.5);
      newPoints.push(mid + displacement);
      newPoints.push(points[i + 1]);
    }
    points = newPoints;
  }

  // Map points array to evenly spaced x positions across the width.
  const profile = [];
  const stepX = 2;
  for (let x = 0; x <= width; x += stepX) {
    const t = x / width;
    const idx = t * (points.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.min(lo + 1, points.length - 1);
    const frac = idx - lo;
    profile.push({ x, y: points[lo] * (1 - frac) + points[hi] * frac });
  }

  return profile;
}

/**
 * Smooth sine-based undulation for hills.
 */
function generateHillsProfile(rand, width, baseY, amplitude) {
  const profile = [];
  const stepX = 2;
  const freq1 = 1 + rand() * 2;
  const freq2 = 2 + rand() * 3;
  const phase1 = rand() * Math.PI * 2;
  const phase2 = rand() * Math.PI * 2;

  for (let x = 0; x <= width; x += stepX) {
    const t = x / width;
    const y =
      baseY -
      amplitude * 0.6 * Math.sin(freq1 * t * Math.PI * 2 + phase1) -
      amplitude * 0.3 * Math.sin(freq2 * t * Math.PI * 2 + phase2) -
      amplitude * 0.1;
    profile.push({ x, y });
  }

  return profile;
}

/**
 * Asymmetric gentle curves for dunes.
 */
function generateDunesProfile(rand, width, baseY, amplitude) {
  const profile = [];
  const stepX = 2;
  const numDunes = 3 + Math.floor(rand() * 4);
  const duneParams = [];

  for (let i = 0; i < numDunes; i++) {
    duneParams.push({
      center: rand(),
      width: 0.1 + rand() * 0.25,
      height: 0.4 + rand() * 0.6,
    });
  }

  for (let x = 0; x <= width; x += stepX) {
    const t = x / width;
    let y = baseY;
    for (const dune of duneParams) {
      const dist = t - dune.center;
      // Asymmetric: steeper on the left, gentler on the right.
      const spread = dist < 0 ? dune.width * 0.7 : dune.width * 1.3;
      const influence = Math.exp(-(dist * dist) / (2 * spread * spread));
      y -= amplitude * dune.height * influence;
    }
    profile.push({ x, y });
  }

  return profile;
}

/**
 * Flat tops with steep sides for mesa terrain.
 */
function generateMesaProfile(rand, width, baseY, amplitude) {
  const profile = [];
  const stepX = 2;
  const numMesas = 1 + Math.floor(rand() * 3);
  const mesaParams = [];

  for (let i = 0; i < numMesas; i++) {
    const center = 0.15 + rand() * 0.7;
    const mesaWidth = 0.08 + rand() * 0.2;
    mesaParams.push({
      left: center - mesaWidth / 2,
      right: center + mesaWidth / 2,
      height: 0.5 + rand() * 0.5,
      steepness: 30 + rand() * 40,
    });
  }

  for (let x = 0; x <= width; x += stepX) {
    const t = x / width;
    let y = baseY;
    for (const mesa of mesaParams) {
      // Use sigmoid-like transitions for steep sides, flat top.
      const leftEdge = 1 / (1 + Math.exp(-mesa.steepness * (t - mesa.left)));
      const rightEdge = 1 / (1 + Math.exp(-mesa.steepness * (mesa.right - t)));
      const plateauInfluence = leftEdge * rightEdge;
      y -= amplitude * mesa.height * plateauInfluence;
    }
    profile.push({ x, y });
  }

  return profile;
}

// --- Profile generator dispatch ---

const profileGenerators = {
  mountains: generateMountainProfile,
  hills: generateHillsProfile,
  dunes: generateDunesProfile,
  mesa: generateMesaProfile,
};

// --- Draw ---

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);
  const generator = profileGenerators[cfg.style];
  if (!generator) return;

  const layerCount = Math.max(2, Math.min(8, cfg.layers));

  for (let i = 0; i < layerCount; i++) {
    // Closer layers (higher i) have higher base height (lower y on canvas).
    const layerProgress = i / (layerCount - 1);
    const peakHeight =
      cfg.heightMin + (cfg.heightMax - cfg.heightMin) * (1 - layerProgress);
    const baseY = cfg.horizon * height + layerProgress * (1 - cfg.horizon) * height * 0.3;
    const amplitude = peakHeight * height * 0.5;

    // Generate the terrain profile for this layer.
    let profile;
    if (cfg.style === 'mountains') {
      profile = generator(rand, width, baseY, amplitude, cfg.jaggedness);
    } else {
      profile = generator(rand, width, baseY, amplitude);
    }

    // Pick color from palette cyclically, adjust lightness for depth.
    // Back layers (i=0) are lighter/more faded; front layers are darker/richer.
    const baseColor = colors[i % colors.length];
    const lightnessShift = (layerCount - 1 - i) * (40 / layerCount);
    const layerColor = {
      h: baseColor.h,
      s: Math.max(baseColor.s - lightnessShift * 0.5, 0),
      l: Math.min(baseColor.l + lightnessShift, 95),
    };

    // Build the silhouette path.
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (const point of profile) {
      ctx.lineTo(point.x, point.y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    if (cfg.fill === 'lowpoly') {
      // Clip to the silhouette, then render low-poly triangles inside.
      ctx.save();
      ctx.clip();
      const minY = Math.min(...profile.map((p) => p.y));
      const regionHeight = height - minY;
      const cellSize = Math.max(20, regionHeight / 6);
      const lpRand = createPRNG(cfg.seed + i * 1000);
      const pts = generateJitteredGrid(width, regionHeight, cellSize, 0.8, lpRand);
      // Offset points to the region's Y origin.
      for (const pt of pts) {
        pt.y += minY;
      }
      const tris = triangulate(pts);
      const layerColors = [
        layerColor,
        { h: layerColor.h, s: layerColor.s, l: Math.min(layerColor.l + 8, 100) },
        { h: layerColor.h, s: layerColor.s, l: Math.max(layerColor.l - 8, 0) },
      ];
      renderTriangles(ctx, pts, tris, layerColors, 135, 0.7, 0.6, lpRand);
      ctx.restore();
    } else {
      ctx.fillStyle = hslToCSS(layerColor);
      ctx.fill();
    }
  }
}
