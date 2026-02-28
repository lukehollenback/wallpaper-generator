/**
 * Download Module Tests
 *
 * Verifies the module's export surface.
 */

import { describe, it, expect } from 'vitest';
import { initDownload } from '../../js/ui/download.js';

describe('download module exports', () => {
  it('exports initDownload as a function', () => {
    expect(typeof initDownload).toBe('function');
  });
});
