/**
 * Controls Module Tests
 *
 * Verifies the module's export surface. The controls module depends heavily on DOM
 * elements so full integration testing requires a browser. These tests verify the
 * contract: correct function exports exist.
 */

import { describe, it, expect } from 'vitest';
import { initControls, renderPalette } from '../../js/ui/controls.js';

describe('controls module exports', () => {
  it('exports initControls as a function', () => {
    expect(typeof initControls).toBe('function');
  });

  it('exports renderPalette as a function', () => {
    expect(typeof renderPalette).toBe('function');
  });
});
