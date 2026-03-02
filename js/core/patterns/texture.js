/**
 * Texture Pattern
 *
 * Draws tiled geometric textures using canvas createPattern() for fast,
 * static rendering. Works well as an overlay/light-map with opacity and
 * blend mode controls. Tiles seamlessly at any scale.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'texture';

export function defaultConfig() {
  return {
    style: 'triangles',
    scale: 40,
    rotation: 0,
    strokeWidth: 1,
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

// --- Tile creators ---

/**
 * Tessellated triangle grid. The tile is 2×2 cells; each cell is split
 * diagonally into two triangles with alternating palette colors and slight
 * lightness variation for a faceted look.
 */
function createTriangleTile(cellSize, colors, strokeWidth, rand) {
  const tileSize = cellSize * 2;
  const canvas = makeTileCanvas(tileSize, tileSize);
  const ctx = canvas.getContext('2d');

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const x = col * cellSize;
      const y = row * cellSize;
      const even = (row + col) % 2 === 0;

      // Triangle A (upper-left or upper-right depending on diagonal direction).
      ctx.beginPath();
      if (even) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize, y);
        ctx.lineTo(x, y + cellSize);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize, y);
        ctx.lineTo(x + cellSize, y + cellSize);
      }
      ctx.closePath();
      const idxA = (row * 2 + col) % colors.length;
      ctx.fillStyle = shiftedColor(colors[idxA], 5 * (rand() - 0.5));
      ctx.fill();

      // Triangle B (complement).
      ctx.beginPath();
      if (even) {
        ctx.moveTo(x + cellSize, y);
        ctx.lineTo(x + cellSize, y + cellSize);
        ctx.lineTo(x, y + cellSize);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x + cellSize, y + cellSize);
        ctx.lineTo(x, y + cellSize);
      }
      ctx.closePath();
      const idxB = (row * 2 + col + 1) % colors.length;
      ctx.fillStyle = shiftedColor(colors[idxB], 5 * (rand() - 0.5));
      ctx.fill();

      // Edge strokes for definition.
      if (strokeWidth > 0) {
        ctx.strokeStyle = shiftedColor(colors[0], -15);
        ctx.lineWidth = strokeWidth;
        ctx.beginPath();
        if (even) {
          ctx.moveTo(x, y + cellSize);
          ctx.lineTo(x + cellSize, y);
        } else {
          ctx.moveTo(x, y);
          ctx.lineTo(x + cellSize, y + cellSize);
        }
        ctx.stroke();
      }
    }
  }

  return canvas;
}

/** Regular grid lines. */
function createGridTile(cellSize, colors, strokeWidth) {
  const canvas = makeTileCanvas(cellSize, cellSize);
  const ctx = canvas.getContext('2d');

  ctx.strokeStyle = hslToCSS(colors[0]);
  ctx.lineWidth = strokeWidth;

  // Right edge (tiles seamlessly with left edge of next tile).
  ctx.beginPath();
  ctx.moveTo(cellSize, 0);
  ctx.lineTo(cellSize, cellSize);
  ctx.stroke();

  // Bottom edge.
  ctx.beginPath();
  ctx.moveTo(0, cellSize);
  ctx.lineTo(cellSize, cellSize);
  ctx.stroke();

  return canvas;
}

/** Diagonal crossing lines. */
function createCrosshatchTile(cellSize, colors, strokeWidth) {
  const canvas = makeTileCanvas(cellSize, cellSize);
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = strokeWidth;

  // Forward diagonal (\).
  ctx.strokeStyle = hslToCSS(colors[0]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(cellSize, cellSize);
  ctx.stroke();

  // Back diagonal (/).
  ctx.strokeStyle = hslToCSS(colors[Math.min(1, colors.length - 1)]);
  ctx.beginPath();
  ctx.moveTo(cellSize, 0);
  ctx.lineTo(0, cellSize);
  ctx.stroke();

  return canvas;
}

/** Evenly-spaced circles. */
function createDotsTile(cellSize, colors, _strokeWidth) {
  const canvas = makeTileCanvas(cellSize, cellSize);
  const ctx = canvas.getContext('2d');
  const radius = cellSize * 0.2;

  ctx.fillStyle = hslToCSS(colors[0]);
  ctx.beginPath();
  ctx.arc(cellSize / 2, cellSize / 2, radius, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

/** Diamond (rotated square) tessellation. */
function createDiamondsTile(cellSize, colors, strokeWidth, rand) {
  const tileSize = cellSize * 2;
  const canvas = makeTileCanvas(tileSize, tileSize);
  const ctx = canvas.getContext('2d');
  const half = cellSize / 2;

  // Draw 4 diamonds in a 2×2 arrangement offset for seamless tiling.
  const positions = [
    { cx: cellSize, cy: 0 },
    { cx: 0, cy: cellSize },
    { cx: cellSize, cy: tileSize },
    { cx: tileSize, cy: cellSize },
    { cx: cellSize, cy: cellSize },
  ];

  positions.forEach((pos, i) => {
    const colorIdx = i % colors.length;
    ctx.beginPath();
    ctx.moveTo(pos.cx, pos.cy - half);
    ctx.lineTo(pos.cx + half, pos.cy);
    ctx.lineTo(pos.cx, pos.cy + half);
    ctx.lineTo(pos.cx - half, pos.cy);
    ctx.closePath();
    ctx.fillStyle = shiftedColor(colors[colorIdx], 4 * (rand() - 0.5));
    ctx.fill();
    if (strokeWidth > 0) {
      ctx.strokeStyle = shiftedColor(colors[0], -15);
      ctx.lineWidth = strokeWidth;
      ctx.stroke();
    }
  });

  return canvas;
}

// --- Tile creator dispatch ---

const tileCreators = {
  triangles: createTriangleTile,
  grid: createGridTile,
  crosshatch: createCrosshatchTile,
  dots: createDotsTile,
  diamonds: createDiamondsTile,
};

// --- Helpers ---

/** Create a small offscreen canvas for the tile. */
function makeTileCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** Return an HSL CSS string with lightness shifted by `delta`. */
function shiftedColor(color, delta) {
  return hslToCSS({
    h: color.h,
    s: color.s,
    l: Math.max(0, Math.min(100, color.l + delta)),
  });
}

// --- Draw ---

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);
  const scale = Math.max(8, Math.min(200, cfg.scale));

  const creator = tileCreators[cfg.style];
  if (!creator) return;

  const tile = creator(scale, colors, cfg.strokeWidth, rand);
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;

  if (cfg.rotation !== 0) {
    const radians = (cfg.rotation * Math.PI) / 180;
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(radians);
    // Fill a larger area to cover corners after rotation.
    const diag = Math.sqrt(width * width + height * height);
    ctx.fillStyle = pattern;
    ctx.fillRect(-diag / 2, -diag / 2, diag, diag);
    ctx.restore();
  } else {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }
}
