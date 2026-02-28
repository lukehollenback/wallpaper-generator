/**
 * Layers Panel Module
 *
 * Renders the interactive layer stack UI. Each layer row includes a drag handle,
 * pattern type selector, opacity slider, blend mode dropdown, expand/collapse for
 * pattern-specific config, duplicate, and delete controls. Uses pointer events for
 * smooth drag-and-drop reordering with animated gap insertion. Delegates all state
 * mutations to the immutable layers.js API.
 */

import {
  createLayer,
  addLayer,
  removeLayer,
  reorderLayer,
  duplicateLayer,
  updateLayer,
  VALID_BLEND_MODES,
} from '../core/layers.js';
import * as registry from '../core/patterns/registry.js';
import { icon, refreshIcons } from './icons.js';

// Track which layers are expanded.
const expandedSet = new Set();

/** Capitalize first letter of a string for display. */
function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Known enum options for pattern config fields.
const KNOWN_OPTIONS = {
  gradient: { type: ['linear', 'radial', 'conic'] },
  geometric: { shape: ['triangles', 'hexagons', 'squares', 'circles', 'diamonds'] },
  particles: { style: ['dots', 'bokeh', 'constellation'] },
  text: { align: ['left', 'center', 'right'] },
  landscape: { style: ['mountains', 'hills', 'dunes', 'mesa'], fill: ['solid', 'lowpoly'] },
  celestial: { style: ['planet', 'moon', 'sun', 'starfield'] },
};

/**
 * Initialize the layers panel: wire the Add Layer button and render existing layers.
 * @param {object} state - The shared app state (state.layers is an array).
 * @param {function} onChange - Callback invoked after any state mutation.
 */
export function initLayersPanel(state, onChange) {
  document.getElementById('add-layer').addEventListener('click', () => {
    const layer = createLayer('gradient');
    state.layers = addLayer(state.layers, layer);
    expandedSet.add(layer.id);
    renderLayers(state, onChange);
    onChange();
  });

  renderLayers(state, onChange);
}

/**
 * Fully re-render the layers list DOM from the current state.
 * @param {object} state - The shared app state.
 * @param {function} onChange - Callback invoked after any state mutation.
 */
export function renderLayers(state, onChange) {
  const container = document.getElementById('layers-list');
  container.innerHTML = '';

  // Render in reverse so that the top layer appears at the top of the list.
  const reversed = [...state.layers].reverse();
  reversed.forEach((layer) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'layer-wrapper';

    const row = createLayerRow(layer, state, onChange);
    wrapper.appendChild(row);

    if (expandedSet.has(layer.id)) {
      const configPanel = createConfigPanel(layer, state, onChange);
      wrapper.appendChild(configPanel);
    }

    container.appendChild(wrapper);
  });

  // Refresh any Lucide icons that were created as data-lucide elements.
  refreshIcons();
}

// ---------------------------------------------------------------------------
// Layer Row
// ---------------------------------------------------------------------------

