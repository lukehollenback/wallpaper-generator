/**
 * Icons Module
 *
 * Provides a thin wrapper around the Lucide icon library (loaded globally via CDN).
 * Used by UI modules to create consistent SVG icons programmatically.
 */

/**
 * Create a Lucide icon SVG element.
 * @param {string} name - The Lucide icon name (e.g. 'trash-2', 'copy', 'chevron-down').
 * @param {object} [attrs={}] - Optional attributes (width, height, class, etc.).
 * @returns {HTMLElement} The SVG element.
 */
export function icon(name, attrs = {}) {
  const defaults = { width: 16, height: 16, 'stroke-width': 2 };
  const merged = { ...defaults, ...attrs };

  // Use Lucide's global createElement if available.
  if (window.lucide && window.lucide.createElement) {
    const iconData = window.lucide.icons[name];
    if (iconData) {
      return window.lucide.createElement(iconData, merged);
    }
  }

  // Fallback: create an <i> element with data-lucide for deferred rendering.
  const el = document.createElement('i');
  el.dataset.lucide = name;
  for (const [key, value] of Object.entries(merged)) {
    el.setAttribute(key, value);
  }
  return el;
}

/**
 * Re-scan the DOM for any unrendered data-lucide icons and replace them with SVGs.
 * Call this after dynamically adding elements with data-lucide attributes.
 */
export function refreshIcons() {
  if (window.lucide && window.lucide.createIcons) {
    window.lucide.createIcons();
  }
}
