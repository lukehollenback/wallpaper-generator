import { describe, it, expect, vi } from 'vitest';
import {
  mulberry32,
  generateJitteredGrid,
  triangulate,
  computeFaceShading,
  renderTriangles,
} from '../../../js/core/patterns/lowpoly-utils.js';
import { draw, defaultConfig, name } from '../../../js/core/patterns/lowpoly.js';

// --- lowpoly-utils ---

describe('lowpoly-utils', () => {
  describe('mulberry32', () => {
    it('produces deterministic output for same seed', () => {
      const r1 = mulberry32(42);
      const r2 = mulberry32(42);
      expect(r1()).toBe(r2());
      expect(r1()).toBe(r2());
    });

    it('produces different output for different seeds', () => {
      const r1 = mulberry32(42);
      const r2 = mulberry32(99);
      expect(r1()).not.toBe(r2());
    });

    it('returns values in [0, 1)', () => {
      const rand = mulberry32(7);
      for (let i = 0; i < 100; i++) {
        const v = rand();
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThan(1);
      }
    });
  });

  describe('generateJitteredGrid', () => {
    it('returns points covering the canvas area', () => {
      const rand = mulberry32(42);
      const points = generateJitteredGrid(200, 100, 50, 0.5, rand);
      expect(points.length).toBeGreaterThan(0);
      // Some points should be within the canvas bounds.
      const inside = points.filter(
        (p) => p.x >= 0 && p.x <= 200 && p.y >= 0 && p.y <= 100
      );
      expect(inside.length).toBeGreaterThan(0);
    });

    it('produces more points with smaller cell size', () => {
      const r1 = mulberry32(42);
      const r2 = mulberry32(42);
      const big = generateJitteredGrid(200, 100, 100, 0.5, r1);
      const small = generateJitteredGrid(200, 100, 25, 0.5, r2);
      expect(small.length).toBeGreaterThan(big.length);
    });
  });

  describe('triangulate', () => {
    it('returns triangles for a simple point set', () => {
      const points = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 100, y: 100 },
        { x: 0, y: 100 },
        { x: 50, y: 50 },
      ];
      const tris = triangulate(points);
      expect(tris.length).toBeGreaterThan(0);
      // Each triangle should have 3 valid indices.
      for (const [a, b, c] of tris) {
        expect(a).toBeGreaterThanOrEqual(0);
        expect(a).toBeLessThan(points.length);
        expect(b).toBeGreaterThanOrEqual(0);
        expect(b).toBeLessThan(points.length);
        expect(c).toBeGreaterThanOrEqual(0);
        expect(c).toBeLessThan(points.length);
      }
    });

    it('returns empty array for fewer than 3 points', () => {
      expect(triangulate([{ x: 0, y: 0 }])).toEqual([]);
      expect(triangulate([])).toEqual([]);
    });

    it('triangulates 3 points into exactly 1 triangle', () => {
      const points = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 50, y: 100 },
      ];
      const tris = triangulate(points);
      expect(tris.length).toBe(1);
    });

    it('produces consistent triangulation for same input', () => {
      const points = [
        { x: 10, y: 10 },
        { x: 90, y: 15 },
        { x: 85, y: 90 },
        { x: 15, y: 85 },
        { x: 50, y: 50 },
      ];
      const t1 = triangulate(points);
      const t2 = triangulate(points);
      expect(t1).toEqual(t2);
    });
  });

  describe('computeFaceShading', () => {
    it('returns a number between -1 and 1', () => {
      const a = { x: 0, y: 0 };
      const b = { x: 100, y: 0 };
      const c = { x: 50, y: 100 };
      const shade = computeFaceShading(a, b, c, 135, 1.0);
      expect(shade).toBeGreaterThanOrEqual(-1);
      expect(shade).toBeLessThanOrEqual(1);
    });

    it('returns 0 for degenerate (zero-area) triangle', () => {
      const a = { x: 0, y: 0 };
      const b = { x: 100, y: 0 };
      const c = { x: 50, y: 0 };
      const shade = computeFaceShading(a, b, c, 135, 1.0);
      expect(shade).toBe(0);
    });

    it('varies with light angle', () => {
      const a = { x: 0, y: 0 };
      const b = { x: 100, y: 0 };
      const c = { x: 50, y: 100 };
      const s1 = computeFaceShading(a, b, c, 0, 1.0);
      const s2 = computeFaceShading(a, b, c, 180, 1.0);
      expect(s1).not.toBe(s2);
    });

    it('scales with light intensity', () => {
      const a = { x: 0, y: 0 };
      const b = { x: 100, y: 0 };
      const c = { x: 50, y: 100 };
      const full = computeFaceShading(a, b, c, 135, 1.0);
      const half = computeFaceShading(a, b, c, 135, 0.5);
      expect(Math.abs(half)).toBeCloseTo(Math.abs(full) * 0.5, 5);
    });
  });

  describe('renderTriangles', () => {
    it('draws triangles onto context', () => {
      const ctx = {
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        closePath: vi.fn(),
        fill: vi.fn(),
        stroke: vi.fn(),
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
      };
      const points = [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
        { x: 50, y: 100 },
      ];
      const triangles = [[0, 1, 2]];
      const colors = [{ h: 200, s: 50, l: 50 }];
      const rand = mulberry32(42);

      renderTriangles(ctx, points, triangles, colors, 135, 0.7, 0.6, rand);

      expect(ctx.beginPath).toHaveBeenCalledTimes(1);
      expect(ctx.fill).toHaveBeenCalledTimes(1);
      expect(ctx.stroke).toHaveBeenCalledTimes(1);
    });

    it('does nothing with empty colors', () => {
      const ctx = { beginPath: vi.fn(), fill: vi.fn() };
      const rand = mulberry32(42);
      renderTriangles(ctx, [], [], [], 0, 0.5, 0.5, rand);
      expect(ctx.beginPath).not.toHaveBeenCalled();
    });
  });
});

