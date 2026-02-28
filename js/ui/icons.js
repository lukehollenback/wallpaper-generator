/**
 * Icons Module
 *
 * Provides a thin wrapper around the Lucide icon library (loaded globally via CDN).
 * Uses the data-lucide attribute approach exclusively, which is the most reliable
 * API across Lucide UMD versions. Call refreshIcons() after adding new elements.
 */

/**
 * Create an <i> element with data-lucide attribute for deferred SVG rendering.
 * Must call refreshIcons() after the element is added to the DOM.
 * @param {string} name - The Lucide icon name (e.g. 'trash-2', 'copy', 'chevron-down').
 * @param {object} [attrs={}] - Optional attributes (width, height, etc.).
 * @returns {HTMLElement} The <i> element.
 */
export function icon(name, attrs = {}) {
  const defaults = { width: 16, height: 16, 'stroke-width': 2 };
  const merged = { ...defaults, ...attrs };

  const el = document.createElement('i');
  el.dataset.lucide = name;
  el.style.display = 'inline-flex';
  el.style.width = merged.width + 'px';
  el.style.height = merged.height + 'px';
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
