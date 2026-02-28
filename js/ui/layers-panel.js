/**
 * Layers Panel Module
 *
 * Renders the interactive layer stack UI. Each layer row includes a drag handle,
 * pattern type selector, opacity slider, blend mode dropdown, expand/collapse for
 * pattern-specific config, duplicate, and delete controls. Uses HTML5 drag-and-drop
 * for reordering. Delegates all state mutations to the immutable layers.js API.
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

// Known enum options for pattern config fields.
const KNOWN_OPTIONS = {
  gradient: { type: ['linear', 'radial', 'conic'] },
  geometric: { shape: ['triangles', 'hexagons', 'squares', 'circles', 'diamonds'] },
  particles: { style: ['dots', 'bokeh', 'constellation'] },
  text: { align: ['left', 'center', 'right'] },
  landscape: { style: ['mountains', 'hills', 'dunes', 'mesa'] },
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
  row.draggable = true;
  row.dataset.layerId = layer.id;

  // Drag handle.
  const handle = document.createElement('span');
  handle.className = 'drag-handle';
  handle.appendChild(icon('grip-vertical', { width: 14, height: 14 }));

  // Pattern type selector.
  const typeSelect = document.createElement('select');
  typeSelect.className = 'neu-select';
  typeSelect.style.width = 'auto';
  typeSelect.style.flex = '0 0 auto';
  typeSelect.style.paddingRight = '24px';
  registry.list().forEach((n) => {
    const opt = document.createElement('option');
    opt.value = n;
    opt.textContent = n;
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

  // Prevent select from triggering drag.
  typeSelect.addEventListener('mousedown', (e) => e.stopPropagation());
  typeSelect.addEventListener('pointerdown', (e) => e.stopPropagation());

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

  // Prevent slider interaction from triggering the parent row's drag-and-drop.
  opacitySlider.addEventListener('mousedown', (e) => e.stopPropagation());
  opacitySlider.addEventListener('pointerdown', (e) => e.stopPropagation());
  opacitySlider.addEventListener('dragstart', (e) => {
    e.stopPropagation();
    e.preventDefault();
  });

  opacityGroup.appendChild(opacitySlider);
  opacityGroup.appendChild(opacityLabel);

  // Spacer to push actions to the right.
  const spacer = document.createElement('div');
  spacer.style.flex = '1';

  // Actions container (far-right).
  const actions = document.createElement('div');
  actions.className = 'layer-actions';

  // Expand/collapse button.
  const expandBtn = document.createElement('button');
  expandBtn.className = 'neu-btn neu-btn--sm';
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
  row.appendChild(spacer);
  row.appendChild(actions);

  // Drag-and-drop.
  row.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('text/plain', layer.id);
    e.dataTransfer.effectAllowed = 'move';
    row.classList.add('dragging');
  });

  row.addEventListener('dragend', () => {
    row.classList.remove('dragging');
  });

  row.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  });

  row.addEventListener('drop', (e) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('text/plain');
    if (draggedId === layer.id) return;

    // Find the visual index (reversed), then convert to stack index.
    const targetVisualIndex = [...state.layers].reverse().findIndex((l) => l.id === layer.id);
    const targetStackIndex = state.layers.length - 1 - targetVisualIndex;

    state.layers = reorderLayer(state.layers, draggedId, targetStackIndex);
    renderLayers(state, onChange);
    onChange();
  });

  return row;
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
    opt.textContent = mode;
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
    label.textContent = fieldName;

    let input;

    // Determine input type.
    if (knownOpts[fieldName]) {
      // Enum field with known options.
      input = document.createElement('select');
      input.className = 'neu-select';
      knownOpts[fieldName].forEach((val) => {
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = val;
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
