/**
 * Gradient Pattern
 *
 * Draws linear, radial, or conic gradients using palette colors as stops.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'gradient';

export function defaultConfig() {
  return { type: 'linear', angle: 135, cx: 0.5, cy: 0.5 };
}

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  let gradient;

  if (cfg.type === 'linear') {
    const rad = (cfg.angle * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const halfDiag = Math.sqrt(width * width + height * height) / 2;
    const cx = width / 2;
    const cy = height / 2;
    gradient = ctx.createLinearGradient(
      cx - cos * halfDiag, cy - sin * halfDiag,
      cx + cos * halfDiag, cy + sin * halfDiag,
    );
  } else if (cfg.type === 'radial') {
    const cxPx = cfg.cx * width;
    const cyPx = cfg.cy * height;
    const radius = Math.max(width, height) * 0.7;
    gradient = ctx.createRadialGradient(cxPx, cyPx, 0, cxPx, cyPx, radius);
  } else if (cfg.type === 'conic') {
    const cxPx = cfg.cx * width;
    const cyPx = cfg.cy * height;
    gradient = ctx.createConicGradient((cfg.angle * Math.PI) / 180, cxPx, cyPx);
  }

  if (!gradient) return;

  const step = 1 / Math.max(colors.length - 1, 1);
  colors.forEach((color, i) => {
    gradient.addColorStop(Math.min(i * step, 1), hslToCSS(color));
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
