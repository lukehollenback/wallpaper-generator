/**
 * Waves Pattern
 *
 * Draws layered sine waves from left to right. Each wave uses a color from the
 * palette cyclically. Amplitude is relative to canvas height.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'waves';

export function defaultConfig() {
  return { count: 5, amplitude: 0.15, frequency: 2, phase: 0, thickness: 3 };
}

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const stepX = 2;

  for (let i = 0; i < cfg.count; i++) {
    const color = colors[i % colors.length];
    // Spread waves evenly across the canvas height.
    const centerY = ((i + 1) / (cfg.count + 1)) * height;
    const wavePhase = cfg.phase + i * 0.5;

    ctx.beginPath();
    ctx.strokeStyle = hslToCSS(color);
    ctx.lineWidth = cfg.thickness;

    for (let x = 0; x <= width; x += stepX) {
      const normalizedX = x / width;
      const y =
        centerY +
        cfg.amplitude *
          height *
          Math.sin(cfg.frequency * normalizedX * 2 * Math.PI + wavePhase);
      if (x === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }

    ctx.stroke();
  }
}
