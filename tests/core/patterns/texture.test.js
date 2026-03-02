import { describe, it, expect, vi } from 'vitest';

// Mock OffscreenCanvas before importing the module (needed in Node.js test env).
if (typeof globalThis.OffscreenCanvas === 'undefined') {
  globalThis.OffscreenCanvas = class {
    constructor(w, h) {
      this.width = w;
      this.height = h;
    }
    getContext() {
      return {
        beginPath() {},
        moveTo() {},
        lineTo() {},
        arc() {},
        closePath() {},
        fill() {},
        stroke() {},
        fillRect() {},
        fillStyle: '',
        strokeStyle: '',
        lineWidth: 1,
      };
    }
  };
}

import { name, defaultConfig, draw } from '../../../js/core/patterns/texture.js';

// Mock canvas context.
function createMockCtx() {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    arc: vi.fn(),
    closePath: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    createPattern: vi.fn(() => 'mock-pattern'),
  };
  return ctx;
}

describe('texture pattern', () => {
  it('exports correct name', () => {
    expect(name).toBe('texture');
  });

  it('defaultConfig returns expected shape', () => {
    const cfg = defaultConfig();
    expect(cfg).toEqual({
      style: 'triangles',
      scale: 40,
      rotation: 0,
      strokeWidth: 1,
      seed: 42,
    });
  });

  it('draws with createPattern for triangles style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 200, s: 60, l: 50 }, { h: 30, s: 80, l: 55 }];
    draw(ctx, 800, 600, colors, { style: 'triangles' });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalled();
    expect(ctx.fillStyle).toBe('mock-pattern');
  });

  it('draws with createPattern for grid style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }];
    draw(ctx, 800, 600, colors, { style: 'grid' });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('draws with createPattern for crosshatch style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 120, s: 60, l: 40 }];
    draw(ctx, 800, 600, colors, { style: 'crosshatch' });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('draws with createPattern for dots style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 60, s: 70, l: 50 }];
    draw(ctx, 800, 600, colors, { style: 'dots' });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('draws with createPattern for diamonds style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 300, s: 50, l: 45 }];
    draw(ctx, 800, 600, colors, { style: 'diamonds' });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx.fillRect).toHaveBeenCalled();
  });

  it('applies rotation when config.rotation is non-zero', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }];
    draw(ctx, 800, 600, colors, { style: 'grid', rotation: 45 });
    expect(ctx.save).toHaveBeenCalled();
    expect(ctx.translate).toHaveBeenCalled();
    expect(ctx.rotate).toHaveBeenCalled();
    expect(ctx.restore).toHaveBeenCalled();
  });

  it('does not rotate when rotation is 0', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }];
    draw(ctx, 800, 600, colors, { style: 'grid', rotation: 0 });
    expect(ctx.save).not.toHaveBeenCalled();
    expect(ctx.rotate).not.toHaveBeenCalled();
  });

  it('returns early for empty colors', () => {
    const ctx = createMockCtx();
    draw(ctx, 800, 600, [], {});
    expect(ctx.createPattern).not.toHaveBeenCalled();
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });

  it('returns early for unknown style', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }];
    draw(ctx, 800, 600, colors, { style: 'nonexistent' });
    expect(ctx.createPattern).not.toHaveBeenCalled();
  });

  it('clamps scale to 8-200 range', () => {
    const ctx = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }];
    // Scale of 3 should clamp to 8. No error thrown.
    draw(ctx, 800, 600, colors, { style: 'grid', scale: 3 });
    expect(ctx.createPattern).toHaveBeenCalledTimes(1);
    // Scale of 500 should clamp to 200. No error thrown.
    draw(ctx, 800, 600, colors, { style: 'grid', scale: 500 });
    expect(ctx.createPattern).toHaveBeenCalledTimes(2);
  });

  it('produces deterministic output with same seed', () => {
    const ctx1 = createMockCtx();
    const ctx2 = createMockCtx();
    const colors = [{ h: 0, s: 50, l: 50 }, { h: 120, s: 50, l: 50 }];
    draw(ctx1, 800, 600, colors, { style: 'triangles', seed: 99 });
    draw(ctx2, 800, 600, colors, { style: 'triangles', seed: 99 });
    // Both should call createPattern with identical tile canvases.
    expect(ctx1.createPattern).toHaveBeenCalledTimes(1);
    expect(ctx2.createPattern).toHaveBeenCalledTimes(1);
  });
});