function createLayerRow(layer, state, onChange) {
  const row = document.createElement('div');
  row.className = 'layer-row';
  row.dataset.layerId = layer.id;

  // Drag handle — pointer-event-based smooth drag.
  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.appendChild(icon('grip-vertical', { width: 14, height: 14 }));
  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    startDrag(e, layer, state, onChange);
  });

  // Pattern type selector.
  const typeSelect = document.createElement('select');
  typeSelect.className = 'neu-select';
  typeSelect.style.width = 'auto';
  typeSelect.style.flex = '0 0 auto';
  typeSelect.style.paddingRight = '24px';
  registry.list().forEach((n) => {
    const opt = document.createElement('option');
    opt.value = n;
    opt.textContent = capitalize(n);
    typeSelect.appendChild(opt);
  });
  typeSelect.value = layer.patternType;
  typeSelect.addEventListener('change', () => {
    const newType = typeSelect.value;
    const pattern = registry.get(newType);
    state.layers = updateLayer(state.layers, layer.id, {
      patternType: newType,
      patternConfig: pattern.defaultConfig(),
    });
    renderLayers(state, onChange);
    onChange();
  });

  // Opacity control group (label + slider).
  const opacityGroup = document.createElement('div');
  opacityGroup.className = 'layer-opacity-group';

  const opacityLabel = document.createElement('span');
  opacityLabel.className = 'layer-opacity-label';
  opacityLabel.textContent = `${Math.round(layer.opacity * 100)}%`;

  const opacitySlider = document.createElement('input');
  opacitySlider.type = 'range';
  opacitySlider.className = 'neu-range';
  opacitySlider.min = '0';
  opacitySlider.max = '1';
  opacitySlider.step = '0.01';
  opacitySlider.value = layer.opacity;
  opacitySlider.title = 'Opacity';
  opacitySlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    opacityLabel.textContent = `${Math.round(val * 100)}%`;
    state.layers = updateLayer(state.layers, layer.id, { opacity: val });
    onChange();
  });

  const opacityText = document.createElement('span');
  opacityText.className = 'layer-opacity-text';
  opacityText.textContent = 'Op';

  opacityGroup.appendChild(opacityText);
  opacityGroup.appendChild(opacitySlider);
  opacityGroup.appendChild(opacityLabel);

  // Actions container (pushed to far-right via margin-left: auto in CSS).
  const actions = document.createElement('div');
  actions.className = 'layer-actions';

  // Expand/collapse button.
  const expandBtn = document.createElement('button');
  expandBtn.className = expandedSet.has(layer.id)
    ? 'neu-btn neu-btn--sm neu-btn--pressed'
    : 'neu-btn neu-btn--sm';
  expandBtn.title = 'Toggle config';
  expandBtn.appendChild(
    icon(expandedSet.has(layer.id) ? 'chevron-up' : 'chevron-down', { width: 14, height: 14 })
  );
  expandBtn.addEventListener('click', () => {
    if (expandedSet.has(layer.id)) {
      expandedSet.delete(layer.id);
    } else {
      expandedSet.add(layer.id);
    }
    renderLayers(state, onChange);
  });

  // Duplicate button.
  const dupBtn = document.createElement('button');
  dupBtn.className = 'neu-btn neu-btn--sm';
  dupBtn.title = 'Duplicate layer';
  dupBtn.appendChild(icon('copy', { width: 14, height: 14 }));
  dupBtn.addEventListener('click', () => {
    state.layers = duplicateLayer(state.layers, layer.id);
    renderLayers(state, onChange);
    onChange();
  });

  // Delete button (trash can).
  const delBtn = document.createElement('button');
  delBtn.className = 'neu-btn neu-btn--sm neu-btn--danger';
  delBtn.title = 'Delete layer';
  delBtn.appendChild(icon('trash-2', { width: 14, height: 14 }));
  delBtn.addEventListener('click', () => {
    expandedSet.delete(layer.id);
    state.layers = removeLayer(state.layers, layer.id);
    renderLayers(state, onChange);
    onChange();
  });

  actions.appendChild(expandBtn);
  actions.appendChild(dupBtn);
  actions.appendChild(delBtn);

  row.appendChild(handle);
  row.appendChild(typeSelect);
  row.appendChild(opacityGroup);
  row.appendChild(actions);

  return row;
}

// ---------------------------------------------------------------------------
// Smooth Pointer-Event Drag-and-Drop
// ---------------------------------------------------------------------------

let dragState = null;

