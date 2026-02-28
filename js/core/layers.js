/**
 * Layer System.
 *
 * Manages an ordered stack of layers for wallpaper compositing. Each layer references a pattern
 * type, its configuration, and compositing properties (opacity, blend mode, filters). All stack
 * operations are immutable — they return new arrays rather than mutating in place.
 *
 * @see docs/specs/layers.md for the full specification (behaviors B1-B10).
 */

/**
 * Valid Canvas globalCompositeOperation values accepted as blend modes.
 * @type {ReadonlyArray<string>}
 */
export const VALID_BLEND_MODES = Object.freeze([
  'source-over',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
]);

/**
 * Default filter values for a new layer.
 */
const DEFAULT_FILTERS = Object.freeze({
  blur: 0,
  brightness: 1,
  contrast: 1,
  hueRotate: 0,
});

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Generates a unique identifier string suitable for both Node and browser environments.
 * @returns {string}
 */
function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Clamps a numeric value to the range [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Validates that a blend mode string is one of the accepted values.
 * @param {string} mode
 * @throws {Error} If mode is not in VALID_BLEND_MODES.
 */
function validateBlendMode(mode) {
  if (!VALID_BLEND_MODES.includes(mode)) {
    throw new Error(`Invalid blend mode: "${mode}". Must be one of: ${VALID_BLEND_MODES.join(', ')}.`);
  }
}

/**
 * Returns the index of a layer with the given id, or throws if not found.
 * @param {Array<object>} stack
 * @param {string} id
 * @returns {number}
 */
function findIndexOrThrow(stack, id) {
  const index = stack.findIndex(layer => layer.id === id);
  if (index === -1) {
    throw new Error(`Layer not found: "${id}".`);
  }
  return index;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * B1: Creates a new layer with sensible defaults.
 * @param {string} patternType → One of the registered pattern type names.
 * @param {object} [patternConfig={}] → Pattern-specific configuration.
 * @returns {object} A new Layer object.
 */
export function createLayer(patternType, patternConfig = {}) {
  return {
    id: generateId(),
    patternType,
    patternConfig,
    opacity: 1,
    blendMode: 'source-over',
    filters: { ...DEFAULT_FILTERS },
  };
}

/**
 * Creates a new LayerStack (shallow copy of the provided array).
 * @param {Array<object>} [layers=[]] → Initial layers.
 * @returns {Array<object>} A new stack array.
 */
export function createStack(layers = []) {
  return [...layers];
}

/**
 * B4: Adds a layer to the top of the stack.
 * @param {Array<object>} stack
 * @param {object} layer
 * @returns {Array<object>} A new stack array.
 */
export function addLayer(stack, layer) {
  return [...stack, layer];
}

/**
 * B5: Removes a layer by id. Throws if not found.
 * @param {Array<object>} stack
 * @param {string} id
 * @returns {Array<object>} A new stack array.
 */
export function removeLayer(stack, id) {
  const result = stack.filter(layer => layer.id !== id);
  if (result.length === stack.length) {
    throw new Error(`Layer not found: "${id}".`);
  }
  return result;
}

/**
 * B6: Moves a layer to a new index position. Clamps index to valid range.
 * @param {Array<object>} stack
 * @param {string} id
 * @param {number} newIndex
 * @returns {Array<object>} A new stack array.
 */
export function reorderLayer(stack, id, newIndex) {
  const index = findIndexOrThrow(stack, id);
  const result = [...stack];
  const [layer] = result.splice(index, 1);
  const clampedIndex = clamp(newIndex, 0, result.length);
  result.splice(clampedIndex, 0, layer);
  return result;
}

/**
 * B7: Duplicates a layer, assigning a new id, and inserts the copy directly above the original.
 * @param {Array<object>} stack
 * @param {string} id
 * @returns {Array<object>} A new stack array.
 */
export function duplicateLayer(stack, id) {
  const index = findIndexOrThrow(stack, id);
  const original = stack[index];
  const clone = JSON.parse(JSON.stringify(original));
  clone.id = generateId();
  const result = [...stack];
  result.splice(index + 1, 0, clone);
  return result;
}

/**
 * B8: Merges a partial update into the layer matching the given id. Clamps opacity and validates
 * blend mode when those fields are present in the update.
 * @param {Array<object>} stack
 * @param {string} id
 * @param {object} updates → Partial layer properties to merge.
 * @returns {Array<object>} A new stack array.
 */
export function updateLayer(stack, id, updates) {
  // Validate blend mode eagerly so we throw before producing a new stack.
  if (updates.blendMode !== undefined) {
    validateBlendMode(updates.blendMode);
  }

  let found = false;
  const result = stack.map(layer => {
    if (layer.id !== id) return layer;
    found = true;

    const merged = { ...layer, ...updates };

    // B2: Clamp opacity.
    if (updates.opacity !== undefined) {
      merged.opacity = clamp(merged.opacity, 0, 1);
    }

    // Merge filters with existing rather than replacing outright.
    if (updates.filters !== undefined) {
      merged.filters = { ...layer.filters, ...updates.filters };
    }

    return merged;
  });

  if (!found) {
    throw new Error(`Layer not found: "${id}".`);
  }

  return result;
}

/**
 * B10: Builds a CSS filter string from a layer's filters object. Omits filters at their default
 * value. Returns an empty string when all filters are at defaults.
 * @param {object} layer
 * @returns {string} CSS filter string.
 */
export function getFilterCSS(layer) {
  const parts = [];
  const f = layer.filters;

  if (f.blur !== DEFAULT_FILTERS.blur) {
    parts.push(`blur(${f.blur}px)`);
  }
  if (f.brightness !== DEFAULT_FILTERS.brightness) {
    parts.push(`brightness(${f.brightness})`);
  }
  if (f.contrast !== DEFAULT_FILTERS.contrast) {
    parts.push(`contrast(${f.contrast})`);
  }
  if (f.hueRotate !== DEFAULT_FILTERS.hueRotate) {
    parts.push(`hue-rotate(${f.hueRotate}deg)`);
  }

  return parts.join(' ');
}
