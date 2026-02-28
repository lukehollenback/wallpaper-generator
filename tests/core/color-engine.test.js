import { describe, it, expect } from 'vitest';
import {
  hslToRgb, rgbToHsl, hslToHex, hexToHsl,
  complementary, analogous, triadic, splitComplementary, tetradic,
  generateHarmony, darkVariant, lightVariant, randomBaseColor, hslToCSS,
} from '../../js/core/color-engine.js';

describe('color-engine', () => {
  describe('B1: hslToRgb', () => {
    it('converts pure red', () => {
      expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    });
    it('converts pure green', () => {
      expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    });
    it('converts pure blue', () => {
      expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
    });
    it('converts white', () => {
      expect(hslToRgb({ h: 0, s: 0, l: 100 })).toEqual({ r: 255, g: 255, b: 255 });
    });
    it('converts black', () => {
      expect(hslToRgb({ h: 0, s: 0, l: 0 })).toEqual({ r: 0, g: 0, b: 0 });
    });
    it('wraps hue > 360', () => {
      expect(hslToRgb({ h: 480, s: 100, l: 50 })).toEqual(hslToRgb({ h: 120, s: 100, l: 50 }));
    });
    it('wraps negative hue', () => {
      expect(hslToRgb({ h: -60, s: 100, l: 50 })).toEqual(hslToRgb({ h: 300, s: 100, l: 50 }));
    });
    it('clamps saturation above 100', () => {
      expect(hslToRgb({ h: 0, s: 150, l: 50 })).toEqual(hslToRgb({ h: 0, s: 100, l: 50 }));
    });
    it('clamps lightness below 0', () => {
      expect(hslToRgb({ h: 0, s: 50, l: -10 })).toEqual(hslToRgb({ h: 0, s: 50, l: 0 }));
    });
  });

  describe('B2: rgbToHsl', () => {
    it('converts pure red', () => {
      const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('converts gray', () => {
      const hsl = rgbToHsl({ r: 128, g: 128, b: 128 });
      expect(hsl.s).toBeCloseTo(0, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('converts white', () => {
      const hsl = rgbToHsl({ r: 255, g: 255, b: 255 });
      expect(hsl.l).toBeCloseTo(100, 0);
    });
    it('converts black', () => {
      const hsl = rgbToHsl({ r: 0, g: 0, b: 0 });
      expect(hsl.l).toBeCloseTo(0, 0);
    });
    it('clamps values > 255', () => {
      const hsl = rgbToHsl({ r: 300, g: 0, b: 0 });
      expect(hsl).toEqual(rgbToHsl({ r: 255, g: 0, b: 0 }));
    });
  });

  describe('B3: hslToHex', () => {
    it('converts red to #ff0000', () => {
      expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#ff0000');
    });
    it('converts white to #ffffff', () => {
      expect(hslToHex({ h: 0, s: 0, l: 100 })).toBe('#ffffff');
    });
    it('converts black to #000000', () => {
      expect(hslToHex({ h: 0, s: 0, l: 0 })).toBe('#000000');
    });
  });

  describe('B4: hexToHsl', () => {
    it('converts #ff0000 to red HSL', () => {
      const hsl = hexToHsl('#ff0000');
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('handles short hex #f00', () => {
      const hsl = hexToHsl('#f00');
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
    });
    it('throws on invalid hex', () => {
      expect(() => hexToHsl('not-a-hex')).toThrow();
    });
    it('throws on empty string', () => {
      expect(() => hexToHsl('')).toThrow();
    });
  });

  describe('B5: complementary', () => {
    it('returns 2 colors with 180 degree offset', () => {
      const colors = complementary({ h: 60, s: 80, l: 50 });
      expect(colors).toHaveLength(2);
      expect(colors[0]).toEqual({ h: 60, s: 80, l: 50 });
      expect(colors[1]).toEqual({ h: 240, s: 80, l: 50 });
    });
    it('wraps hue past 360', () => {
      const colors = complementary({ h: 200, s: 80, l: 50 });
      expect(colors[1].h).toBe(20);
    });
  });

  describe('B6: analogous', () => {
    it('returns 3 colors with +/-30 degree offsets', () => {
      const colors = analogous({ h: 180, s: 70, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(150);
      expect(colors[1].h).toBe(180);
      expect(colors[2].h).toBe(210);
    });
    it('wraps negative hue', () => {
      const colors = analogous({ h: 10, s: 70, l: 50 });
      expect(colors[0].h).toBe(340);
    });
  });

  describe('B7: triadic', () => {
    it('returns 3 colors with 120 degree offsets', () => {
      const colors = triadic({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(0);
      expect(colors[1].h).toBe(120);
      expect(colors[2].h).toBe(240);
    });
  });

  describe('B8: splitComplementary', () => {
    it('returns 3 colors with 150 and 210 degree offsets', () => {
      const colors = splitComplementary({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(0);
      expect(colors[1].h).toBe(150);
      expect(colors[2].h).toBe(210);
    });
  });

  describe('B9: tetradic', () => {
    it('returns 4 colors with 90 degree offsets', () => {
      const colors = tetradic({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(4);
      expect(colors.map(c => c.h)).toEqual([0, 90, 180, 270]);
    });
  });

  describe('B10: generateHarmony', () => {
    it('delegates to named harmony', () => {
      const base = { h: 60, s: 80, l: 50 };
      expect(generateHarmony(base, 'complementary')).toEqual(complementary(base));
      expect(generateHarmony(base, 'triadic')).toEqual(triadic(base));
      expect(generateHarmony(base, 'analogous')).toEqual(analogous(base));
      expect(generateHarmony(base, 'split-complementary')).toEqual(splitComplementary(base));
      expect(generateHarmony(base, 'tetradic')).toEqual(tetradic(base));
    });
    it('throws on unknown harmony', () => {
      expect(() => generateHarmony({ h: 0, s: 0, l: 0 }, 'invalid')).toThrow();
    });
  });

  describe('B11: darkVariant', () => {
    it('reduces lightness by 20 and increases saturation by 10', () => {
      const colors = [{ h: 200, s: 70, l: 60 }];
      const dark = darkVariant(colors);
      expect(dark[0]).toEqual({ h: 200, s: 80, l: 40 });
    });
    it('clamps lightness to min 5', () => {
      const colors = [{ h: 0, s: 50, l: 10 }];
      expect(darkVariant(colors)[0].l).toBe(5);
    });
    it('clamps saturation to max 100', () => {
      const colors = [{ h: 0, s: 95, l: 50 }];
      expect(darkVariant(colors)[0].s).toBe(100);
    });
    it('handles multiple colors', () => {
      const colors = [{ h: 0, s: 50, l: 50 }, { h: 120, s: 60, l: 70 }];
      const dark = darkVariant(colors);
      expect(dark).toHaveLength(2);
      expect(dark[0]).toEqual({ h: 0, s: 60, l: 30 });
      expect(dark[1]).toEqual({ h: 120, s: 70, l: 50 });
    });
  });

  describe('B12: lightVariant', () => {
    it('increases lightness by 20 and decreases saturation by 10', () => {
      const colors = [{ h: 200, s: 70, l: 60 }];
      const light = lightVariant(colors);
      expect(light[0]).toEqual({ h: 200, s: 60, l: 80 });
    });
    it('clamps lightness to max 95', () => {
      const colors = [{ h: 0, s: 50, l: 90 }];
      expect(lightVariant(colors)[0].l).toBe(95);
    });
    it('clamps saturation to min 0', () => {
      const colors = [{ h: 0, s: 5, l: 50 }];
      expect(lightVariant(colors)[0].s).toBe(0);
    });
  });

  describe('B13: randomBaseColor', () => {
    it('returns HSL with s in 50-90 and l in 40-60', () => {
      for (let i = 0; i < 20; i++) {
        const color = randomBaseColor();
        expect(color.h).toBeGreaterThanOrEqual(0);
        expect(color.h).toBeLessThan(360);
        expect(color.s).toBeGreaterThanOrEqual(50);
        expect(color.s).toBeLessThanOrEqual(90);
        expect(color.l).toBeGreaterThanOrEqual(40);
        expect(color.l).toBeLessThanOrEqual(60);
      }
    });
  });

  describe('B14: hslToCSS', () => {
    it('returns CSS hsl string', () => {
      expect(hslToCSS({ h: 210, s: 80, l: 50 })).toBe('hsl(210, 80%, 50%)');
    });
    it('handles zero values', () => {
      expect(hslToCSS({ h: 0, s: 0, l: 0 })).toBe('hsl(0, 0%, 0%)');
    });
  });
});