// --- lowpoly pattern ---

describe('lowpoly pattern', () => {
  it('exports required interface', () => {
    expect(name).toBe('lowpoly');
    expect(typeof draw).toBe('function');
    expect(typeof defaultConfig).toBe('function');
  });

  it('returns sensible defaults', () => {
    const cfg = defaultConfig();
    expect(cfg.cellSize).toBe(60);
    expect(cfg.jitter).toBe(0.8);
    expect(cfg.lightAngle).toBe(135);
    expect(cfg.lightIntensity).toBe(0.7);
    expect(cfg.contrast).toBe(0.6);
    expect(cfg.seed).toBe(42);
  });

  it('draws triangles onto the canvas', () => {
    const ctx = {
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
    };
    const colors = [{ h: 200, s: 50, l: 50 }, { h: 120, s: 60, l: 40 }];

    draw(ctx, 200, 200, colors, { cellSize: 80, seed: 7 });

    expect(ctx.beginPath).toHaveBeenCalled();
    expect(ctx.fill).toHaveBeenCalled();
  });

  it('does nothing with empty colors', () => {
    const ctx = { beginPath: vi.fn(), fill: vi.fn() };
    draw(ctx, 200, 200, [], {});
    expect(ctx.beginPath).not.toHaveBeenCalled();
  });

  it('produces deterministic output for same seed', () => {
    const calls1 = [];
    const calls2 = [];

    const makeCtx = (calls) => ({
      beginPath: vi.fn(),
      moveTo: vi.fn((...args) => calls.push(['moveTo', ...args])),
      lineTo: vi.fn((...args) => calls.push(['lineTo', ...args])),
      closePath: vi.fn(),
      fill: vi.fn(),
      stroke: vi.fn(),
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
    });

    const colors = [{ h: 200, s: 50, l: 50 }];
    draw(makeCtx(calls1), 200, 200, colors, { cellSize: 80, seed: 42 });
    draw(makeCtx(calls2), 200, 200, colors, { cellSize: 80, seed: 42 });

    expect(calls1).toEqual(calls2);
  });
});
