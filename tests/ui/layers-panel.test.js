/**
 * Layers Panel Module Tests
 *
 * Verifies the module's export surface. The layers panel depends heavily on DOM
 * elements and the pattern registry, so full integration testing requires a browser.
 * These tests verify the contract: correct function exports exist.
 */

import { describe, it, expect } from 'vitest';
import { initLayersPanel, renderLayers } from '../../js/ui/layers-panel.js';

describe('layers-panel module exports', () => {
  it('exports initLayersPanel as a function', () => {
    expect(typeof initLayersPanel).toBe('function');
  });

  it('exports renderLayers as a function', () => {
    expect(typeof renderLayers).toBe('function');
  });
});
