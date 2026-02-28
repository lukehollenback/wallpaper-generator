/**
 * Preview Module
 *
 * Manages the live preview canvas. Scales the wallpaper down to fit the preview
 * container, debounces rendering for performance, supports toggling between
 * dark and light mode variants, and allows direct canvas dragging for layers
 * that have x/y position config fields.
 */

import { renderStack } from '../core/renderer.js';
import { darkVariant, lightVariant } from '../core/color-engine.js';
import { updateLayer } from '../core/layers.js';
import * as registry from '../core/patterns/registry.js';

let currentMode = 'dark';
let renderTimeout = null;

// Canvas drag state.
let canvasDrag = null;

/**
 * Initialize preview mode toggle buttons, canvas drag interaction, a
 * ResizeObserver for responsive re-rendering, and trigger the first render.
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

  // Canvas drag support for layers with x/y coordinates.
  initCanvasDrag(state, onChange);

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

  // Scale canvas to fit the preview container while preserving aspect ratio.
  const maxPreviewWidth = container.clientWidth - 20;
  const maxPreviewHeight = container.clientHeight - 20;
  const targetW = state.resolution.width;
  const targetH = state.resolution.height;
  const scale = Math.min(maxPreviewWidth / targetW, maxPreviewHeight / targetH, 1);
  const previewW = Math.round(targetW * scale);
  const previewH = Math.round(targetH * scale);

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

  renderStack(ctx, previewW, previewH, colors, state.layers, registry);

  // Update cursor based on whether a draggable layer is under the pointer.
  updateCanvasCursor(state);
}

// ---------------------------------------------------------------------------
// Internal — Canvas Drag for x/y Layers
// ---------------------------------------------------------------------------

/**
 * Checks whether a layer's pattern has x and y config fields.
 */
function layerHasXY(layer) {
  const pattern = registry.get(layer.patternType);
  if (!pattern) return false;
  const defaults = pattern.defaultConfig();
  return defaults.x !== undefined && defaults.y !== undefined;
}

/**
 * Find the topmost layer that has x/y config and whose position is near
 * the given normalized coordinates. Hit radius is based on the layer's
 * visual size when available, with a generous minimum.
 */
function findDraggableLayer(state, normX, normY) {
  // Search from top (last) to bottom (first) to hit the topmost layer.
  for (let i = state.layers.length - 1; i >= 0; i--) {
    const layer = state.layers[i];
    if (!layerHasXY(layer)) continue;

    const pattern = registry.get(layer.patternType);
    const defaults = pattern.defaultConfig();
    const config = { ...defaults, ...layer.patternConfig };
    const lx = config.x;
    const ly = config.y;

    // Use the layer's size for hit testing when available (celestial).
    // Fall back to a generous 15% radius for text and other patterns.
    const hitRadius = config.size !== undefined ? Math.max(config.size * 0.6, 0.08) : 0.15;
    const dx = normX - lx;
    const dy = normY - ly;
    if (Math.sqrt(dx * dx + dy * dy) <= hitRadius) {
      return layer;
    }
  }
  return null;
}

/**
 * Convert a pointer event's position to normalized 0-1 canvas coordinates.
 */
function pointerToNormalized(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;
  const y = (e.clientY - rect.top) / rect.height;
  return { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
}

function initCanvasDrag(state, onChange) {
  const canvas = document.getElementById('preview-canvas');
  if (!canvas) return;

  canvas.addEventListener('pointerdown', (e) => {
    const norm = pointerToNormalized(e, canvas);
    const layer = findDraggableLayer(state, norm.x, norm.y);
    if (!layer) return;

    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);

    // Calculate offset from pointer to layer position so drag feels anchored.
    const pattern = registry.get(layer.patternType);
    const defaults = pattern.defaultConfig();
    const config = { ...defaults, ...layer.patternConfig };
    const offsetX = norm.x - config.x;
    const offsetY = norm.y - config.y;

    canvasDrag = { layerId: layer.id, offsetX, offsetY };
    canvas.style.cursor = 'grabbing';
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!canvasDrag) return;
    const norm = pointerToNormalized(e, canvas);
    const newX = Math.max(0, Math.min(1, norm.x - canvasDrag.offsetX));
    const newY = Math.max(0, Math.min(1, norm.y - canvasDrag.offsetY));

    const current = state.layers.find((l) => l.id === canvasDrag.layerId);
    if (!current) return;

    const newConfig = { ...current.patternConfig, x: newX, y: newY };
    state.layers = updateLayer(state.layers, canvasDrag.layerId, { patternConfig: newConfig });

    // Render immediately (skip debounce for smooth dragging).
    if (renderTimeout) clearTimeout(renderTimeout);
    doRender(state);
    onChange();
  });

  canvas.addEventListener('pointerup', () => {
    if (canvasDrag) {
      canvasDrag = null;
      canvas.style.cursor = '';
      updateCanvasCursor(state);
    }
  });

  // Track hover state for crosshair overlay.
  let hoveredLayer = null;

  canvas.addEventListener('mousemove', (e) => {
    if (canvasDrag) {
      hoveredLayer = null;
      return;
    }
    const norm = pointerToNormalized(e, canvas);
    const hit = findDraggableLayer(state, norm.x, norm.y);
    canvas.style.cursor = hit ? 'grab' : '';

    // Draw crosshair overlay when hovering over a draggable layer.
    if (hit !== hoveredLayer) {
      hoveredLayer = hit;
      // Re-render to either draw or clear the crosshair.
      doRender(state);
      if (hit) {
        drawDragIndicator(canvas, hit);
      }
    }
  });

  canvas.addEventListener('mouseleave', () => {
    if (hoveredLayer) {
      hoveredLayer = null;
      doRender(state);
    }
  });
}

/**
 * Draw a subtle crosshair and ring indicator at the layer's x/y position
 * to show it's draggable.
 */
function drawDragIndicator(canvas, layer) {
  const ctx = canvas.getContext('2d');
  const pattern = registry.get(layer.patternType);
  const defaults = pattern.defaultConfig();
  const config = { ...defaults, ...layer.patternConfig };
  const cx = config.x * canvas.width;
  const cy = config.y * canvas.height;
  const radius = 12;

  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 3]);

  // Dashed ring.
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair lines.
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(cx - radius - 4, cy);
  ctx.lineTo(cx - 4, cy);
  ctx.moveTo(cx + 4, cy);
  ctx.lineTo(cx + radius + 4, cy);
  ctx.moveTo(cx, cy - radius - 4);
  ctx.lineTo(cx, cy - 4);
  ctx.moveTo(cx, cy + 4);
  ctx.lineTo(cx, cy + radius + 4);
  ctx.stroke();

  // Dark shadow for contrast on light backgrounds.
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function updateCanvasCursor(state) {
  const canvas = document.getElementById('preview-canvas');
  if (!canvas || canvasDrag) return;
  const hasInteractive = state.layers.some(layerHasXY);
  if (!hasInteractive) {
    canvas.style.cursor = '';
  }
}
