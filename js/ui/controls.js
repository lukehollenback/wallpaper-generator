/**
 * Controls Module
 *
 * Manages the sidebar controls: resolution selector, harmony type, color palette
 * swatches, and the randomize button. Notifies the app via an onChange callback
 * whenever user interaction mutates the app state.
 */

import {
  generateHarmony,
  randomBaseColor,
  hslToHex,
  hexToHsl,
  hslToCSS,
} from '../core/color-engine.js';

/**
 * Initialize all sidebar controls and wire event listeners.
 * @param {object} state - The shared app state object (mutated in place).
 * @param {function} onChange - Callback to invoke after any state mutation.
 */
export function initControls(state, onChange) {
  initResolution(state, onChange);
  initCrop(state, onChange);
  initHarmony(state, onChange);
  initPalette(state, onChange);
  initRandomize(state, onChange);
}

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

function initResolution(state, onChange) {
  const select = document.getElementById('resolution-select');
  const customDiv = document.getElementById('resolution-custom');
  const widthInput = document.getElementById('custom-width');
  const heightInput = document.getElementById('custom-height');

  // Set initial value from state.
  const key = `${state.resolution.width}x${state.resolution.height}`;
  const option = select.querySelector(`option[value="${key}"]`);
  if (option) {
    select.value = key;
  } else {
    select.value = 'custom';
    customDiv.classList.add('visible');
    widthInput.value = state.resolution.width;
    heightInput.value = state.resolution.height;
  }

  select.addEventListener('change', () => {
    if (select.value === 'custom') {
      customDiv.classList.add('visible');
      return;
    }
    customDiv.classList.remove('visible');
    const [w, h] = select.value.split('x').map(Number);
    state.resolution = { width: w, height: h };
    toggleCropOffsets(state);
    onChange();
  });

  const onCustomChange = () => {
    const w = parseInt(widthInput.value) || 1920;
    const h = parseInt(heightInput.value) || 1080;
    state.resolution = {
      width: Math.max(100, Math.min(7680, w)),
      height: Math.max(100, Math.min(4320, h)),
    };
    toggleCropOffsets(state);
    onChange();
  };
  widthInput.addEventListener('change', onCustomChange);
  heightInput.addEventListener('change', onCustomChange);
}

// ---------------------------------------------------------------------------
// Harmony
// ---------------------------------------------------------------------------

function initHarmony(state, onChange) {
  const select = document.getElementById('harmony-select');
  select.value = state.palette.harmony;

  select.addEventListener('change', () => {
    state.palette.harmony = select.value;
    state.palette.colors = generateHarmony(state.palette.base, state.palette.harmony);
    renderPalette(state, onChange);
    onChange();
  });
}

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------

function initPalette(state, onChange) {
  renderPalette(state, onChange);
}

/**
 * Render color swatches into the palette bar. Each swatch contains a hidden
 * color input that opens the native color picker on click.
 * @param {object} state - The shared app state.
 * @param {function} onChange - Callback to invoke after a color edit.
 */
export function renderPalette(state, onChange) {
  const bar = document.getElementById('palette-bar');
  bar.innerHTML = '';
  state.palette.colors.forEach((color, i) => {
    const swatch = document.createElement('div');
    swatch.className = 'color-swatch';
    swatch.style.background = hslToCSS(color);

    const input = document.createElement('input');
    input.type = 'color';
    input.value = hslToHex(color);
    input.addEventListener('input', (e) => {
      const hsl = hexToHsl(e.target.value);
      state.palette.colors[i] = hsl;
      swatch.style.background = hslToCSS(hsl);
      onChange();
    });

    swatch.appendChild(input);
    bar.appendChild(swatch);
  });
}

// ---------------------------------------------------------------------------
// Randomize
// ---------------------------------------------------------------------------

function initRandomize(state, onChange) {
  document.getElementById('randomize-color').addEventListener('click', () => {
    state.palette.base = randomBaseColor();
    state.palette.colors = generateHarmony(state.palette.base, state.palette.harmony);
    document.getElementById('harmony-select').value = state.palette.harmony;
    renderPalette(state, onChange);
    onChange();
  });
}

// ---------------------------------------------------------------------------
// Crop / Render Ratio
// ---------------------------------------------------------------------------

function initCrop(state, onChange) {
  const ratioSelect = document.getElementById('crop-ratio');
  const offsetXSlider = document.getElementById('crop-offset-x');
  const offsetYSlider = document.getElementById('crop-offset-y');
  if (!ratioSelect) return;

  // Initialize from state.
  ratioSelect.value = state.crop?.ratio || 'auto';
  toggleCropOffsets(state);
  if (offsetXSlider) offsetXSlider.value = state.crop?.offsetX ?? 0.5;
  if (offsetYSlider) offsetYSlider.value = state.crop?.offsetY ?? 0.5;

  ratioSelect.addEventListener('change', () => {
    state.crop.ratio = ratioSelect.value;
    toggleCropOffsets(state);
    onChange();
  });

  if (offsetXSlider) {
    offsetXSlider.addEventListener('input', () => {
      state.crop.offsetX = parseFloat(offsetXSlider.value);
      onChange();
    });
  }
  if (offsetYSlider) {
    offsetYSlider.addEventListener('input', () => {
      state.crop.offsetY = parseFloat(offsetYSlider.value);
      onChange();
    });
  }
}

/**
 * Show/hide crop offset (pan) sliders based on the current render ratio and resolution.
 * Pan X only appears when the render ratio is wider than the resolution (horizontal excess).
 * Pan Y only appears when the render ratio is taller (vertical excess).
 * When the render ratio matches the resolution, both are hidden.
 */
function toggleCropOffsets(state) {
  const offsetGroup = document.getElementById('crop-offsets');
  if (!offsetGroup) return;

  const ratio = state.crop?.ratio;
  if (!ratio || ratio === 'auto') {
    offsetGroup.classList.remove('visible');
    return;
  }

  const [rw, rh] = ratio.split(':').map(Number);
  if (!rw || !rh) {
    offsetGroup.classList.remove('visible');
    return;
  }

  const ratioAR = rw / rh;
  const targetAR = state.resolution.width / state.resolution.height;
  const hasHorizontalExcess = ratioAR > targetAR;
  const hasVerticalExcess = ratioAR < targetAR;

  if (!hasHorizontalExcess && !hasVerticalExcess) {
    offsetGroup.classList.remove('visible');
    return;
  }

  offsetGroup.classList.add('visible');
  const panXRow = document.getElementById('crop-offset-x')?.closest('.config-row');
  const panYRow = document.getElementById('crop-offset-y')?.closest('.config-row');
  if (panXRow) panXRow.style.display = hasHorizontalExcess ? '' : 'none';
  if (panYRow) panYRow.style.display = hasVerticalExcess ? '' : 'none';
}

/**
 * Sync the crop UI controls to match current state. Called when loading
 * presets or URL configs.
 * @param {object} state - The shared app state.
 */
export function syncCropUI(state) {
  const ratioSelect = document.getElementById('crop-ratio');
  const offsetXSlider = document.getElementById('crop-offset-x');
  const offsetYSlider = document.getElementById('crop-offset-y');
  if (!ratioSelect) return;

  ratioSelect.value = state.crop?.ratio || 'auto';
  toggleCropOffsets(state);
  if (offsetXSlider) offsetXSlider.value = state.crop?.offsetX ?? 0.5;
  if (offsetYSlider) offsetYSlider.value = state.crop?.offsetY ?? 0.5;
}
