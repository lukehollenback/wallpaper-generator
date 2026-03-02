import { describe, it, expect, vi } from 'vitest';
import { renderStack, computeOutputDimensions } from '../../js/core/renderer.js';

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

  describe('B5: computeOutputDimensions', () => {
    it('returns resolution when ratio is auto', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, 'auto');
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('returns resolution when ratio is null', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, null);
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('returns same dimensions when ratio matches resolution', () => {
      // 1920/1080 ≈ 16:9.
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, '16:9');
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('computes square output from landscape resolution', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, '1:1');
      expect(result).toEqual({ width: 1920, height: 1920 });
    });

    it('computes portrait output from landscape resolution', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, '9:16');
      expect(result).toEqual({ width: 1080, height: 1920 });
    });

    it('computes landscape output from portrait resolution', () => {
      const result = computeOutputDimensions({ width: 1080, height: 1920 }, '16:9');
      expect(result).toEqual({ width: 1920, height: 1080 });
    });

    it('computes square output from portrait resolution', () => {
      const result = computeOutputDimensions({ width: 1080, height: 1920 }, '1:1');
      expect(result).toEqual({ width: 1920, height: 1920 });
    });

    it('computes 3:2 output from landscape resolution', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, '3:2');
      expect(result).toEqual({ width: 1920, height: 1280 });
    });

    it('handles invalid ratio string gracefully', () => {
      const result = computeOutputDimensions({ width: 1920, height: 1080 }, 'invalid');
      expect(result).toEqual({ width: 1920, height: 1080 });
    });
  });
});
