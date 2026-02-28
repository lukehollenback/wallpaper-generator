/**
 * Celestial Pattern
 *
 * Draws celestial bodies (planet, moon, sun) and starfields. Supports optional
 * rings, atmospheric glow, craters, and sun rays. Uses a seeded PRNG for
 * deterministic output.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'celestial';

export function defaultConfig() {
  return {
    style: 'planet',
    size: 0.25,
    x: 0.5,
    y: 0.3,
    hasRings: false,
    hasGlow: true,
    starCount: 200,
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

// --- Style renderers ---

function drawPlanet(ctx, width, height, colors, cfg, rand) {
  const minDim = Math.min(width, height);
  const radius = (cfg.size * minDim) / 2;
  const cx = cfg.x * width;
  const cy = cfg.y * height;
  const baseColor = colors[0];

  // Atmospheric glow behind the planet.
  if (cfg.hasGlow) {
    const glowRadius = radius * 1.6;
    const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.9, cx, cy, glowRadius);
    const accentColor = colors.length > 1 ? colors[1] : baseColor;
    glowGrad.addColorStop(0, hslToCSS({ h: accentColor.h, s: accentColor.s, l: accentColor.l }));
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.globalAlpha = 0.4;
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Planet body.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = hslToCSS(baseColor);
  ctx.fill();

  // 3D shading overlay — lighter on upper-left, darker on lower-right.
  const shadingGrad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  shadingGrad.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  shadingGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
  shadingGrad.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = shadingGrad;
  ctx.fill();

  // Rings.
  if (cfg.hasRings) {
    const ringColor = colors.length > 1 ? colors[1] : baseColor;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = hslToCSS(ringColor);
    ctx.lineWidth = radius * 0.08;

    // Draw multiple ring bands.
    for (let r = 0; r < 3; r++) {
      const ringRadius = radius * (1.4 + r * 0.2);
      ctx.beginPath();
      ctx.ellipse(cx, cy, ringRadius, ringRadius * 0.3, -0.3, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawMoon(ctx, width, height, colors, cfg, rand) {
  const minDim = Math.min(width, height);
  const radius = (cfg.size * minDim) / 2;
  const cx = cfg.x * width;
  const cy = cfg.y * height;
  const baseColor = colors[0];
  const mutedColor = { h: baseColor.h, s: Math.max(baseColor.s - 30, 0), l: baseColor.l };

  // Soft glow behind.
  if (cfg.hasGlow) {
    const glowRadius = radius * 1.5;
    const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.8, cx, cy, glowRadius);
    glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
    glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
    ctx.fillStyle = glowGrad;
    ctx.fill();
  }

  // Moon body.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = hslToCSS(mutedColor);
  ctx.fill();

  // Craters — small circles at random positions within the moon disk.
  ctx.save();
  // Clip to moon circle so craters don't exceed the boundary.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  const craterCount = 8 + Math.floor(rand() * 10);
  const craterColor = {
    h: mutedColor.h,
    s: mutedColor.s,
    l: Math.max(mutedColor.l - 12, 0),
  };

  for (let i = 0; i < craterCount; i++) {
    const angle = rand() * Math.PI * 2;
    const dist = rand() * radius * 0.85;
    const craterX = cx + Math.cos(angle) * dist;
    const craterY = cy + Math.sin(angle) * dist;
    const craterRadius = radius * (0.03 + rand() * 0.08);

    ctx.beginPath();
    ctx.arc(craterX, craterY, craterRadius, 0, Math.PI * 2);
    ctx.fillStyle = hslToCSS(craterColor);
    ctx.globalAlpha = 0.4 + rand() * 0.3;
    ctx.fill();
  }

  ctx.restore();
}

function drawSun(ctx, width, height, colors, cfg, rand) {
  const minDim = Math.min(width, height);
  const radius = (cfg.size * minDim) / 2;
  const cx = cfg.x * width;
  const cy = cfg.y * height;
  const baseColor = colors[0];
  const warmColor = { h: baseColor.h, s: Math.min(baseColor.s + 10, 100), l: baseColor.l };

  // Large radial glow (sun always glows).
  const glowRadius = radius * 2.5;
  const glowGrad = ctx.createRadialGradient(cx, cy, radius * 0.5, cx, cy, glowRadius);
  glowGrad.addColorStop(
    0,
    hslToCSS({ h: warmColor.h, s: warmColor.s, l: Math.min(warmColor.l + 20, 95) })
  );
  glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.beginPath();
  ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
  ctx.fillStyle = glowGrad;
  ctx.globalAlpha = 0.5;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Sun body.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = hslToCSS(warmColor);
  ctx.fill();

  // Rays radiating outward at random angles.
  const rayCount = 12 + Math.floor(rand() * 8);
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.strokeStyle = hslToCSS({ h: warmColor.h, s: warmColor.s, l: Math.min(warmColor.l + 15, 95) });
  ctx.lineWidth = radius * 0.04;

  for (let i = 0; i < rayCount; i++) {
    const angle = rand() * Math.PI * 2;
    const rayLength = radius * (1.5 + rand() * 1.5);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
    ctx.lineTo(cx + Math.cos(angle) * rayLength, cy + Math.sin(angle) * rayLength);
    ctx.stroke();
  }

  ctx.restore();
}

function drawStarfield(ctx, width, height, colors, cfg, rand) {
  const count = Math.max(0, cfg.starCount);

  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const brightness = 0.3 + rand() * 0.7;
    const isTwinkling = rand() > 0.85;
    const starSize = isTwinkling ? 1.5 + rand() * 1.5 : 0.5 + rand() * 1;

    // Pick color from palette or use white-ish.
    const color = colors.length > 0 ? colors[i % colors.length] : { h: 0, s: 0, l: 90 };
    const starColor = { h: color.h, s: Math.max(color.s - 20, 0), l: Math.min(color.l + 30, 98) };

    ctx.beginPath();
    ctx.arc(x, y, starSize, 0, Math.PI * 2);
    ctx.fillStyle = hslToCSS(starColor);
    ctx.globalAlpha = brightness;
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// --- Style dispatch ---

const styleRenderers = {
  planet: drawPlanet,
  moon: drawMoon,
  sun: drawSun,
  starfield: drawStarfield,
};

// --- Draw ---

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);
  const renderer = styleRenderers[cfg.style];
  if (!renderer) return;

  ctx.save();
  renderer(ctx, width, height, colors, cfg, rand);
  ctx.restore();
}
