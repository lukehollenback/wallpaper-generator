/**
 * Particles Pattern
 *
 * Generates particles at seeded random positions with three rendering styles:
 * dots (solid), bokeh (translucent, larger), constellation (dots + connecting lines).
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'particles';

export function defaultConfig() {
  return {
    count: 100,
    minSize: 2,
    maxSize: 8,
    connectionDistance: 100,
    style: 'dots',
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

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);

  // Generate particle data.
  const particles = [];
  for (let i = 0; i < cfg.count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const size =
      cfg.style === 'bokeh'
        ? cfg.minSize + rand() * (cfg.maxSize * 3 - cfg.minSize)
        : cfg.minSize + rand() * (cfg.maxSize - cfg.minSize);
    const color = colors[i % colors.length];
    particles.push({ x, y, size, color });
  }

  // Draw based on style.
  if (cfg.style === 'constellation') {
    // Draw connection lines first (behind dots).
    ctx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < cfg.connectionDistance) {
          const alpha = 1 - dist / cfg.connectionDistance;
          const c = particles[i].color;
          ctx.strokeStyle = `hsla(${c.h}, ${c.s}%, ${c.l}%, ${alpha * 0.6})`;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
  }

  // Draw particles.
  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

    if (cfg.style === 'bokeh') {
      const alpha = 0.2 + rand() * 0.3;
      const c = p.color;
      ctx.fillStyle = `hsla(${c.h}, ${c.s}%, ${c.l}%, ${alpha})`;
    } else {
      ctx.fillStyle = hslToCSS(p.color);
    }

    ctx.fill();
  }
}
