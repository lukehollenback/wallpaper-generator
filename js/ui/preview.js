/**
 * Preview Module
 *
 * Manages the live preview canvas. Scales the wallpaper down to fit the preview
 * container, debounces rendering for performance, and supports toggling between
 * dark and light mode variants.
 */

import { renderCropped, computeOutputDimensions } from '../core/renderer.js';
import { darkVariant, lightVariant } from '../core/color-engine.js';
import * as registry from '../core/patterns/registry.js';

let currentMode = 'dark';
let renderTimeout = null;

/**
 * Initialize preview mode toggle buttons, a ResizeObserver for responsive
 * re-rendering, and trigger the first render.
 * @param {object} state - The shared app state.
 * @param {function} onChange - Callback invoked after any state mutation.
 */
export function initPreview(state, onChange) {
  const toggle = document.getElementById('preview-mode-toggle');
  toggle.querySelectorAll('.neu-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggle.querySelectorAll('.neu-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.dataset.mode;
      updatePreview(state);
    });
  });

  // Re-render when the preview container resizes (e.g. responsive breakpoint change).
  const container = document.getElementById('preview-container');
  if (container && typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => updatePreview(state));
    ro.observe(container);
  }

  // Initial render.
  updatePreview(state);
}

/**
 * Schedule a debounced preview render. Call this after any state change.
 * @param {object} state - The shared app state.
 */
export function updatePreview(state) {
  if (renderTimeout) clearTimeout(renderTimeout);
  renderTimeout = setTimeout(() => doRender(state), 80);
}

/**
 * Returns the current preview mode ('dark' or 'light').
 * @returns {'dark'|'light'}
 */
export function getPreviewMode() {
  return currentMode;
}

// ---------------------------------------------------------------------------
// Internal — Rendering
// ---------------------------------------------------------------------------

function doRender(state) {
  const canvas = document.getElementById('preview-canvas');
  const container = document.getElementById('preview-container');
  if (!canvas || !container) return;

  // Compute effective output dimensions (resolution adjusted by render ratio).
  const output = computeOutputDimensions(state.resolution, state.crop?.ratio);

  // Scale canvas to fit the preview container while preserving aspect ratio.
  const maxPreviewWidth = container.clientWidth - 20;
  const maxPreviewHeight = container.clientHeight - 20;
  const scale = Math.min(maxPreviewWidth / output.width, maxPreviewHeight / output.height, 1);
  const previewW = Math.round(output.width * scale);
  const previewH = Math.round(output.height * scale);

  canvas.width = previewW;
  canvas.height = previewH;
  canvas.style.width = previewW + 'px';
  canvas.style.height = previewH + 'px';

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, previewW, previewH);

  const colors =
    currentMode === 'dark'
      ? darkVariant(state.palette.colors)
      : lightVariant(state.palette.colors);

  renderCropped(ctx, previewW, previewH, state.resolution, colors, state.layers, registry);
}
