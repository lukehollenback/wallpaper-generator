# Wallpaper Generator Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan
> task-by-task.

**Goal:** Build a client-side wallpaper generator with color-theory palettes, layered patterns, and
neumorphic glass UI — deployable as a static site on GitHub Pages.

**Architecture:** Vanilla HTML/CSS/JS with ES modules. Canvas 2D API for rendering. Pure-logic core
(color engine, layers, config, patterns) with zero DOM dependencies. Vitest for testing. No build step
for production.

**Tech Stack:** HTML5 Canvas, CSS custom properties, ES modules, Vitest, base64url for URL sharing.

**Design Doc:** `docs/plans/2026-02-27-wallpaper-generator-design.md`

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json`
- Create: `tests/vitest.config.js`
- Create: `docs/specs/color-engine.md`
- Create: `docs/specs/layers.md`
- Create: `docs/specs/config.md`
- Create: `docs/specs/patterns.md`
- Create: `docs/specs/renderer.md`
- Modify: `.gitignore`

**Step 1: Create package.json**

```json
{
  "name": "wallpaper-generator",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "devDependencies": {
    "vitest": "^3.0.0"
  }
}
```

**Step 2: Create vitest config**

Create `tests/vitest.config.js`:

```js
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    globals: true,
  },
});
```

**Step 3: Update .gitignore**

Append `dist/` and `coverage/` to existing `.gitignore`.

**Step 4: Install dependencies**

Run: `npm install`
Expected: `node_modules/` created, `package-lock.json` generated.

**Step 5: Create specification stubs**

Create these spec files with headers and section stubs (detailed content will be filled as each module
is implemented):

`docs/specs/color-engine.md` — Color engine specification.
`docs/specs/layers.md` — Layer system specification.
`docs/specs/config.md` — Config serialization specification.
`docs/specs/patterns.md` — Pattern system specification.
`docs/specs/renderer.md` — Renderer specification.

Each spec starts with a header, overview, and "## Behaviors" section with placeholder text.

**Step 6: Verify vitest runs**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: "No test files found" (no error).

**Step 7: Commit**

```bash
git add package.json package-lock.json tests/vitest.config.js docs/specs/ .gitignore
git commit -m "Scaffold project with package.json, vitest config, and spec stubs."
```

---

## Task 2: Color Engine — Specification

**Files:**
- Modify: `docs/specs/color-engine.md`

**Step 1: Write the full color engine specification**

Write `docs/specs/color-engine.md` with these sections:

```markdown
# Color Engine Specification

## Overview

The color engine operates in HSL color space (hue 0-360, saturation 0-100, lightness 0-100). It
provides color conversions, harmony generation, and dark/light variant creation.

## Data Types

### HSL Color
- `{ h: number, s: number, l: number }` where h is 0-360, s is 0-100, l is 0-100.

### RGB Color
- `{ r: number, g: number, b: number }` where each channel is 0-255.

### Hex Color
- A string in the format `#RRGGBB`.

## Behaviors

### B1: HSL → RGB Conversion
- Given an HSL color, returns the equivalent RGB color.
- Hue wraps modulo 360 (e.g., 390 → 30, -30 → 330).
- Saturation and lightness are clamped to 0-100.

### B2: RGB → HSL Conversion
- Given an RGB color, returns the equivalent HSL color.
- RGB values are clamped to 0-255.

