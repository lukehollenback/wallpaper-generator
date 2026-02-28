/**
 * Theme Module Tests
 *
 * Tests the theme module's exports, localStorage persistence, and DOM attribute
 * management using a minimal jsdom-like mock environment.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock DOM and localStorage before importing the module.
let storedTheme = null;
const mockElement = {
  setAttribute: vi.fn(),
  getAttribute: vi.fn(() => null),
};
const mockButton = {
  textContent: '',
  setAttribute: vi.fn(),
};

beforeEach(() => {
  storedTheme = null;
  mockElement.setAttribute.mockClear();
  mockElement.getAttribute.mockClear();
  mockButton.textContent = '';
  mockButton.setAttribute.mockClear();

  // Mock globals.
  globalThis.localStorage = {
    getItem: vi.fn((key) => (key === 'wallpaper-gen-theme' ? storedTheme : null)),
    setItem: vi.fn((key, val) => {
      if (key === 'wallpaper-gen-theme') storedTheme = val;
    }),
  };
  globalThis.document = {
    documentElement: mockElement,
    getElementById: vi.fn((id) => {
      if (id === 'theme-toggle') return mockButton;
      return null;
    }),
  };
  globalThis.window = {
    matchMedia: vi.fn(() => ({ matches: false })),
  };
});

describe('theme module', () => {
  it('exports initTheme, toggleTheme, and getCurrentTheme', async () => {
    const mod = await import('../../js/ui/theme.js');
    expect(typeof mod.initTheme).toBe('function');
    expect(typeof mod.toggleTheme).toBe('function');
    expect(typeof mod.getCurrentTheme).toBe('function');
  });

  it('getCurrentTheme returns light when no explicit theme and prefers-color-scheme is light', async () => {
    mockElement.getAttribute.mockReturnValue(null);
    globalThis.window.matchMedia = vi.fn(() => ({ matches: false }));
    // Re-import to get fresh binding.
    const { getCurrentTheme } = await import('../../js/ui/theme.js');
    expect(getCurrentTheme()).toBe('light');
  });

  it('getCurrentTheme returns dark when explicit data-theme is dark', async () => {
    mockElement.getAttribute.mockReturnValue('dark');
    const { getCurrentTheme } = await import('../../js/ui/theme.js');
    expect(getCurrentTheme()).toBe('dark');
  });

  it('initTheme restores saved theme from localStorage', async () => {
    storedTheme = 'dark';
    const { initTheme } = await import('../../js/ui/theme.js');
    initTheme();
    expect(mockElement.setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
  });

  it('initTheme does not set data-theme when nothing is saved', async () => {
    storedTheme = null;
    const { initTheme } = await import('../../js/ui/theme.js');
    initTheme();
    // setAttribute should only be called for the button aria-label, not for data-theme.
    const dataThemeCalls = mockElement.setAttribute.mock.calls.filter(
      ([attr]) => attr === 'data-theme',
    );
    expect(dataThemeCalls.length).toBe(0);
  });
});
