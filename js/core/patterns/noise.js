/**
 * Noise Pattern
 *
 * Renders a simplex noise field mapped to palette colors. Uses octave layering
 * for natural-looking results. Renders at reduced resolution for performance.
 *
 * Simplex noise implementation based on Stefan Gustavson's public domain algorithm.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

export const name = 'noise';

export function defaultConfig() {
  return { scale: 4, octaves: 4, z: 0 };
}

// --- Simplex Noise (2D, self-contained) ---

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

const grad2 = [
  [1, 1], [-1, 1], [1, -1], [-1, -1],
  [1, 0], [-1, 0], [0, 1], [0, -1],
];

// Permutation table (fixed for determinism).
const perm = new Uint8Array(512);
const permMod8 = new Uint8Array(512);

(function buildPermTable() {
  const p = [
    151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,36,103,30,69,142,
    8,99,37,240,21,10,23,190,6,148,247,120,234,75,0,26,197,62,94,252,219,203,117,
    35,11,32,57,177,33,88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,
    134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,230,220,105,92,41,
    55,46,245,40,244,102,143,54,65,25,63,161,1,216,80,73,209,76,132,187,208,89,
    18,169,200,196,135,130,116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,
    250,124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,47,16,58,17,182,
    189,28,42,223,183,170,213,119,248,152,2,44,154,163,70,221,153,101,155,167,43,
    172,9,129,22,39,253,19,98,108,110,79,113,224,232,178,185,112,104,218,246,97,
    228,251,34,242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,239,
    107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,50,45,127,4,150,254,
    138,236,205,93,222,114,67,29,24,72,243,141,128,195,78,66,215,61,156,180,
  ];
  for (let i = 0; i < 512; i++) {
    perm[i] = p[i & 255];
    permMod8[i] = perm[i] % 8;
  }
})();

function dot2(g, x, y) {
  return g[0] * x + g[1] * y;
}

function simplex2D(xin, yin) {
  const s = (xin + yin) * F2;
  const i = Math.floor(xin + s);
  const j = Math.floor(yin + s);
  const t = (i + j) * G2;
  const X0 = i - t;
  const Y0 = j - t;
  const x0 = xin - X0;
  const y0 = yin - Y0;

  let i1, j1;
  if (x0 > y0) {
    i1 = 1; j1 = 0;
  } else {
    i1 = 0; j1 = 1;
  }

  const x1 = x0 - i1 + G2;
  const y1 = y0 - j1 + G2;
  const x2 = x0 - 1 + 2 * G2;
  const y2 = y0 - 1 + 2 * G2;

  const ii = i & 255;
  const jj = j & 255;

  let n0 = 0, n1 = 0, n2 = 0;

  let t0 = 0.5 - x0 * x0 - y0 * y0;
  if (t0 >= 0) {
    t0 *= t0;
    n0 = t0 * t0 * dot2(grad2[permMod8[ii + perm[jj]]], x0, y0);
  }

  let t1 = 0.5 - x1 * x1 - y1 * y1;
  if (t1 >= 0) {
    t1 *= t1;
    n1 = t1 * t1 * dot2(grad2[permMod8[ii + i1 + perm[jj + j1]]], x1, y1);
  }

  let t2 = 0.5 - x2 * x2 - y2 * y2;
  if (t2 >= 0) {
    t2 *= t2;
    n2 = t2 * t2 * dot2(grad2[permMod8[ii + 1 + perm[jj + 1]]], x2, y2);
  }

  // Scale to [0, 1].
  return (70 * (n0 + n1 + n2) + 1) / 2;
}

function fractalNoise(x, y, octaves) {
  let value = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxValue = 0;

  for (let i = 0; i < octaves; i++) {
    value += simplex2D(x * frequency, y * frequency) * amplitude;
    maxValue += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }

  return value / maxValue;
}

// --- Palette color interpolation ---

function lerpColor(a, b, t) {
  return {
    h: a.h + (b.h - a.h) * t,
    s: a.s + (b.s - a.s) * t,
    l: a.l + (b.l - a.l) * t,
  };
}

function mapToPalette(value, colors) {
  if (colors.length === 1) return colors[0];
  const scaled = value * (colors.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = colors[Math.min(idx, colors.length - 1)];
  const b = colors[Math.min(idx + 1, colors.length - 1)];
  return lerpColor(a, b, frac);
}

// --- Parse CSS HSL string back to r, g, b for ImageData ---

function hslToRgbDirect(h, s, l) {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1, g1, b1;
  if (h < 60) { [r1, g1, b1] = [c, x, 0]; }
  else if (h < 120) { [r1, g1, b1] = [x, c, 0]; }
  else if (h < 180) { [r1, g1, b1] = [0, c, x]; }
  else if (h < 240) { [r1, g1, b1] = [0, x, c]; }
  else if (h < 300) { [r1, g1, b1] = [x, 0, c]; }
  else { [r1, g1, b1] = [c, 0, x]; }
  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };

  // Render at reduced resolution for performance.
  const scale = 4;
  const rw = Math.ceil(width / scale);
  const rh = Math.ceil(height / scale);
  const imageData = ctx.createImageData(rw, rh);
  const data = imageData.data;

  for (let py = 0; py < rh; py++) {
    for (let px = 0; px < rw; px++) {
      const nx = (px / rw) * cfg.scale + cfg.z;
      const ny = (py / rh) * cfg.scale + cfg.z;
      const value = Math.max(0, Math.min(1, fractalNoise(nx, ny, cfg.octaves)));
      const color = mapToPalette(value, colors);
      const [r, g, b] = hslToRgbDirect(color.h, color.s, color.l);
      const idx = (py * rw + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  // Draw reduced image to an offscreen canvas, then scale up.
  const offscreen = new OffscreenCanvas(rw, rh);
  const offCtx = offscreen.getContext('2d');
  offCtx.putImageData(imageData, 0, 0);

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(offscreen, 0, 0, width, height);
}
