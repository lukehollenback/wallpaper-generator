# UI Modules Specification

Specification for the browser-side UI modules that wire user interaction to the core
wallpaper generation engine. These modules operate exclusively in the browser (DOM
APIs, Canvas, localStorage) and are not tested via unit tests.

## Module Overview

| Module | File | Responsibility |
|--------|------|----------------|
| Theme | `js/ui/theme.js` | Dark/light mode toggle and persistence. |
| Controls | `js/ui/controls.js` | Resolution, harmony, palette, randomize. |
| Layers Panel | `js/ui/layers-panel.js` | Layer stack CRUD, drag reorder, config. |
| Preview | `js/ui/preview.js` | Debounced scaled canvas rendering. |
| Download | `js/ui/download.js` | PNG export and share URL generation. |
| Main | `js/main.js` | Entry point that wires all modules. |

## Theme Module (js/ui/theme.js)

### Behaviors

- **B1: Init** → `initTheme()` restores saved theme from `localStorage` key
  `wallpaper-gen-theme`. Falls back to system `prefers-color-scheme`. Sets
  `data-theme` attribute on `<html>`.
- **B2: Toggle** → `toggleTheme()` flips between 'dark' and 'light', persists to
  localStorage, updates `data-theme` attribute, and refreshes the toggle button icon.
- **B3: Query** → `getCurrentTheme()` returns the effective theme string.

### Exports

- `initTheme()`
- `toggleTheme()`
- `getCurrentTheme()`

## Controls Module (js/ui/controls.js)

### Behaviors

- **B1: Resolution** → `#resolution-select` change handler updates
  `state.resolution`. Shows `#resolution-custom` when "custom" is selected.
  Custom inputs are clamped to 100-7680 (width) and 100-4320 (height).
- **B2: Harmony** → `#harmony-select` change handler updates `state.palette.harmony`
  and regenerates colors via `generateHarmony()`.
- **B3: Palette** → Renders color swatches in `#palette-bar`. Each swatch contains a
  hidden `<input type="color">` that updates the palette on change.
- **B4: Randomize** → `#randomize-color` button generates a new base color and
  regenerates the harmony.

### Exports

- `initControls(state, onChange)`
- `renderPalette(state, onChange)`

## Layers Panel Module (js/ui/layers-panel.js)

### Behaviors

- **B1: Render** → Each layer renders as a `.layer-row` with drag handle, pattern type
  selector, opacity slider, blend mode dropdown (expanded), expand/collapse, duplicate,
  and delete buttons.
- **B2: Add** → `#add-layer` button creates a default gradient layer via `createLayer`.
- **B3: Delete** → Remove button calls `removeLayer()` and re-renders.
- **B4: Duplicate** → Duplicate button calls `duplicateLayer()` and re-renders.
- **B5: Reorder** → HTML5 drag-and-drop reorders via `reorderLayer()`.
- **B6: Config** → Expanded panel shows pattern-specific config inputs. Input types
  are derived from the `defaultConfig()` field types. Known enum fields use select
  dropdowns.
- **B7: Pattern change** → Pattern type dropdown changes the layer's `patternType` and
  resets config to the new pattern's `defaultConfig()`.

### Known Enum Options

- `gradient.type` → linear, radial, conic
- `geometric.shape` → triangles, hexagons, squares, circles, diamonds
- `particles.style` → dots, bokeh, constellation
- `text.align` → left, center, right

### Exports

- `initLayersPanel(state, onChange)`
- `renderLayers(state, onChange)`

## Preview Module (js/ui/preview.js)

### Behaviors

- **B1: Debounced render** → `updatePreview()` debounces at 80ms before calling
  `renderStack()` on the preview canvas.
- **B2: Scaling** → Canvas is scaled down to fit the preview container while
  preserving the target aspect ratio.
- **B3: Mode toggle** → Dark/light toggle buttons switch the preview variant.

### Exports

- `initPreview(state, onChange)`
- `updatePreview(state)`
- `getPreviewMode()`

## Download Module (js/ui/download.js)

### Behaviors

- **B1: Download dark** → Renders dark variant at full resolution and triggers PNG
  download.
- **B2: Download light** → Renders light variant at full resolution and triggers PNG
  download.
- **B3: Download both** → Renders both variants and triggers two sequential downloads
  (500ms apart to avoid browser blocking).
- **B4: Share** → Serializes config to URL, copies to clipboard, shows toast.

### Exports

- `initDownload(getState)`

## Main Module (js/main.js)

### Behaviors

- **B1: URL restore** → On load, attempts to restore state from `#config=` URL hash.
- **B2: Default preset** → If no URL config, loads the first preset.
- **B3: Fallback** → If no presets exist, generates a random gradient + waves stack.
- **B4: Wiring** → Initializes all UI modules in order: theme, controls, layers panel,
  preview, download, presets grid.
- **B5: Presets grid** → Renders clickable preset cards with thumbnail previews.
