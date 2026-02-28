import { describe, it, expect } from 'vitest';
import {
  createLayer, createStack, addLayer, removeLayer,
  reorderLayer, duplicateLayer, updateLayer, getFilterCSS,
  VALID_BLEND_MODES,
} from '../../js/core/layers.js';

describe('layers', () => {
  describe('B1: createLayer', () => {
    it('creates layer with defaults', () => {
      const layer = createLayer('gradient');
      expect(layer.id).toBeTruthy();
      expect(typeof layer.id).toBe('string');
      expect(layer.patternType).toBe('gradient');
      expect(layer.patternConfig).toEqual({});
      expect(layer.opacity).toBe(1);
      expect(layer.blendMode).toBe('source-over');
    });
    it('accepts custom patternConfig', () => {
      const layer = createLayer('geometric', { shape: 'hexagon' });
      expect(layer.patternConfig).toEqual({ shape: 'hexagon' });
    });
    it('generates unique ids', () => {
      const a = createLayer('gradient');
      const b = createLayer('gradient');
      expect(a.id).not.toBe(b.id);
    });
  });

  describe('B2: opacity clamping', () => {
    it('clamps opacity below 0 to 0', () => {
      const layer = createLayer('gradient');
      const stack = updateLayer(createStack([layer]), layer.id, { opacity: -0.5 });
      expect(stack.find(l => l.id === layer.id).opacity).toBe(0);
    });
    it('clamps opacity above 1 to 1', () => {
      const layer = createLayer('gradient');
      const stack = updateLayer(createStack([layer]), layer.id, { opacity: 2 });
      expect(stack.find(l => l.id === layer.id).opacity).toBe(1);
    });
    it('accepts valid opacity', () => {
      const layer = createLayer('gradient');
      const stack = updateLayer(createStack([layer]), layer.id, { opacity: 0.5 });
      expect(stack.find(l => l.id === layer.id).opacity).toBe(0.5);
    });
  });

  describe('B3: valid blend modes', () => {
    it('accepts all valid blend modes', () => {
      const layer = createLayer('gradient');
      for (const mode of VALID_BLEND_MODES) {
        const stack = updateLayer(createStack([layer]), layer.id, { blendMode: mode });
        expect(stack.find(l => l.id === layer.id).blendMode).toBe(mode);
      }
    });
    it('throws on invalid blend mode', () => {
      const layer = createLayer('gradient');
      expect(() => updateLayer(createStack([layer]), layer.id, { blendMode: 'invalid' })).toThrow();
    });
  });

  describe('B4: addLayer', () => {
    it('adds layer to top of stack', () => {
      const stack = createStack();
      const layer = createLayer('gradient');
      const result = addLayer(stack, layer);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(layer.id);
    });
    it('appends to existing stack', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = addLayer(createStack([a]), b);
      expect(stack).toHaveLength(2);
      expect(stack[1].id).toBe(b.id);
    });
    it('returns new array (immutable)', () => {
      const original = createStack();
      const result = addLayer(original, createLayer('gradient'));
      expect(result).not.toBe(original);
    });
  });

  describe('B5: removeLayer', () => {
    it('removes by id', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = removeLayer(stack, a.id);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(b.id);
    });
    it('throws if id not found', () => {
      expect(() => removeLayer(createStack(), 'nonexistent')).toThrow();
    });
  });

  describe('B6: reorderLayer', () => {
    it('moves layer to new index', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const c = createLayer('noise');
      const stack = createStack([a, b, c]);
      const result = reorderLayer(stack, c.id, 0);
      expect(result[0].id).toBe(c.id);
      expect(result[1].id).toBe(a.id);
      expect(result[2].id).toBe(b.id);
    });
    it('clamps index above range', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = reorderLayer(stack, a.id, 99);
      expect(result[1].id).toBe(a.id);
    });
    it('clamps index below range', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = reorderLayer(stack, b.id, -5);
      expect(result[0].id).toBe(b.id);
    });
  });

  describe('B7: duplicateLayer', () => {
    it('creates copy with new id above original', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = duplicateLayer(stack, a.id);
      expect(result).toHaveLength(3);
      expect(result[0].id).toBe(a.id);
      expect(result[1].patternType).toBe('gradient');
      expect(result[1].id).not.toBe(a.id);
      expect(result[2].id).toBe(b.id);
    });
    it('copies patternConfig deeply', () => {
      const a = createLayer('geometric', { shape: 'hexagon', nested: { x: 1 } });
      const stack = createStack([a]);
      const result = duplicateLayer(stack, a.id);
      expect(result[1].patternConfig).toEqual(a.patternConfig);
      expect(result[1].patternConfig).not.toBe(a.patternConfig);
    });
  });

  describe('B8: updateLayer', () => {
    it('merges partial updates', () => {
      const layer = createLayer('gradient');
      const stack = updateLayer(createStack([layer]), layer.id, { opacity: 0.7 });
      const updated = stack.find(l => l.id === layer.id);
      expect(updated.opacity).toBe(0.7);
      expect(updated.blendMode).toBe('source-over');
    });
    it('can update patternConfig', () => {
      const layer = createLayer('gradient', { angle: 45 });
      const stack = updateLayer(createStack([layer]), layer.id, {
        patternConfig: { angle: 90 },
      });
      expect(stack.find(l => l.id === layer.id).patternConfig).toEqual({ angle: 90 });
    });
    it('can update filters', () => {
      const layer = createLayer('gradient');
      const stack = updateLayer(createStack([layer]), layer.id, {
        filters: { blur: 5, brightness: 1, contrast: 1, hueRotate: 0 },
      });
      expect(stack.find(l => l.id === layer.id).filters.blur).toBe(5);
    });
  });

  describe('B9: filter defaults', () => {
    it('defaults filters to identity values', () => {
      const layer = createLayer('gradient');
      expect(layer.filters).toEqual({
        blur: 0,
        brightness: 1,
        contrast: 1,
        hueRotate: 0,
      });
    });
  });

  describe('B10: getFilterCSS', () => {
    it('returns empty string for default filters', () => {
      const layer = createLayer('gradient');
      expect(getFilterCSS(layer)).toBe('');
    });
    it('returns CSS string for non-default blur', () => {
      const layer = createLayer('gradient');
      layer.filters = { blur: 2, brightness: 1, contrast: 1, hueRotate: 0 };
      expect(getFilterCSS(layer)).toContain('blur(2px)');
    });
    it('returns CSS string for non-default brightness', () => {
      const layer = createLayer('gradient');
      layer.filters = { blur: 0, brightness: 1.2, contrast: 1, hueRotate: 0 };
      expect(getFilterCSS(layer)).toContain('brightness(1.2)');
    });
    it('returns CSS string with multiple non-default filters', () => {
      const layer = createLayer('gradient');
      layer.filters = { blur: 2, brightness: 1.2, contrast: 1, hueRotate: 0 };
      const css = getFilterCSS(layer);
      expect(css).toContain('blur(2px)');
      expect(css).toContain('brightness(1.2)');
    });
    it('includes hue-rotate when non-default', () => {
      const layer = createLayer('gradient');
      layer.filters = { blur: 0, brightness: 1, contrast: 1, hueRotate: 45 };
      expect(getFilterCSS(layer)).toContain('hue-rotate(45deg)');
    });
  });
});
