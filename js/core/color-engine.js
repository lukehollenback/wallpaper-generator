/**
 * Color Engine
 *
 * Operates in HSL color space (hue 0-360, saturation 0-100, lightness 0-100).
 * Provides color conversions, harmony generation, and dark/light variant creation.
 *
 * Specification → docs/specs/color-engine.md
 */

// --- Helpers ---

/** Wrap hue into [0, 360) range. */
function normalizeHue(h) {
  return ((h % 360) + 360) % 360;
}

/** Clamp a number between min and max. */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// --- B1: HSL to RGB Conversion ---

/**
 * Convert an HSL color to RGB.
 * Hue wraps modulo 360. Saturation and lightness are clamped to 0-100.
 * @param {{ h: number, s: number, l: number }} hsl
 * @returns {{ r: number, g: number, b: number }}
 */
export function hslToRgb({ h, s, l }) {
  h = normalizeHue(h);
  s = clamp(s, 0, 100) / 100;
  l = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r1, g1, b1;

  if (h < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (h < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (h < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (h < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (h < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

// --- B2: RGB to HSL Conversion ---

/**
 * Convert an RGB color to HSL.
 * RGB values are clamped to 0-255.
 * @param {{ r: number, g: number, b: number }} rgb
 * @returns {{ h: number, s: number, l: number }}
 */
export function rgbToHsl({ r, g, b }) {
  r = clamp(r, 0, 255) / 255;
  g = clamp(g, 0, 255) / 255;
  b = clamp(b, 0, 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));

    if (max === r) {
      h = ((g - b) / delta) % 6;
    } else if (max === g) {
      h = (b - r) / delta + 2;
    } else {
      h = (r - g) / delta + 4;
    }

    h *= 60;
    if (h < 0) {
      h += 360;
    }
  }

  return {
    h: Math.round(h * 100) / 100,
    s: Math.round(s * 10000) / 100,
    l: Math.round(l * 10000) / 100,
  };
}

// --- B3: HSL to Hex Conversion ---

/**
 * Convert an HSL color to a 7-character hex string (#RRGGBB).
 * @param {{ h: number, s: number, l: number }} hsl
 * @returns {string}
 */
export function hslToHex(hsl) {
  const { r, g, b } = hslToRgb(hsl);
  const toHex = (c) => c.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// --- B4: Hex to HSL Conversion ---

/**
 * Convert a hex string (#RGB or #RRGGBB) to an HSL color.
 * Throws on invalid hex strings.
 * @param {string} hex
 * @returns {{ h: number, s: number, l: number }}
 */
export function hexToHsl(hex) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  let body = hex.slice(1);

  if (body.length === 3) {
    body = body[0] + body[0] + body[1] + body[1] + body[2] + body[2];
  }

  if (body.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(body)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  const num = parseInt(body, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;

  return rgbToHsl({ r, g, b });
}

// --- Harmony helpers ---

/** Apply a hue offset to a base color, preserving saturation and lightness. */
function offsetHue(base, offset) {
  return { h: normalizeHue(base.h + offset), s: base.s, l: base.l };
}

// --- B5: Complementary Harmony ---

/**
 * Returns an array of 2 colors: [base, base+180 degrees].
 * @param {{ h: number, s: number, l: number }} base
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function complementary(base) {
  return [{ ...base }, offsetHue(base, 180)];
}

// --- B6: Analogous Harmony ---

/**
 * Returns an array of 3 colors: [base-30, base, base+30].
 * @param {{ h: number, s: number, l: number }} base
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function analogous(base) {
  return [offsetHue(base, -30), { ...base }, offsetHue(base, 30)];
}

// --- B7: Triadic Harmony ---

/**
 * Returns an array of 3 colors: [base, base+120, base+240].
 * @param {{ h: number, s: number, l: number }} base
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function triadic(base) {
  return [{ ...base }, offsetHue(base, 120), offsetHue(base, 240)];
}

// --- B8: Split-Complementary Harmony ---

/**
 * Returns an array of 3 colors: [base, base+150, base+210].
 * @param {{ h: number, s: number, l: number }} base
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function splitComplementary(base) {
  return [{ ...base }, offsetHue(base, 150), offsetHue(base, 210)];
}

// --- B9: Tetradic Harmony ---

/**
 * Returns an array of 4 colors: [base, base+90, base+180, base+270].
 * @param {{ h: number, s: number, l: number }} base
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function tetradic(base) {
  return [{ ...base }, offsetHue(base, 90), offsetHue(base, 180), offsetHue(base, 270)];
}

// --- B10: Generate Harmony by Name ---

const harmonyFunctions = {
  complementary,
  analogous,
  triadic,
  'split-complementary': splitComplementary,
  tetradic,
};

/**
 * Delegates to the correct harmony function by name.
 * Throws on unknown harmony name.
 * @param {{ h: number, s: number, l: number }} base
 * @param {string} name
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function generateHarmony(base, name) {
  const fn = harmonyFunctions[name];
  if (!fn) {
    throw new Error(`Unknown harmony: "${name}"`);
  }
  return fn(base);
}

// --- B11: Dark Mode Variant ---

/**
 * Returns dark-mode variants of the given colors.
 * Reduces lightness by 20 (min 5), increases saturation by 10 (max 100).
 * @param {{ h: number, s: number, l: number }[]} colors
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function darkVariant(colors) {
  return colors.map(({ h, s, l }) => ({
    h,
    s: Math.min(s + 10, 100),
    l: Math.max(l - 20, 5),
  }));
}

// --- B12: Light Mode Variant ---

/**
 * Returns light-mode variants of the given colors.
 * Increases lightness by 20 (max 95), decreases saturation by 10 (min 0).
 * @param {{ h: number, s: number, l: number }[]} colors
 * @returns {{ h: number, s: number, l: number }[]}
 */
export function lightVariant(colors) {
  return colors.map(({ h, s, l }) => ({
    h,
    s: Math.max(s - 10, 0),
    l: Math.min(l + 20, 95),
  }));
}

// --- B13: Random Base Color ---

/**
 * Returns a random HSL color with s in 50-90 and l in 40-60 (vibrant, mid-tone).
 * @returns {{ h: number, s: number, l: number }}
 */
export function randomBaseColor() {
  return {
    h: Math.floor(Math.random() * 360),
    s: 50 + Math.floor(Math.random() * 41),
    l: 40 + Math.floor(Math.random() * 21),
  };
}

// --- B14: HSL to CSS String ---

/**
 * Returns a CSS-compatible HSL string like "hsl(210, 80%, 50%)".
 * @param {{ h: number, s: number, l: number }} hsl
 * @returns {string}
 */
export function hslToCSS({ h, s, l }) {
  h = normalizeHue(h);
  s = clamp(s, 0, 100);
  l = clamp(l, 0, 100);
  return `hsl(${h}, ${s}%, ${l}%)`;
}