### B3: HSL → Hex Conversion
- Given an HSL color, returns a 7-character hex string (#RRGGBB).

### B4: Hex → HSL Conversion
- Given a valid hex string (#RGB or #RRGGBB), returns an HSL color.
- Throws on invalid hex strings.

### B5: Complementary Harmony
- Given a base HSL color, returns an array of 2 colors: [base, base+180°].
- Only the hue changes; saturation and lightness are preserved.

### B6: Analogous Harmony
- Given a base HSL color, returns an array of 3 colors: [base-30°, base, base+30°].

### B7: Triadic Harmony
- Given a base HSL color, returns an array of 3 colors: [base, base+120°, base+240°].

### B8: Split-Complementary Harmony
- Given a base HSL color, returns an array of 3 colors: [base, base+150°, base+210°].

### B9: Tetradic Harmony
- Given a base HSL color, returns an array of 4 colors: [base, base+90°, base+180°, base+270°].

### B10: Generate Harmony by Name
- Given a base color and harmony name string, delegates to the correct harmony function.
- Valid names: "complementary", "analogous", "triadic", "split-complementary", "tetradic".
- Throws on unknown harmony name.

### B11: Dark Mode Variant
- Given an array of HSL colors, returns dark-mode variants.
- Algorithm: reduce lightness by 20 (clamped to min 5), increase saturation by 10 (clamped to
  max 100).

### B12: Light Mode Variant
- Given an array of HSL colors, returns light-mode variants.
- Algorithm: increase lightness by 20 (clamped to max 95), decrease saturation by 10 (clamped to
  min 0).

### B13: Random Base Color
- Returns a random HSL color with s in 50-90 and l in 40-60 (vibrant, mid-tone).
```

**Step 2: Commit**

```bash
git add docs/specs/color-engine.md
git commit -m "Write color engine specification with all behaviors."
```

---

## Task 3: Color Engine — Tests

**Files:**
- Create: `tests/core/color-engine.test.js`

**Step 1: Write all color engine tests**

Write tests covering every behavior (B1-B13) from the spec. Key tests:

```js
import { describe, it, expect } from 'vitest';
import {
  hslToRgb, rgbToHsl, hslToHex, hexToHsl,
  complementary, analogous, triadic, splitComplementary, tetradic,
  generateHarmony, darkVariant, lightVariant, randomBaseColor,
} from '../../js/core/color-engine.js';

describe('color-engine', () => {
  describe('B1: hslToRgb', () => {
    it('converts pure red', () => {
      expect(hslToRgb({ h: 0, s: 100, l: 50 })).toEqual({ r: 255, g: 0, b: 0 });
    });
    it('converts pure green', () => {
      expect(hslToRgb({ h: 120, s: 100, l: 50 })).toEqual({ r: 0, g: 255, b: 0 });
    });
    it('converts pure blue', () => {
      expect(hslToRgb({ h: 240, s: 100, l: 50 })).toEqual({ r: 0, g: 0, b: 255 });
    });
    it('converts white', () => {
      expect(hslToRgb({ h: 0, s: 0, l: 100 })).toEqual({ r: 255, g: 255, b: 255 });
    });
    it('converts black', () => {
      expect(hslToRgb({ h: 0, s: 0, l: 0 })).toEqual({ r: 0, g: 0, b: 0 });
    });
    it('wraps hue > 360', () => {
      expect(hslToRgb({ h: 480, s: 100, l: 50 })).toEqual(hslToRgb({ h: 120, s: 100, l: 50 }));
    });
    it('wraps negative hue', () => {
      expect(hslToRgb({ h: -60, s: 100, l: 50 })).toEqual(hslToRgb({ h: 300, s: 100, l: 50 }));
    });
    it('clamps saturation', () => {
      expect(hslToRgb({ h: 0, s: 150, l: 50 })).toEqual(hslToRgb({ h: 0, s: 100, l: 50 }));
    });
  });

  describe('B2: rgbToHsl', () => {
    it('converts pure red', () => {
      const hsl = rgbToHsl({ r: 255, g: 0, b: 0 });
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('converts gray', () => {
      const hsl = rgbToHsl({ r: 128, g: 128, b: 128 });
      expect(hsl.s).toBeCloseTo(0, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('clamps values > 255', () => {
      const hsl = rgbToHsl({ r: 300, g: 0, b: 0 });
      expect(hsl).toEqual(rgbToHsl({ r: 255, g: 0, b: 0 }));
    });
  });

  describe('B3: hslToHex', () => {
    it('converts red to #ff0000', () => {
      expect(hslToHex({ h: 0, s: 100, l: 50 })).toBe('#ff0000');
    });
    it('converts white to #ffffff', () => {
      expect(hslToHex({ h: 0, s: 0, l: 100 })).toBe('#ffffff');
    });
  });

  describe('B4: hexToHsl', () => {
    it('converts #ff0000 to red HSL', () => {
      const hsl = hexToHsl('#ff0000');
      expect(hsl.h).toBeCloseTo(0, 0);
      expect(hsl.s).toBeCloseTo(100, 0);
      expect(hsl.l).toBeCloseTo(50, 0);
    });
    it('handles short hex #f00', () => {
      const hsl = hexToHsl('#f00');
      expect(hsl.h).toBeCloseTo(0, 0);
    });
    it('throws on invalid hex', () => {
      expect(() => hexToHsl('not-a-hex')).toThrow();
    });
  });

  describe('B5: complementary', () => {
    it('returns 2 colors with 180° offset', () => {
      const colors = complementary({ h: 60, s: 80, l: 50 });
      expect(colors).toHaveLength(2);
      expect(colors[0]).toEqual({ h: 60, s: 80, l: 50 });
      expect(colors[1]).toEqual({ h: 240, s: 80, l: 50 });
    });
    it('wraps hue past 360', () => {
      const colors = complementary({ h: 200, s: 80, l: 50 });
      expect(colors[1].h).toBe(20);
    });
  });

  describe('B6: analogous', () => {
    it('returns 3 colors with ±30° offsets', () => {
      const colors = analogous({ h: 180, s: 70, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(150);
      expect(colors[1].h).toBe(180);
      expect(colors[2].h).toBe(210);
    });
  });

  describe('B7: triadic', () => {
    it('returns 3 colors with 120° offsets', () => {
      const colors = triadic({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(0);
      expect(colors[1].h).toBe(120);
      expect(colors[2].h).toBe(240);
    });
  });

  describe('B8: splitComplementary', () => {
    it('returns 3 colors with 150° and 210° offsets', () => {
      const colors = splitComplementary({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(3);
      expect(colors[0].h).toBe(0);
      expect(colors[1].h).toBe(150);
      expect(colors[2].h).toBe(210);
    });
  });

  describe('B9: tetradic', () => {
    it('returns 4 colors with 90° offsets', () => {
      const colors = tetradic({ h: 0, s: 80, l: 50 });
      expect(colors).toHaveLength(4);
      expect(colors.map(c => c.h)).toEqual([0, 90, 180, 270]);
    });
  });

  describe('B10: generateHarmony', () => {
    it('delegates to named harmony', () => {
      const base = { h: 60, s: 80, l: 50 };
      expect(generateHarmony(base, 'complementary')).toEqual(complementary(base));
      expect(generateHarmony(base, 'triadic')).toEqual(triadic(base));
    });
    it('throws on unknown harmony', () => {
      expect(() => generateHarmony({ h: 0, s: 0, l: 0 }, 'invalid')).toThrow();
    });
  });

  describe('B11: darkVariant', () => {
    it('reduces lightness by 20 and increases saturation by 10', () => {
      const colors = [{ h: 200, s: 70, l: 60 }];
      const dark = darkVariant(colors);
      expect(dark[0]).toEqual({ h: 200, s: 80, l: 40 });
    });
    it('clamps lightness to min 5', () => {
      const colors = [{ h: 0, s: 50, l: 10 }];
      expect(darkVariant(colors)[0].l).toBe(5);
    });
    it('clamps saturation to max 100', () => {
      const colors = [{ h: 0, s: 95, l: 50 }];
      expect(darkVariant(colors)[0].s).toBe(100);
    });
  });

  describe('B12: lightVariant', () => {
    it('increases lightness by 20 and decreases saturation by 10', () => {
      const colors = [{ h: 200, s: 70, l: 60 }];
      const light = lightVariant(colors);
      expect(light[0]).toEqual({ h: 200, s: 60, l: 80 });
    });
    it('clamps lightness to max 95', () => {
      const colors = [{ h: 0, s: 50, l: 90 }];
      expect(lightVariant(colors)[0].l).toBe(95);
    });
    it('clamps saturation to min 0', () => {
      const colors = [{ h: 0, s: 5, l: 50 }];
      expect(lightVariant(colors)[0].s).toBe(0);
    });
  });

  describe('B13: randomBaseColor', () => {
    it('returns HSL with s in 50-90 and l in 40-60', () => {
      for (let i = 0; i < 20; i++) {
        const color = randomBaseColor();
        expect(color.h).toBeGreaterThanOrEqual(0);
        expect(color.h).toBeLessThan(360);
        expect(color.s).toBeGreaterThanOrEqual(50);
        expect(color.s).toBeLessThanOrEqual(90);
        expect(color.l).toBeGreaterThanOrEqual(40);
        expect(color.l).toBeLessThanOrEqual(60);
      }
    });
  });
});
```

**Step 2: Run tests to verify they fail**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: All tests fail (module not found).

**Step 3: Commit**

```bash
git add tests/core/color-engine.test.js
git commit -m "Add color engine tests covering all spec behaviors B1-B13."
```

---

## Task 4: Color Engine — Implementation

**Files:**
- Create: `js/core/color-engine.js`

**Step 1: Implement all color engine functions**

Write `js/core/color-engine.js` implementing all exported functions to satisfy the tests. Key
implementation notes:

- `hslToRgb`: Standard HSL→RGB algorithm. Normalize h to 0-360 via `((h % 360) + 360) % 360`,
  clamp s/l to 0-100. Convert s/l to 0-1, compute chroma, use sector-based RGB assignment, add
  lightness offset. Round to nearest integer.
- `rgbToHsl`: Clamp r/g/b to 0-255. Normalize to 0-1. Standard max/min/delta algorithm.
- `hslToHex`: Convert via hslToRgb, format as `#${hex(r)}${hex(g)}${hex(b)}`.
- `hexToHsl`: Parse hex (handle 3 and 6 digit), convert to RGB, then to HSL. Throw on invalid.
- Harmony functions: Apply hue offsets using `((base.h + offset) % 360 + 360) % 360`, preserve s/l.
- `generateHarmony`: Lookup table mapping name strings to functions. Throw if not found.
- `darkVariant`/`lightVariant`: Map over array, clamp with `Math.min`/`Math.max`.
- `randomBaseColor`: `Math.random()` for h (0-360), s (50-90), l (40-60). Round to integers.

**Step 2: Run tests to verify they pass**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: All tests pass.

**Step 3: Commit**

```bash
git add js/core/color-engine.js
git commit -m "Implement color engine with HSL math, harmonies, and dark/light variants."
```

---

## Task 5: Layer System — Specification and Tests

**Files:**
- Modify: `docs/specs/layers.md`
- Create: `tests/core/layers.test.js`

**Step 1: Write the layer system specification**

Write `docs/specs/layers.md`:

```markdown
# Layer System Specification

## Overview

A wallpaper is composed of an ordered stack of layers, rendered bottom-to-top. Each layer
references a pattern type and its configuration, plus compositing properties.

## Data Types

### Layer
```
{
  id: string,           // Unique identifier (UUID-like).
  patternType: string,  // One of the registered pattern type names.
  patternConfig: object,// Pattern-specific configuration object.
  opacity: number,      // 0 to 1. Clamped on set.
  blendMode: string,    // A valid Canvas globalCompositeOperation value.
  filters: {            // Optional CSS-style filters.
    blur: number,       // Pixels. Default 0.
    brightness: number, // Multiplier. Default 1.
    contrast: number,   // Multiplier. Default 1.
    hueRotate: number,  // Degrees. Default 0.
  },
}
```

### LayerStack
An ordered array of Layer objects. Index 0 is the bottom layer.

## Behaviors

### B1: Create Layer
- Given a patternType and optional patternConfig, returns a new Layer with a unique id, opacity 1,
  blendMode "source-over", and default filters.

### B2: Opacity Clamping
- Setting opacity below 0 clamps to 0. Above 1 clamps to 1.

### B3: Valid Blend Modes
- The following blend modes are accepted: "source-over", "multiply", "screen", "overlay",
  "darken", "lighten", "color-dodge", "color-burn", "hard-light", "soft-light", "difference",
  "exclusion", "hue", "saturation", "color", "luminosity".
- Setting an invalid blend mode throws an error.

### B4: Add Layer to Stack
- Adds a layer to the top of the stack.

### B5: Remove Layer from Stack
- Given a layer id, removes it from the stack. Throws if not found.

### B6: Reorder Layer
- Given a layer id and a new index, moves the layer to that position.
- Clamps index to valid range (0 to length-1).

### B7: Duplicate Layer
- Given a layer id, creates a copy with a new unique id and inserts it directly above the
  original.

### B8: Update Layer
- Given a layer id and a partial update object, merges the update into the layer.
- Opacity is clamped. Blend mode is validated.

### B9: Filter Defaults
- A new layer's filters default to: blur 0, brightness 1, contrast 1, hueRotate 0.

### B10: Get Filter CSS String
- Given a layer, returns a CSS filter string like "blur(2px) brightness(1.2)".
- Omits filters at their default value.
```

**Step 2: Write layer system tests**

Write `tests/core/layers.test.js` with tests for all behaviors B1-B10:

```js
import { describe, it, expect } from 'vitest';
import {
  createLayer, createStack, addLayer, removeLayer,
  reorderLayer, duplicateLayer, updateLayer, getFilterCSS,
  VALID_BLEND_MODES,
} from '../../js/core/layers.js';

describe('layers', () => {
  describe('B1: createLayer', () => {
    it('creates layer with defaults', () => {
      const layer = createLayer('gradient');
      expect(layer.id).toBeTruthy();
      expect(layer.patternType).toBe('gradient');
      expect(layer.patternConfig).toEqual({});
      expect(layer.opacity).toBe(1);
      expect(layer.blendMode).toBe('source-over');
    });
    it('accepts custom patternConfig', () => {
      const layer = createLayer('geometric', { shape: 'hexagon' });
      expect(layer.patternConfig).toEqual({ shape: 'hexagon' });
    });
  });

  describe('B2: opacity clamping', () => {
    it('clamps opacity below 0 to 0', () => {
      const layer = createLayer('gradient');
      const updated = updateLayer(createStack([layer]), layer.id, { opacity: -0.5 });
      const found = updated.find(l => l.id === layer.id);
      expect(found.opacity).toBe(0);
    });
    it('clamps opacity above 1 to 1', () => {
      const layer = createLayer('gradient');
      const updated = updateLayer(createStack([layer]), layer.id, { opacity: 2 });
      const found = updated.find(l => l.id === layer.id);
      expect(found.opacity).toBe(1);
    });
  });

  describe('B3: valid blend modes', () => {
    it('accepts all valid blend modes', () => {
      const layer = createLayer('gradient');
      for (const mode of VALID_BLEND_MODES) {
        const stack = updateLayer(createStack([layer]), layer.id, { blendMode: mode });
        expect(stack.find(l => l.id === layer.id).blendMode).toBe(mode);
      }
    });
    it('throws on invalid blend mode', () => {
      const layer = createLayer('gradient');
      expect(() => updateLayer(createStack([layer]), layer.id, { blendMode: 'invalid' }))
        .toThrow();
    });
  });

  describe('B4: addLayer', () => {
    it('adds layer to top of stack', () => {
      const stack = createStack();
      const layer = createLayer('gradient');
      const result = addLayer(stack, layer);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(layer.id);
    });
  });

  describe('B5: removeLayer', () => {
    it('removes by id', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = removeLayer(stack, a.id);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(b.id);
    });
    it('throws if id not found', () => {
      expect(() => removeLayer(createStack(), 'nonexistent')).toThrow();
    });
  });

  describe('B6: reorderLayer', () => {
    it('moves layer to new index', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const c = createLayer('noise');
      const stack = createStack([a, b, c]);
      const result = reorderLayer(stack, c.id, 0);
      expect(result[0].id).toBe(c.id);
      expect(result[1].id).toBe(a.id);
      expect(result[2].id).toBe(b.id);
    });
    it('clamps index to valid range', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = reorderLayer(stack, a.id, 99);
      expect(result[1].id).toBe(a.id);
    });
  });

  describe('B7: duplicateLayer', () => {
    it('creates copy with new id above original', () => {
      const a = createLayer('gradient');
      const b = createLayer('waves');
      const stack = createStack([a, b]);
      const result = duplicateLayer(stack, a.id);
      expect(result).toHaveLength(3);
      expect(result[0].id).toBe(a.id);
      expect(result[1].patternType).toBe('gradient');
      expect(result[1].id).not.toBe(a.id);
      expect(result[2].id).toBe(b.id);
    });
  });

  describe('B9: filter defaults', () => {
    it('defaults filters to identity values', () => {
      const layer = createLayer('gradient');
      expect(layer.filters).toEqual({
        blur: 0,
        brightness: 1,
        contrast: 1,
        hueRotate: 0,
      });
    });
  });

  describe('B10: getFilterCSS', () => {
    it('returns empty string for default filters', () => {
      const layer = createLayer('gradient');
      expect(getFilterCSS(layer)).toBe('');
    });
    it('returns CSS string for non-default filters', () => {
      const layer = createLayer('gradient');
      layer.filters = { blur: 2, brightness: 1.2, contrast: 1, hueRotate: 0 };
      expect(getFilterCSS(layer)).toBe('blur(2px) brightness(1.2)');
    });
  });
});
```

**Step 3: Run tests to verify they fail**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: All layer tests fail (module not found).

**Step 4: Commit**

```bash
git add docs/specs/layers.md tests/core/layers.test.js
git commit -m "Add layer system specification and tests covering B1-B10."
```

---

## Task 6: Layer System — Implementation

**Files:**
- Create: `js/core/layers.js`

**Step 1: Implement all layer functions**

Key implementation notes:
- `createLayer(patternType, patternConfig = {})`: Generate id via
  `crypto.randomUUID()` (available in modern browsers and Node 19+; for older Node in Vitest, use
  a fallback like `Math.random().toString(36).slice(2)`). Return object with defaults.
- `createStack(layers = [])`: Return a shallow copy of the array.
- `addLayer(stack, layer)`: Return `[...stack, layer]`.
- `removeLayer(stack, id)`: Filter. Throw if length unchanged.
- `reorderLayer(stack, id, newIndex)`: Remove layer, clamp newIndex, splice into new position.
- `duplicateLayer(stack, id)`: Find layer, deep clone, assign new id, splice after original.
- `updateLayer(stack, id, updates)`: Map over stack, merge updates into matching layer.
  Clamp opacity. Validate blendMode.
- `getFilterCSS(layer)`: Build string from non-default filter values. Use
  `blur(${n}px)`, `brightness(${n})`, `contrast(${n})`, `hue-rotate(${n}deg)`.
- Export `VALID_BLEND_MODES` as a frozen array.

**Step 2: Run tests**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: All tests pass.

**Step 3: Commit**

```bash
git add js/core/layers.js
git commit -m "Implement layer system with stack operations, blend modes, and filters."
```

---

## Task 7: Config Serialization — Specification, Tests, Implementation

**Files:**
- Modify: `docs/specs/config.md`
- Create: `tests/core/config.test.js`
- Create: `js/core/config.js`

**Step 1: Write config specification**

Write `docs/specs/config.md`:

```markdown
# Config Serialization Specification

## Overview

Wallpaper state is serialized to a URL-safe string for sharing. The config includes resolution,
palette, harmony type, and the full layer stack.

## Data Types

### WallpaperConfig
```
{
  version: 1,
  resolution: { width: number, height: number },
  palette: {
    base: { h, s, l },
    harmony: string,
    colors: [{ h, s, l }, ...],
  },
  layers: Layer[],
}
```

## Behaviors

### B1: Serialize Config
- Given a WallpaperConfig, returns a URL-safe base64 string.
- Algorithm: JSON.stringify → btoa (with Unicode-safe encoding) → URL-safe base64
  (replace + with -, / with _, remove = padding).

### B2: Deserialize Config
- Given a URL-safe base64 string, returns a WallpaperConfig.
- Reverses B1's algorithm.
- Throws on invalid/corrupted input.

### B3: Round-Trip Integrity
- Deserializing a serialized config produces an identical object.

### B4: Generate Share URL
- Given a WallpaperConfig and a base URL, returns a full URL with the config in the hash
  fragment as `#config=<serialized>`.

### B5: Parse Share URL
- Given a URL with a `#config=` hash fragment, returns the deserialized WallpaperConfig.
- Returns null if no config fragment is present.
```

**Step 2: Write config tests**

```js
import { describe, it, expect } from 'vitest';
import { serialize, deserialize, toShareURL, fromShareURL } from '../../js/core/config.js';

const sampleConfig = {
  version: 1,
  resolution: { width: 1920, height: 1080 },
  palette: {
    base: { h: 210, s: 80, l: 50 },
    harmony: 'triadic',
    colors: [
      { h: 210, s: 80, l: 50 },
      { h: 330, s: 80, l: 50 },
      { h: 90, s: 80, l: 50 },
    ],
  },
  layers: [
    {
      id: 'layer-1',
      patternType: 'gradient',
      patternConfig: { type: 'linear', angle: 45 },
      opacity: 1,
      blendMode: 'source-over',
      filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
    },
  ],
};

describe('config', () => {
  describe('B1/B2: serialize/deserialize', () => {
    it('produces a string', () => {
      expect(typeof serialize(sampleConfig)).toBe('string');
    });
    it('string is URL-safe (no +, /, =)', () => {
      const s = serialize(sampleConfig);
      expect(s).not.toMatch(/[+/=]/);
    });
  });

  describe('B3: round-trip', () => {
    it('deserialize(serialize(config)) equals config', () => {
      const result = deserialize(serialize(sampleConfig));
      expect(result).toEqual(sampleConfig);
    });
  });

  describe('B4: toShareURL', () => {
    it('produces URL with #config= fragment', () => {
      const url = toShareURL(sampleConfig, 'https://example.com');
      expect(url).toMatch(/^https:\/\/example\.com#config=.+$/);
    });
  });

  describe('B5: fromShareURL', () => {
    it('parses config from URL', () => {
      const url = toShareURL(sampleConfig, 'https://example.com');
      expect(fromShareURL(url)).toEqual(sampleConfig);
    });
    it('returns null for URL without config', () => {
      expect(fromShareURL('https://example.com')).toBeNull();
    });
  });

  describe('error handling', () => {
    it('throws on corrupted base64', () => {
      expect(() => deserialize('!!!invalid!!!')).toThrow();
    });
  });
});
```

**Step 3: Implement config module**

Key implementation:
- `serialize(config)`: `JSON.stringify` → `btoa(unescape(encodeURIComponent(json)))` (handles
  Unicode) → replace `+` with `-`, `/` with `_`, strip `=`.
- `deserialize(str)`: Reverse replacements, add `=` padding → `decodeURIComponent(escape(atob(s)))`
  → `JSON.parse`. Wrap in try/catch, throw descriptive error.
- `toShareURL(config, baseURL)`: `${baseURL}#config=${serialize(config)}`.
- `fromShareURL(url)`: Parse hash, extract after `config=`, deserialize. Return null if absent.

Note: `atob`/`btoa` are available in both browsers and Node 18+ (global). For Vitest compatibility,
this should work out of the box.

**Step 4: Run tests, verify pass**

Run: `npx vitest run --config tests/vitest.config.js`

**Step 5: Commit**

```bash
git add docs/specs/config.md tests/core/config.test.js js/core/config.js
git commit -m "Add config serialization with base64url encoding and round-trip tests."
```

---

## Task 8: Pattern Modules — Specification

**Files:**
- Modify: `docs/specs/patterns.md`

**Step 1: Write pattern system specification**

Write `docs/specs/patterns.md` defining:

1. **Pattern Interface**: Every pattern module exports `draw(ctx, width, height, colors, config)`
   where `ctx` is a `CanvasRenderingContext2D`, `colors` is an array of HSL color objects, and
   `config` is pattern-specific. Also exports a `defaultConfig()` function returning the default
   config object, and a `name` string.

2. **Pattern Registry**: A map of pattern name → module. Used by renderer and UI.

3. **Per-pattern config schemas** (what fields each pattern's config object has, with types and
   defaults):
   - **gradient**: `{ type: 'linear'|'radial'|'conic', angle: number, cx: number, cy: number }`
   - **geometric**: `{ shape: 'triangles'|'hexagons'|'squares'|'circles'|'diamonds',
     density: number, sizeVariance: number, rotation: number, filled: boolean }`
   - **waves**: `{ count: number, amplitude: number, frequency: number, phase: number,
     thickness: number }`
   - **noise**: `{ scale: number, octaves: number, z: number }` (z for 3D slice / variation)
   - **particles**: `{ count: number, minSize: number, maxSize: number,
     connectionDistance: number, style: 'dots'|'bokeh'|'constellation' }`
   - **text**: `{ content: string, fontFamily: string, fontSize: number, x: number, y: number,
     rotation: number, align: string }`

**Step 2: Commit**

```bash
git add docs/specs/patterns.md
git commit -m "Write pattern system specification with interface contract and config schemas."
```

---

## Task 9: Pattern Modules — Gradient

**Files:**
- Create: `js/core/patterns/gradient.js`
- Create: `js/core/patterns/registry.js`

**Step 1: Implement gradient pattern**

The gradient pattern draws linear, radial, or conic gradients using the Canvas 2D gradient API.

```js
// js/core/patterns/gradient.js
import { hslToCSS } from '../color-engine.js';

export const name = 'gradient';

export function defaultConfig() {
  return { type: 'linear', angle: 135, cx: 0.5, cy: 0.5 };
}

export function draw(ctx, width, height, colors, config) {
  const { type, angle, cx, cy } = { ...defaultConfig(), ...config };
  let gradient;

  if (type === 'linear') {
    const rad = (angle * Math.PI) / 180;
    const dx = Math.cos(rad) * width;
    const dy = Math.sin(rad) * height;
    const centerX = width / 2;
    const centerY = height / 2;
    gradient = ctx.createLinearGradient(
      centerX - dx / 2, centerY - dy / 2,
      centerX + dx / 2, centerY + dy / 2,
    );
  } else if (type === 'radial') {
    const cxPx = cx * width;
    const cyPx = cy * height;
    const radius = Math.max(width, height) * 0.7;
    gradient = ctx.createRadialGradient(cxPx, cyPx, 0, cxPx, cyPx, radius);
  } else if (type === 'conic') {
    const cxPx = cx * width;
    const cyPx = cy * height;
    gradient = ctx.createConicGradient((angle * Math.PI) / 180, cxPx, cyPx);
  }

  const step = 1 / Math.max(colors.length - 1, 1);
  colors.forEach((color, i) => {
    gradient.addColorStop(i * step, hslToCSS(color));
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}
```

Note: This requires adding a `hslToCSS` helper to `color-engine.js` that returns
`hsl(h, s%, l%)`. Add it alongside the existing exports.

**Step 2: Create pattern registry**

```js
// js/core/patterns/registry.js
import * as gradient from './gradient.js';

const patterns = new Map();

export function register(patternModule) {
  patterns.set(patternModule.name, patternModule);
}

export function get(name) {
  const pattern = patterns.get(name);
  if (!pattern) throw new Error(`Unknown pattern: ${name}`);
  return pattern;
}

export function list() {
  return Array.from(patterns.keys());
}

// Register built-in patterns.
register(gradient);
```

**Step 3: Commit**

```bash
git add js/core/patterns/ js/core/color-engine.js
git commit -m "Add gradient pattern module and pattern registry."
```

---

## Task 10: Pattern Modules — Geometric, Waves, Noise, Particles, Text

**Files:**
- Create: `js/core/patterns/geometric.js`
- Create: `js/core/patterns/waves.js`
- Create: `js/core/patterns/noise.js`
- Create: `js/core/patterns/particles.js`
- Create: `js/core/patterns/text.js`
- Modify: `js/core/patterns/registry.js`

Implement each pattern module following the same interface (`name`, `defaultConfig()`,
`draw(ctx, width, height, colors, config)`).

**Geometric** — Use a seeded random (based on config or a seed parameter) to scatter shapes.
For each shape type, draw filled or stroked polygons. Triangles, hexagons, squares, circles,
diamonds. Use palette colors cyclically.

**Waves** — Draw `count` sine waves from left to right. Each wave: iterate x from 0 to width,
compute y via `amplitude * Math.sin(frequency * x + phase)`, offset vertically. Stroke with
palette colors.

**Noise** — Implement a minimal simplex 2D noise function (public domain algorithm). Map noise
values to palette colors. Render pixel-by-pixel at a configurable scale (draw at reduced
resolution and scale up for performance).

**Particles** — Scatter `count` circles randomly. For "bokeh" style, draw semi-transparent filled
circles with varying sizes. For "constellation", also draw lines between particles within
`connectionDistance`.

**Text** — Set font, measure text, position according to config (x, y as fractions of width/height),
apply rotation via `ctx.rotate()`, fill text with first palette color.

After implementing each, register it in `registry.js`.

**Step 1: Implement all five pattern modules**

Each module follows the exact same interface as gradient.js.

**Step 2: Register all patterns in registry.js**

Add imports and `register()` calls for each new pattern.

**Step 3: Commit**

```bash
git add js/core/patterns/
git commit -m "Add geometric, waves, noise, particles, and text pattern modules."
```

---

## Task 11: Renderer — Specification, Tests, Implementation

**Files:**
- Modify: `docs/specs/renderer.md`
- Create: `tests/core/renderer.test.js`
- Create: `js/core/renderer.js`

**Step 1: Write renderer specification**

```markdown
# Renderer Specification

## Overview

The renderer takes a layer stack, a resolution, and a palette, and draws the wallpaper onto a
Canvas 2D context. It also handles creating off-screen canvases for export.

## Behaviors

### B1: Render Layer Stack
- Given a canvas context, width, height, palette (array of HSL colors), and a layer stack:
  for each layer bottom-to-top, set globalAlpha to layer.opacity, set
  globalCompositeOperation to layer.blendMode, apply layer.filters as ctx.filter, then call
  the layer's pattern draw function.
- Reset ctx state between layers.

### B2: Create Off-Screen Canvas
- Given width and height, returns an object with { canvas, ctx } where canvas is an
  OffscreenCanvas (or regular Canvas element as fallback) and ctx is its 2D context.

### B3: Render to Blob
- Given a wallpaper config, renders to an off-screen canvas and returns a PNG Blob via
  canvas.convertToBlob() (OffscreenCanvas) or a Promise wrapping canvas.toBlob().

### B4: Render Both Variants
- Given a config, palette, and layer stack, renders both dark and light variants. Returns
  { dark: Blob, light: Blob }.
```

**Step 2: Write renderer tests**

Test B1 by creating a mock canvas context (object with tracking methods) and verifying that
globalAlpha, globalCompositeOperation, and filter are set correctly for each layer. Verify pattern
draw is called in order.

Test B2 by verifying the returned object has canvas and ctx properties.

Note: Since OffscreenCanvas is not available in Node/Vitest, the renderer should use a factory
function that can be overridden in tests. In tests, provide a mock canvas factory.

**Step 3: Implement renderer**

Key implementation:
- `renderStack(ctx, width, height, colors, stack, patternRegistry)`: Loop over layers. For each:
  `ctx.save()`, set globalAlpha/globalCompositeOperation/filter, call pattern's draw, `ctx.restore()`.
- `createCanvas(width, height)`: Try `OffscreenCanvas` first, fall back to
  `document.createElement('canvas')`.
- `renderToBlob(config, colors, stack)`: Create off-screen canvas, render, return blob.
- `renderBothVariants(config, palette, stack)`: Use `darkVariant`/`lightVariant` from color engine,
  render each.

**Step 4: Run tests, verify pass**

**Step 5: Commit**

```bash
git add docs/specs/renderer.md tests/core/renderer.test.js js/core/renderer.js
git commit -m "Add renderer with layer compositing, off-screen canvas, and blob export."
```

---

## Task 12: Presets

**Files:**
- Create: `js/core/presets.js`

**Step 1: Create 10-15 preset configurations**

Each preset is a complete WallpaperConfig object (same structure as config serialization). Include
a `name` and `description` alongside the config.

Example presets:
- "Sunset Gradient" — warm analogous palette, 2-layer (radial gradient + waves).
- "Ocean Deep" — cool triadic palette, 3-layer (linear gradient + noise + particles).
- "Neon City" — complementary neons, 2-layer (conic gradient + geometric hexagons).
- "Forest Canopy" — green analogous, 3-layer (gradient + noise + particles).
- "Minimalist Dots" — monochrome-ish, 2-layer (flat gradient + particles dots).
- "Constellation" — dark base + constellation particles.
- "Geometric Flow" — triadic + geometric triangles + waves overlay.
- "Warm Abstract" — split-complementary + noise + gradient.
- "Cool Breeze" — analogous blues + waves + subtle noise.
- "Bold Blocks" — tetradic + geometric squares.

Each preset should render beautifully with both dark and light variants.

**Step 2: Commit**

```bash
git add js/core/presets.js
git commit -m "Add 10+ curated wallpaper presets."
```

---

## Task 13: CSS Theme System

**Files:**
- Create: `css/variables.css`
- Create: `css/base.css`
- Create: `css/components.css`

**Step 1: Create variables.css**

Define all CSS custom properties for the neumorphic glass theme:

```css
:root {
  /* Light mode (default). */
  --bg-primary: rgba(235, 235, 240, 0.95);
  --bg-panel: rgba(255, 255, 255, 0.6);
  --bg-panel-hover: rgba(255, 255, 255, 0.8);
  --text-primary: #1a1a2e;
  --text-secondary: #4a4a6a;
  --accent: #6c63ff;
  --accent-hover: #5a52d5;
  --border: rgba(255, 255, 255, 0.3);
  --shadow-light: rgba(255, 255, 255, 0.8);
  --shadow-dark: rgba(0, 0, 0, 0.15);
  --glass-blur: 20px;
  --glass-bg: rgba(255, 255, 255, 0.25);
  --neu-raised: 6px 6px 12px var(--shadow-dark), -6px -6px 12px var(--shadow-light);
  --neu-inset: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
  --radius: 16px;
  --radius-sm: 8px;
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --transition: 0.2s ease;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg-primary: rgba(15, 15, 25, 0.95);
    --bg-panel: rgba(30, 30, 50, 0.7);
    --bg-panel-hover: rgba(40, 40, 60, 0.8);
    --text-primary: #e0e0f0;
    --text-secondary: #a0a0c0;
    --accent: #7c73ff;
    --accent-hover: #6c63ff;
    --border: rgba(255, 255, 255, 0.1);
    --shadow-light: rgba(255, 255, 255, 0.05);
    --shadow-dark: rgba(0, 0, 0, 0.4);
    --glass-bg: rgba(30, 30, 50, 0.4);
    --neu-raised: 6px 6px 12px var(--shadow-dark), -6px -6px 12px var(--shadow-light);
    --neu-inset: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
  }
}

[data-theme="dark"] {
  --bg-primary: rgba(15, 15, 25, 0.95);
  --bg-panel: rgba(30, 30, 50, 0.7);
  --bg-panel-hover: rgba(40, 40, 60, 0.8);
  --text-primary: #e0e0f0;
  --text-secondary: #a0a0c0;
  --accent: #7c73ff;
  --accent-hover: #6c63ff;
  --border: rgba(255, 255, 255, 0.1);
  --shadow-light: rgba(255, 255, 255, 0.05);
  --shadow-dark: rgba(0, 0, 0, 0.4);
  --glass-bg: rgba(30, 30, 50, 0.4);
  --neu-raised: 6px 6px 12px var(--shadow-dark), -6px -6px 12px var(--shadow-light);
  --neu-inset: inset 4px 4px 8px var(--shadow-dark), inset -4px -4px 8px var(--shadow-light);
}
```

**Step 2: Create base.css**

Reset, typography, body background, scrollbar styling. Apply `background: var(--bg-primary)`,
`color: var(--text-primary)`, system font stack. Smooth transitions on color-scheme changes.

**Step 3: Create components.css**

Neumorphic glass components: `.glass-panel`, `.neu-button`, `.neu-input`, `.neu-select`,
`.neu-slider`, `.color-swatch`, `.layer-row`, `.preview-container`, `.export-bar`, `.footer`.

Each uses `backdrop-filter: blur(var(--glass-blur))`, `background: var(--glass-bg)`,
`border: 1px solid var(--border)`, `border-radius: var(--radius)`, and appropriate shadows.

**Step 4: Commit**

```bash
git add css/
git commit -m "Add neumorphic glass CSS theme with dark/light mode support."
```

---

## Task 14: HTML Structure

**Files:**
- Create: `index.html`

**Step 1: Write index.html**

Complete HTML document with:
- `<head>`: meta charset, viewport, title, CSS links (variables, base, components).
- `<body>`: Two-panel layout.
  - `#controls-panel.glass-panel`: Resolution picker, harmony selector, color palette bar, layer
    panel, pattern config area.
  - `#preview-panel`: Preview canvas, dark/light toggle for preview, export bar.
  - `<footer>`: Credits, links, copyright.
- `<script type="module" src="js/main.js">` at end of body.

All UI elements should have appropriate IDs and classes matching the CSS components. Use semantic
HTML (`<select>`, `<input type="range">`, `<button>`, `<details>` for collapsible sections).

Include the theme toggle button in the header/nav area.

**Step 2: Commit**

```bash
git add index.html
git commit -m "Add HTML structure with two-panel layout and all UI elements."
```

---

## Task 15: UI — Theme Toggle

**Files:**
- Create: `js/ui/theme.js`

**Step 1: Implement theme detection and toggle**

```js
// js/ui/theme.js

export function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }
  updateToggleIcon();
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const isDark = current === 'dark' ||
    (!current && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const next = isDark ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateToggleIcon();
}

function updateToggleIcon() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark' ||
    (!document.documentElement.getAttribute('data-theme') &&
     window.matchMedia('(prefers-color-scheme: dark)').matches);
  btn.textContent = isDark ? '☀️' : '🌙';
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}
```

**Step 2: Commit**

```bash
git add js/ui/theme.js
git commit -m "Add theme toggle with system preference detection and localStorage persistence."
```

---

## Task 16: UI — Controls (Resolution, Palette, Pattern Selector)

**Files:**
- Create: `js/ui/controls.js`

**Step 1: Implement controls module**

This module wires up the resolution dropdown, custom resolution inputs, harmony selector, color
palette bar (swatches + color pickers), and pattern type selector.

Key responsibilities:
- Populate resolution `<select>` with presets from a RESOLUTIONS constant.
- Show/hide custom width/height inputs when "Custom" is selected.
- Wire harmony `<select>` to regenerate palette via color engine.
- Render color swatches that open native `<input type="color">` on click.
- Populate pattern type `<select>` from the pattern registry.
- Emit custom events (or call callbacks) when any control changes so the preview updates.

Export an `initControls(onChange)` function that sets up all event listeners and calls `onChange`
whenever any setting changes.

**Step 2: Commit**

```bash
git add js/ui/controls.js
git commit -m "Add UI controls for resolution, palette, and pattern selection."
```

---

## Task 17: UI — Layers Panel

**Files:**
- Create: `js/ui/layers-panel.js`

**Step 1: Implement layers panel**

Renders the layer stack as a list of `.layer-row` elements. Each row shows:
- Drag handle (☰ icon).
- Pattern type label.
- Opacity slider (`<input type="range">`).
- Blend mode dropdown (`<select>`).
- Expand/collapse button for full pattern config.
- Duplicate button.
- Delete button.

Supports drag-and-drop reordering via native HTML5 drag events (`draggable`, `dragstart`,
`dragover`, `drop`).

When a layer is expanded, show pattern-specific config inputs (generated dynamically based on the
pattern's `defaultConfig()` keys and types).

Export `initLayersPanel(state, onChange)` where state is the current app state and onChange is
called when layers change.

**Step 2: Commit**

```bash
git add js/ui/layers-panel.js
git commit -m "Add layers panel UI with drag reorder, opacity, blend modes, and pattern config."
```

---

## Task 18: UI — Preview Canvas

**Files:**
- Create: `js/ui/preview.js`

**Step 1: Implement preview module**

Manages the preview canvas element. Renders the wallpaper at a reduced resolution (scaled to fit
the preview area) and displays it.

Key behavior:
- Debounce renders (100ms) so rapid control changes don't cause performance issues.
- Scale the canvas to fit the preview container while maintaining aspect ratio.
- Show both dark and light variants (either side-by-side or with a toggle).
- Use `requestAnimationFrame` for smooth rendering.

Export `initPreview(canvasElement)` and `updatePreview(config, palette, layers)`.

**Step 2: Commit**

```bash
git add js/ui/preview.js
git commit -m "Add live preview canvas with debounced rendering and aspect ratio scaling."
```

---

## Task 19: UI — Export & Sharing

**Files:**
- Create: `js/ui/download.js`

**Step 1: Implement export and sharing**

- "Download Dark" / "Download Light": Render at full resolution on off-screen canvas, convert to
  blob, trigger download with `<a>` element and `URL.createObjectURL`.
- "Download Both": Trigger both downloads sequentially (slight delay between to avoid browser
  blocking).
- "Copy Share Link": Use `config.toShareURL()` with `window.location.origin +
  window.location.pathname` as base URL. Copy to clipboard via `navigator.clipboard.writeText()`.
  Show brief "Copied!" feedback.

Export `initDownload(getState)` where `getState` returns the current wallpaper config.

**Step 2: Commit**

```bash
git add js/ui/download.js
git commit -m "Add download (PNG export) and share link generation."
```

---

## Task 20: Main App Wiring

**Files:**
- Create: `js/main.js`

**Step 1: Wire everything together**

`main.js` is the entry point. It:
1. Imports all modules.
2. Initializes theme.
3. Checks URL for shared config (via `fromShareURL`). If present, loads it.
4. Otherwise, loads a random preset or generates a default wallpaper.
5. Initializes controls, layers panel, preview, and download UI.
6. Sets up the change flow: any control change → update app state → re-render preview.
7. Wires theme toggle button.

The app state is a single object holding the current WallpaperConfig. All UI modules read from
and write to this state.

**Step 2: Verify the app loads in a browser**

Run a simple HTTP server: `npx serve .` or `python3 -m http.server`
Open `http://localhost:3000` (or 8000) and verify:
- Page loads without console errors.
- Theme toggle works.
- Controls render.
- Preview shows a wallpaper.
- Download buttons work.

**Step 3: Commit**

```bash
git add js/main.js
git commit -m "Wire main app entry point connecting all modules."
```

---

## Task 21: Responsive Layout & Mobile

**Files:**
- Modify: `css/components.css`
- Modify: `index.html` (minor viewport/layout adjustments if needed)

**Step 1: Add responsive breakpoints**

Add media queries to `components.css`:
- Below 768px: Switch to single-column layout. Preview at top, controls below in a collapsible
  drawer/accordion.
- Adjust spacing, font sizes, and touch target sizes for mobile.
- Ensure color swatches and layer rows are touch-friendly (min 44px tap targets).

**Step 2: Test on mobile viewport**

Use browser dev tools responsive mode to verify layout at 375px and 768px widths.

**Step 3: Commit**

```bash
git add css/components.css index.html
git commit -m "Add responsive layout with mobile-first breakpoints."
```

---

## Task 22: Footer & Final Polish

**Files:**
- Modify: `index.html` (footer content if not already complete)
- Modify: `css/components.css` (footer styles)
- Update: all spec files in `docs/specs/` to reflect final implementation

**Step 1: Finalize footer**

Ensure the footer contains:
- "Crafted with ♥ by Luke Hollenback and Claude Code"
- Link to `https://lukehollenback.me`
- Link to `https://github.com/lukehollenback/wallpaper-generator`
- "Built with spec-driven development"
- "© 2026 Luke Hollenback"

Style with subtle glass effect, centered text.

**Step 2: Update all specs**

Review each spec file against the final implementation. Update any behaviors that changed during
implementation. Ensure specs accurately reflect what was built.

**Step 3: Run all tests one final time**

Run: `npx vitest run --config tests/vitest.config.js`
Expected: All tests pass.

**Step 4: Final commit**

```bash
git add .
git commit -m "Finalize footer, update specs to match implementation, verify all tests pass."
```

---

## Summary

| Task | Description | Estimated Steps |
|------|-------------|----------------|
| 1 | Project scaffolding | 7 |
| 2 | Color engine spec | 2 |
| 3 | Color engine tests | 3 |
| 4 | Color engine implementation | 3 |
| 5 | Layer system spec + tests | 4 |
| 6 | Layer system implementation | 3 |
| 7 | Config serialization (spec + test + impl) | 5 |
| 8 | Pattern system spec | 2 |
| 9 | Gradient pattern + registry | 3 |
| 10 | Remaining 5 pattern modules | 3 |
| 11 | Renderer (spec + test + impl) | 5 |
| 12 | Presets | 2 |
| 13 | CSS theme system | 4 |
| 14 | HTML structure | 2 |
| 15 | UI: Theme toggle | 2 |
| 16 | UI: Controls | 2 |
| 17 | UI: Layers panel | 2 |
| 18 | UI: Preview canvas | 2 |
| 19 | UI: Export & sharing | 2 |
| 20 | Main app wiring | 3 |
| 21 | Responsive layout | 3 |
| 22 | Footer & final polish | 4 |
| **Total** | | **62 steps** |
