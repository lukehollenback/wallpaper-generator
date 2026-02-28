/**
 * Text Pattern
 *
 * Renders text onto the canvas at a fractional position with configurable
 * font, size, rotation, and alignment.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'text';

export function defaultConfig() {
  return {
    content: 'Hello',
    fontFamily: 'sans-serif',
    fontSize: 72,
    x: 0.5,
    y: 0.5,
    rotation: 0,
    align: 'center',
  };
}

export function draw(ctx, width, height, colors, config) {
  const cfg = { ...defaultConfig(), ...config };
  const color = colors.length > 0 ? hslToCSS(colors[0]) : '#ffffff';

  ctx.save();
  ctx.translate(cfg.x * width, cfg.y * height);
  ctx.rotate((cfg.rotation * Math.PI) / 180);
  ctx.font = `${cfg.fontSize}px ${cfg.fontFamily}`;
  ctx.textAlign = cfg.align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(cfg.content, 0, 0);
  ctx.restore();
}
