/**
 * Preview Module Tests
 *
 * Verifies the module's export surface.
 */

import { describe, it, expect } from 'vitest';
import { initPreview, updatePreview, getPreviewMode } from '../../js/ui/preview.js';

describe('preview module exports', () => {
  it('exports initPreview as a function', () => {
    expect(typeof initPreview).toBe('function');
  });

  it('exports updatePreview as a function', () => {
    expect(typeof updatePreview).toBe('function');
  });

  it('exports getPreviewMode as a function', () => {
    expect(typeof getPreviewMode).toBe('function');
  });

  it('getPreviewMode defaults to dark', () => {
    expect(getPreviewMode()).toBe('dark');
  });
});
