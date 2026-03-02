/**
 * Main Application Entry Point
 *
 * Wires together all UI modules (theme, controls, layers panel, preview, download)
 * with the core modules (color engine, layers, config, renderer, patterns, presets).
 * Initializes the app state from a shared URL, or from the first preset.
 */

import { initTheme, toggleTheme } from './ui/theme.js';
import { initControls, renderPalette, syncCropUI } from './ui/controls.js';
import { initLayersPanel, renderLayers } from './ui/layers-panel.js';
import { initPreview, updatePreview } from './ui/preview.js';
import { initDownload } from './ui/download.js';
import { refreshIcons } from './ui/icons.js';
import { generateHarmony, randomBaseColor } from './core/color-engine.js';
import { createLayer, createStack } from './core/layers.js';
import { fromShareURL } from './core/config.js';
import { presets } from './core/presets.js';
import * as registry from './core/patterns/registry.js';

// ---------------------------------------------------------------------------
// App State
// ---------------------------------------------------------------------------

const state = {
  resolution: { width: 1920, height: 1080 },
  palette: {
    base: null,
    harmony: 'triadic',
    colors: [],
  },
  layers: [],
  crop: {
    ratio: 'auto',
    offsetX: 0.5,
    offsetY: 0.5,
  },
};

/**
 * Central callback invoked after any state mutation. Triggers a preview re-render.
 */
function onChange() {
  updatePreview(state);
}

// ---------------------------------------------------------------------------
// Preset Loading
// ---------------------------------------------------------------------------

/**
 * Apply a preset configuration to the app state and refresh all UI panels.
 * @param {object} preset - A preset object with .createConfig().
 */
function loadPreset(preset) {
  const config = preset.createConfig();
  state.resolution = config.resolution;
  state.palette = config.palette;
  state.layers = config.layers;
  state.crop = config.crop || { ratio: 'auto', offsetX: 0.5, offsetY: 0.5 };
  // Re-render all UI panels.
  renderPalette(state, onChange);
  renderLayers(state, onChange);
  syncCropUI(state);
  onChange();
}

/**
 * Attempt to restore app state from a ?#config= share URL.
 * @returns {boolean} True if state was restored from the URL.
 */
function loadFromURL() {
  const url = window.location.href;
  const config = fromShareURL(url);
  if (config) {
    state.resolution = config.resolution;
    state.palette = config.palette;
    state.layers = config.layers;
    state.crop = config.crop || { ratio: 'auto', offsetX: 0.5, offsetY: 0.5 };
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Presets Grid
// ---------------------------------------------------------------------------

function initPresets() {
  const grid = document.getElementById('presets-grid');
  if (!grid) return;

  presets.forEach((preset) => {
    const card = document.createElement('div');
    card.className = 'preset-card';
    card.title = preset.description;

    // Render a tiny thumbnail preview of the preset.
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');
    const config = preset.createConfig();
    try {
      import('./core/renderer.js').then(({ renderStack }) => {
        import('./core/color-engine.js').then(({ darkVariant }) => {
          const colors = darkVariant(config.palette.colors);
          renderStack(ctx, 160, 100, colors, config.layers, registry);
        });
      });
    } catch (e) {
      // Silently fail; preset thumbnail is non-critical.
    }

    const nameEl = document.createElement('div');
    nameEl.className = 'preset-name';
    nameEl.textContent = preset.name;

    card.appendChild(canvas);
    card.appendChild(nameEl);

    card.addEventListener('click', () => {
      grid.querySelectorAll('.preset-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');
      loadPreset(preset);
      // Sync resolution dropdown.
      const resSelect = document.getElementById('resolution-select');
      const key = `${state.resolution.width}x${state.resolution.height}`;
      if (resSelect.querySelector(`option[value="${key}"]`)) {
        resSelect.value = key;
      }
      // Sync harmony dropdown.
      document.getElementById('harmony-select').value = state.palette.harmony;
    });

    grid.appendChild(card);
  });
}

// ---------------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------------

function init() {
  // Theme toggle.
  initTheme();
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  // Try restoring from a share URL first.
  if (!loadFromURL()) {
    // Default to the first preset.
    const defaultPreset = presets[0];
    if (defaultPreset) {
      const config = defaultPreset.createConfig();
      state.resolution = config.resolution;
      state.palette = config.palette;
      state.layers = config.layers;
    } else {
      // Fallback: random wallpaper with a gradient + waves stack.
      state.palette.base = randomBaseColor();
      state.palette.colors = generateHarmony(state.palette.base, state.palette.harmony);
      state.layers = createStack([
        createLayer('gradient', { type: 'linear', angle: 135 }),
        createLayer('waves', { count: 5, amplitude: 0.15, frequency: 2 }),
      ]);
    }
  }

  // Initialize all UI modules.
  initControls(state, onChange);
  initLayersPanel(state, onChange);
  initPreview(state, onChange);
  initDownload(() => state);
  initPresets();
}

// Start the application.
init();

// Render all static Lucide icons in the HTML after DOM is ready.
refreshIcons();