function startDrag(e, layer, state, onChange) {
  const container = document.getElementById('layers-list');
  const wrappers = [...container.querySelectorAll('.layer-wrapper')];
  const draggedWrapper = wrappers.find(
    (w) => w.querySelector('.layer-row')?.dataset.layerId === layer.id
  );
  if (!draggedWrapper) return;

  // Capture the pointer for smooth tracking.
  e.target.setPointerCapture(e.pointerId);

  // Record the bounding rects and visual order of all wrappers.
  const items = wrappers.map((w) => {
    const rect = w.getBoundingClientRect();
    return { el: w, id: w.querySelector('.layer-row')?.dataset.layerId, rect, midY: rect.top + rect.height / 2 };
  });

  const draggedIdx = items.findIndex((it) => it.id === layer.id);
  const draggedRect = items[draggedIdx].rect;

  // Create a floating clone.
  const clone = draggedWrapper.cloneNode(true);
  clone.className = 'layer-wrapper layer-drag-clone';
  clone.style.position = 'fixed';
  clone.style.left = draggedRect.left + 'px';
  clone.style.top = draggedRect.top + 'px';
  clone.style.width = draggedRect.width + 'px';
  clone.style.zIndex = '1000';
  clone.style.pointerEvents = 'none';
  document.body.appendChild(clone);

  // Mark original as placeholder.
  draggedWrapper.classList.add('layer-drag-placeholder');

  dragState = {
    layerId: layer.id,
    clone,
    container,
    items,
    draggedIdx,
    currentIdx: draggedIdx,
    startY: e.clientY,
    offsetY: e.clientY - draggedRect.top,
    state,
    onChange,
  };

  // Bind move and up listeners.
  const onMove = (ev) => moveDrag(ev);
  const onUp = (ev) => {
    endDrag(ev);
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
  };
  document.addEventListener('pointermove', onMove);
  document.addEventListener('pointerup', onUp);
}

function moveDrag(e) {
  if (!dragState) return;
  const { clone, items, draggedIdx, offsetY } = dragState;

  // Move clone to follow cursor.
  clone.style.top = (e.clientY - offsetY) + 'px';

  // Determine which slot the cursor is over.
  const cursorY = e.clientY;
  let newIdx = items.length - 1;
  for (let i = 0; i < items.length; i++) {
    if (cursorY < items[i].midY) {
      newIdx = i;
      break;
    }
  }

  if (newIdx === dragState.currentIdx) return;
  dragState.currentIdx = newIdx;

  // Animate other items to make space. Each non-dragged item gets a translateY
  // based on whether it needs to shift to accommodate the dragged item.
  const draggedHeight = items[draggedIdx].rect.height + 8; // 8px gap.
  for (let i = 0; i < items.length; i++) {
    if (i === draggedIdx) continue;
    const item = items[i];
    let shift = 0;
    if (draggedIdx < newIdx) {
      // Dragging down: items between old and new positions shift up.
      if (i > draggedIdx && i <= newIdx) shift = -draggedHeight;
    } else {
      // Dragging up: items between new and old positions shift down.
      if (i >= newIdx && i < draggedIdx) shift = draggedHeight;
    }
    item.el.style.transition = 'transform 0.2s ease';
    item.el.style.transform = shift ? `translateY(${shift}px)` : '';
  }
}

function endDrag() {
  if (!dragState) return;
  const { clone, items, draggedIdx, currentIdx, layerId, state, onChange } = dragState;

  // Clean up clone and placeholder.
  clone.remove();
  items[draggedIdx].el.classList.remove('layer-drag-placeholder');

  // Reset transforms on all items.
  for (const item of items) {
    item.el.style.transition = '';
    item.el.style.transform = '';
  }

  // Commit the reorder if position changed.
  if (currentIdx !== draggedIdx) {
    // Visual indices are reversed from the stack. Convert.
    const targetStackIndex = state.layers.length - 1 - currentIdx;
    state.layers = reorderLayer(state.layers, layerId, targetStackIndex);
    renderLayers(state, onChange);
    onChange();
  }

  dragState = null;
}

// ---------------------------------------------------------------------------
// Config Panel
// ---------------------------------------------------------------------------

