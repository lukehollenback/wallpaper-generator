import { describe, it, expect, vi } from 'vitest';
import { renderStack, computeCropDimensions } from '../../js/core/renderer.js';

// Mock canvas context that records calls.
function createMockCtx() {
  return {
    save: vi.fn(),
    restore: vi.fn(),
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    filter: 'none',
  };
}

// Mock pattern registry.
function createMockRegistry() {
  const drawFn = vi.fn();
  return {
    get: vi.fn(() => ({ draw: drawFn })),
    _drawFn: drawFn,
  };
}

describe('renderer', () => {
  describe('B1: renderStack', () => {
    it('calls draw for each layer in order', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const colors = [{ h: 0, s: 50, l: 50 }];
      const layers = [
        {
          id: '1', patternType: 'gradient', patternConfig: {},
          opacity: 0.8, blendMode: 'multiply',
          filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
        },
        {
          id: '2', patternType: 'waves', patternConfig: {},
          opacity: 0.5, blendMode: 'screen',
          filters: { blur: 2, brightness: 1, contrast: 1, hueRotate: 0 },
        },
      ];

      renderStack(ctx, 1920, 1080, colors, layers, registry);

      expect(ctx.save).toHaveBeenCalledTimes(2);
      expect(ctx.restore).toHaveBeenCalledTimes(2);
      expect(registry.get).toHaveBeenCalledWith('gradient');
      expect(registry.get).toHaveBeenCalledWith('waves');
      expect(registry._drawFn).toHaveBeenCalledTimes(2);
    });

    it('sets globalAlpha and globalCompositeOperation per layer', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const layers = [
        {
          id: '1', patternType: 'gradient', patternConfig: {},
          opacity: 0.3, blendMode: 'overlay',
          filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
        },
      ];

      // Capture values when draw is called.
      let capturedAlpha, capturedBlend;
      registry._drawFn.mockImplementation(() => {
        capturedAlpha = ctx.globalAlpha;
        capturedBlend = ctx.globalCompositeOperation;
      });

      renderStack(ctx, 800, 600, [], layers, registry);

      expect(capturedAlpha).toBe(0.3);
      expect(capturedBlend).toBe('overlay');
    });

    it('applies CSS filter string when filters are non-default', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const layers = [
        {
          id: '1', patternType: 'gradient', patternConfig: {},
          opacity: 1, blendMode: 'source-over',
          filters: { blur: 5, brightness: 1.2, contrast: 0.9, hueRotate: 45 },
        },
      ];

      let capturedFilter;
      registry._drawFn.mockImplementation(() => {
        capturedFilter = ctx.filter;
      });

      renderStack(ctx, 800, 600, [], layers, registry);

      expect(capturedFilter).toContain('blur(5px)');
      expect(capturedFilter).toContain('brightness(1.2)');
      expect(capturedFilter).toContain('contrast(0.9)');
      expect(capturedFilter).toContain('hue-rotate(45deg)');
    });

    it('does not set filter when all filters are at defaults', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const layers = [
        {
          id: '1', patternType: 'gradient', patternConfig: {},
          opacity: 1, blendMode: 'source-over',
          filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
        },
      ];

      let capturedFilter;
      registry._drawFn.mockImplementation(() => {
        capturedFilter = ctx.filter;
      });

      renderStack(ctx, 800, 600, [], layers, registry);

      // Filter should remain 'none' (the initial value) since nothing non-default was set.
      expect(capturedFilter).toBe('none');
    });

    it('handles empty layer stack', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      renderStack(ctx, 800, 600, [], [], registry);
      expect(ctx.save).not.toHaveBeenCalled();
      expect(registry._drawFn).not.toHaveBeenCalled();
    });

    it('passes correct arguments to pattern draw function', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const colors = [{ h: 120, s: 80, l: 50 }];
      const patternConfig = { type: 'radial', x: 0.3, y: 0.7 };
      const layers = [
        {
          id: '1', patternType: 'gradient', patternConfig,
          opacity: 1, blendMode: 'source-over',
          filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
        },
      ];

      renderStack(ctx, 1920, 1080, colors, layers, registry);

      expect(registry._drawFn).toHaveBeenCalledWith(ctx, 1920, 1080, colors, patternConfig);
    });

    it('restores context even if many layers are rendered', () => {
      const ctx = createMockCtx();
      const registry = createMockRegistry();
      const layers = Array.from({ length: 5 }, (_, i) => ({
        id: String(i),
        patternType: 'gradient',
        patternConfig: {},
        opacity: 0.5,
        blendMode: 'source-over',
        filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
      }));

      renderStack(ctx, 800, 600, [], layers, registry);

      expect(ctx.save).toHaveBeenCalledTimes(5);
      expect(ctx.restore).toHaveBeenCalledTimes(5);
    });
  });

  describe('B5: computeCropDimensions', () => {
    it('returns target dimensions when ratio is auto', () => {
      const result = computeCropDimensions(1920, 1080, 'auto');
      expect(result).toEqual({ internalW: 1920, internalH: 1080, srcX: 0, srcY: 0 });
    });

    it('returns target dimensions when ratio is null', () => {
      const result = computeCropDimensions(1920, 1080, null);
      expect(result).toEqual({ internalW: 1920, internalH: 1080, srcX: 0, srcY: 0 });
    });

    it('returns target dimensions when ratio matches aspect', () => {
      // 1920/1080 ≈ 16:9.
      const result = computeCropDimensions(1920, 1080, '16:9');
      expect(result).toEqual({ internalW: 1920, internalH: 1080, srcX: 0, srcY: 0 });
    });

    it('extends width for wider ratio on portrait target', () => {
      // Target: 1080×1920 (portrait). Render ratio: 16:9 (landscape).
      // Internal: 1920 * 16/9 ≈ 3413 × 1920.
      const result = computeCropDimensions(1080, 1920, '16:9');
      expect(result.internalW).toBeGreaterThan(1080);
      expect(result.internalH).toBe(1920);
      // Default center crop.
      expect(result.srcX).toBeGreaterThan(0);
      expect(result.srcY).toBe(0);
    });

    it('extends height for taller ratio on landscape target', () => {
      // Target: 1920×1080 (landscape). Render ratio: 9:16 (portrait).
      // Internal: 1920 × 1920/(9/16) = 1920 × 3413.
      const result = computeCropDimensions(1920, 1080, '9:16');
      expect(result.internalW).toBe(1920);
      expect(result.internalH).toBeGreaterThan(1080);
      expect(result.srcX).toBe(0);
      expect(result.srcY).toBeGreaterThan(0);
    });

    it('respects offsetX for horizontal crop position', () => {
      const left = computeCropDimensions(1080, 1920, '16:9', 0, 0.5);
      const right = computeCropDimensions(1080, 1920, '16:9', 1, 0.5);
      expect(left.srcX).toBe(0);
      expect(right.srcX).toBeGreaterThan(left.srcX);
    });

    it('respects offsetY for vertical crop position', () => {
      const top = computeCropDimensions(1920, 1080, '9:16', 0.5, 0);
      const bottom = computeCropDimensions(1920, 1080, '9:16', 0.5, 1);
      expect(top.srcY).toBe(0);
      expect(bottom.srcY).toBeGreaterThan(top.srcY);
    });

    it('handles 1:1 square ratio on landscape target', () => {
      const result = computeCropDimensions(1920, 1080, '1:1');
      // 1:1 is taller than 16:9, so height extends.
      expect(result.internalW).toBe(1920);
      expect(result.internalH).toBe(1920);
    });

    it('handles invalid ratio string gracefully', () => {
      const result = computeCropDimensions(1920, 1080, 'invalid');
      expect(result).toEqual({ internalW: 1920, internalH: 1080, srcX: 0, srcY: 0 });
    });
  });
});
