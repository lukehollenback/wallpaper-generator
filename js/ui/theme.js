/**
 * Theme Module
 *
 * Handles dark/light mode detection, toggling, and persistence via localStorage.
 * Respects the system preference (prefers-color-scheme) as default, but allows
 * explicit user override stored as `data-theme` on the document element.
 */

const STORAGE_KEY = 'wallpaper-gen-theme';

/**
 * Initialize the theme on page load. Restores a previously saved preference
 * from localStorage, or falls back to the system preference.
 */
export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }
  updateToggleButton();
}

/**
 * Toggle between dark and light mode, persist the choice, and update the UI.
 */
export function toggleTheme() {
  const isDark = getCurrentTheme() === 'dark';
  const next = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(STORAGE_KEY, next);
  updateToggleButton();
}

/**
 * Returns the current effective theme: 'dark' or 'light'.
 * Checks the explicit data-theme attribute first, then the system preference.
 * @returns {'dark'|'light'}
 */
export function getCurrentTheme() {
  const explicit = document.documentElement.getAttribute('data-theme');
  if (explicit) return explicit;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Update the toggle button icon and aria-label to reflect the current theme.
 * Uses Lucide data-lucide attributes rendered by createIcons().
 */
function updateToggleButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = getCurrentTheme() === 'dark';

  const iconName = isDark ? 'sun' : 'moon';
  btn.innerHTML = `<i data-lucide="${iconName}" width="20" height="20"></i>`;

  // Render the icon SVG via Lucide.
  if (window.lucide && window.lucide.createIcons) {
    window.lucide.createIcons();
  }

  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}
