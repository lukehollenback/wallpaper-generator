import { describe, it, expect } from 'vitest';
import { serialize, deserialize, toShareURL, fromShareURL } from '../../js/core/config.js';

const sampleConfig = {
  version: 1,
  resolution: { width: 1920, height: 1080 },
  palette: {
    base: { h: 210, s: 80, l: 50 },
    harmony: 'triadic',
    colors: [
      { h: 210, s: 80, l: 50 },
      { h: 330, s: 80, l: 50 },
      { h: 90, s: 80, l: 50 },
    ],
  },
  layers: [
    {
      id: 'layer-1',
      patternType: 'gradient',
      patternConfig: { type: 'linear', angle: 45 },
      opacity: 1,
      blendMode: 'source-over',
      filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
    },
  ],
};

describe('config', () => {
  describe('B1: serialize', () => {
    it('produces a string', () => {
      expect(typeof serialize(sampleConfig)).toBe('string');
    });
    it('string is URL-safe (no +, /, =)', () => {
      const s = serialize(sampleConfig);
      expect(s).not.toMatch(/[+/=]/);
    });
    it('string is non-empty', () => {
      expect(serialize(sampleConfig).length).toBeGreaterThan(0);
    });
  });

  describe('B2: deserialize', () => {
    it('returns an object', () => {
      const s = serialize(sampleConfig);
      expect(typeof deserialize(s)).toBe('object');
    });
    it('throws on corrupted base64', () => {
      expect(() => deserialize('!!!invalid!!!')).toThrow();
    });
    it('throws on empty string', () => {
      expect(() => deserialize('')).toThrow();
    });
  });

  describe('B3: round-trip', () => {
    it('deserialize(serialize(config)) equals config', () => {
      const result = deserialize(serialize(sampleConfig));
      expect(result).toEqual(sampleConfig);
    });
    it('handles config with multiple layers', () => {
      const multiLayer = {
        ...sampleConfig,
        layers: [
          ...sampleConfig.layers,
          {
            id: 'layer-2',
            patternType: 'waves',
            patternConfig: { count: 5, amplitude: 100 },
            opacity: 0.7,
            blendMode: 'screen',
            filters: { blur: 2, brightness: 1, contrast: 1.5, hueRotate: 30 },
          },
        ],
      };
      expect(deserialize(serialize(multiLayer))).toEqual(multiLayer);
    });
    it('handles config with empty layers', () => {
      const noLayers = { ...sampleConfig, layers: [] };
      expect(deserialize(serialize(noLayers))).toEqual(noLayers);
    });
    it('handles special characters in text config', () => {
      const withText = {
        ...sampleConfig,
        layers: [{
          id: 'text-1',
          patternType: 'text',
          patternConfig: { content: 'Hello "World" — émojis 🎨' },
          opacity: 1,
          blendMode: 'source-over',
          filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
        }],
      };
      expect(deserialize(serialize(withText))).toEqual(withText);
    });
  });

  describe('B4: toShareURL', () => {
    it('produces URL with #config= fragment', () => {
      const url = toShareURL(sampleConfig, 'https://example.com');
      expect(url).toMatch(/^https:\/\/example\.com#config=.+$/);
    });
    it('URL fragment value is URL-safe', () => {
      const url = toShareURL(sampleConfig, 'https://example.com');
      const hash = url.split('#')[1];
      // Extract the serialized value after "config=".
      const value = hash.split('=').slice(1).join('=');
      expect(value).not.toMatch(/[+/= ]/);
    });
  });

  describe('B5: fromShareURL', () => {
    it('parses config from URL', () => {
      const url = toShareURL(sampleConfig, 'https://example.com');
      expect(fromShareURL(url)).toEqual(sampleConfig);
    });
    it('returns null for URL without config', () => {
      expect(fromShareURL('https://example.com')).toBeNull();
    });
    it('returns null for URL with empty hash', () => {
      expect(fromShareURL('https://example.com#')).toBeNull();
    });
    it('returns null for URL with other hash', () => {
      expect(fromShareURL('https://example.com#section-1')).toBeNull();
    });
  });
});