function createConfigPanel(layer, state, onChange) {
  const panel = document.createElement('div');
  panel.className = 'layer-config';

  // Blend mode row.
  const blendRow = document.createElement('div');
  blendRow.className = 'config-row';
  const blendLabel = document.createElement('label');
  blendLabel.textContent = 'Blend';
  const blendSelect = document.createElement('select');
  blendSelect.className = 'neu-select';
  VALID_BLEND_MODES.forEach((mode) => {
    const opt = document.createElement('option');
    opt.value = mode;
    opt.textContent = capitalize(mode);
    blendSelect.appendChild(opt);
  });
  blendSelect.value = layer.blendMode;
  blendSelect.addEventListener('change', () => {
    state.layers = updateLayer(state.layers, layer.id, { blendMode: blendSelect.value });
    onChange();
  });
  blendRow.appendChild(blendLabel);
  blendRow.appendChild(blendSelect);
  panel.appendChild(blendRow);

  // Pattern-specific config fields.
  const pattern = registry.get(layer.patternType);
  const defaults = pattern.defaultConfig();
  const config = { ...defaults, ...layer.patternConfig };
  const knownOpts = KNOWN_OPTIONS[layer.patternType] || {};

  for (const [fieldName, defaultValue] of Object.entries(defaults)) {
    const currentValue = config[fieldName] !== undefined ? config[fieldName] : defaultValue;
    const row = document.createElement('div');
    row.className = 'config-row';

    const label = document.createElement('label');
    label.textContent = capitalize(fieldName);

    let input;

    // Determine input type.
    if (knownOpts[fieldName]) {
      // Enum field with known options.
      input = document.createElement('select');
      input.className = 'neu-select';
      knownOpts[fieldName].forEach((val) => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = capitalize(val);
        input.appendChild(opt);
      });
      input.value = currentValue;
      input.addEventListener('change', () => {
        const current = state.layers.find(l => l.id === layer.id);
        const newConfig = { ...current.patternConfig, [fieldName]: input.value };
        state.layers = updateLayer(state.layers, layer.id, { patternConfig: newConfig });
        onChange();
      });
    } else if (typeof defaultValue === 'boolean') {
      // Boolean field.
      input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = currentValue;
      input.addEventListener('change', () => {
        const current = state.layers.find(l => l.id === layer.id);
        const newConfig = { ...current.patternConfig, [fieldName]: input.checked };
        state.layers = updateLayer(state.layers, layer.id, { patternConfig: newConfig });
        onChange();
      });
    } else if (typeof defaultValue === 'number') {
      // Numeric field. Use range for opacity-like fields, number input otherwise.
      if (fieldName.toLowerCase().includes('opacity')) {
        input = document.createElement('input');
        input.type = 'range';
        input.className = 'neu-range';
        input.min = '0';
        input.max = '1';
        input.step = '0.01';
        input.value = currentValue;
      } else {
        input = document.createElement('input');
        input.type = 'number';
        input.className = 'neu-input';
        input.value = currentValue;
        // Set reasonable step based on value magnitude.
        if (defaultValue >= 0 && defaultValue <= 1) {
          input.step = '0.01';
        } else if (Number.isInteger(defaultValue)) {
          input.step = '1';
        } else {
          input.step = '0.1';
        }
      }
      input.addEventListener('input', () => {
        const val = parseFloat(input.value);
        if (isNaN(val)) return;
        const current = state.layers.find(l => l.id === layer.id);
        const newConfig = { ...current.patternConfig, [fieldName]: val };
        state.layers = updateLayer(state.layers, layer.id, { patternConfig: newConfig });
        onChange();
      });
    } else {
      // String field (default).
      input = document.createElement('input');
      input.type = 'text';
      input.className = 'neu-input';
      input.value = currentValue;
      input.addEventListener('input', () => {
        const current = state.layers.find(l => l.id === layer.id);
        const newConfig = { ...current.patternConfig, [fieldName]: input.value };
        state.layers = updateLayer(state.layers, layer.id, { patternConfig: newConfig });
        onChange();
      });
    }

    row.appendChild(label);
    row.appendChild(input);
    panel.appendChild(row);
  }

  return panel;
}
