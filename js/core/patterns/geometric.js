/**
 * Geometric Pattern
 *
 * Scatters geometric shapes (triangles, hexagons, squares, circles, diamonds)
 * across the canvas using a seeded PRNG for deterministic output.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'geometric';

export function defaultConfig() {
  return {
    shape: 'triangles',
    density: 20,
    sizeVariance: 0.5,
    rotation: 0,
    filled: true,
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

// --- Shape drawing helpers ---

function drawPolygon(ctx, cx, cy, radius, sides, rotation) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) {
    const angle = rotation + (i * 2 * Math.PI) / sides - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawTriangle(ctx, cx, cy, size, rotation) {
  drawPolygon(ctx, cx, cy, size, 3, rotation);
}

function drawHexagon(ctx, cx, cy, size, rotation) {
  drawPolygon(ctx, cx, cy, size, 6, rotation);
}

function drawSquare(ctx, cx, cy, size, rotation) {
  drawPolygon(ctx, cx, cy, size, 4, rotation);
}

function drawDiamond(ctx, cx, cy, size, rotation) {
  // A diamond is a rotated square (rotated 45 degrees from the given rotation).
  drawPolygon(ctx, cx, cy, size, 4, rotation + Math.PI / 4);
}

function drawCircle(ctx, cx, cy, size) {
  ctx.beginPath();
  ctx.arc(cx, cy, size, 0, Math.PI * 2);
  ctx.closePath();
}

const shapeDrawers = {
  triangles: drawTriangle,
  hexagons: drawHexagon,
  squares: drawSquare,
  circles: drawCircle,
  diamonds: drawDiamond,
};

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);
  const drawer = shapeDrawers[cfg.shape];
  if (!drawer) return;

  const baseSize = Math.min(width, height) / cfg.density;
  const rotRad = (cfg.rotation * Math.PI) / 180;

  for (let i = 0; i < cfg.density * cfg.density; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const sizeMultiplier = 1 - cfg.sizeVariance + rand() * cfg.sizeVariance * 2;
    const size = Math.max(baseSize * sizeMultiplier, 1);
    const color = colors[i % colors.length];

    if (cfg.filled) {
      ctx.fillStyle = hslToCSS(color);
    } else {
      ctx.strokeStyle = hslToCSS(color);
      ctx.lineWidth = 2;
    }

    if (cfg.shape === 'circles') {
      drawCircle(ctx, x, y, size);
    } else {
      drawer(ctx, x, y, size, rotRad + rand() * 0.3);
    }

    if (cfg.filled) {
      ctx.fill();
    } else {
      ctx.stroke();
    }
  }
}
