# Wallpaper Generator → Design Document

**Date:** 2026-02-27
**Status:** Approved

## Overview

A client-side-only desktop and mobile wallpaper generator, hosted statically on GitHub Pages. Generates
dark and light mode wallpaper variants using a layer-based rendering system with color-theory-driven
palettes.

## Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | Vanilla HTML/CSS/JS (ES modules) | Zero build step, trivial GitHub Pages deploy |
| Rendering | Canvas 2D API | Native, no dependencies, handles gradients/shapes/text/layers |
| Sharing | URL-encoded state (LZ-string compressed) | Fully static, no server needed |
| Testing | Vitest | Fast, modern, zero-config for ES modules |
| Color theory depth | Core harmonies + fine-tuning | Covers 95% of use cases without overwhelming UI |

## Architecture

### Project Structure

```
wallpaper-generator/
├── index.html                    → Single entry point
├── css/
│   ├── variables.css             → CSS custom properties (colors, spacing, glass effects)
│   ├── base.css                  → Reset, typography, dark/light mode
│   └── components.css            → Neumorphic/glass UI component styles
├── js/
│   ├── main.js                   → App entry, wires everything together
│   ├── core/
│   │   ├── color-engine.js       → Color theory: HSL math, harmony generation, palette creation
│   │   ├── renderer.js           → Canvas 2D rendering: draws layers to canvas at target resolution
│   │   ├── patterns/
│   │   │   ├── gradient.js       → Linear, radial, conic, multi-stop gradients
│   │   │   ├── geometric.js      → Tessellations, grids, polygon fields
│   │   │   ├── waves.js          → Sine waves, organic curves
│   │   │   ├── noise.js          → Simplex/Perlin noise fields (pure JS)
│   │   │   ├── particles.js      → Scatter dots, bokeh, constellation patterns
│   │   │   └── text.js           → Text rendering on layers
│   │   ├── layers.js             → Layer stack: ordering, opacity, blend modes, filters
│   │   ├── config.js             → Serialization/deserialization for URL sharing
│   │   └── presets.js            → Built-in wallpaper presets for quick starts
│   └── ui/
│       ├── controls.js           → Resolution picker, palette UI, pattern selector
│       ├── preview.js            → Live preview canvas (scaled down)
│       ├── layers-panel.js       → Layer management UI
│       ├── download.js           → Export to PNG, share link generation
│       └── theme.js              → Dark/light mode detection and toggle
├── docs/
│   ├── specs/                    → Specification documents
│   └── plans/                    → Design and implementation plans
├── tests/
│   ├── core/
│   │   ├── color-engine.test.js
│   │   ├── renderer.test.js
│   │   ├── layers.test.js
│   │   └── config.test.js
│   └── vitest.config.js
├── package.json                  → Dev dependencies only (vitest)
└── .gitignore
```

### Key Principles

- **Core is pure logic, zero DOM.** `color-engine.js`, `renderer.js`, `layers.js`, `config.js` have no
  DOM dependencies → easily testable with Vitest.
- **Patterns are pluggable.** Each pattern module exports a `draw(ctx, width, height, config)` function.
  Adding a new pattern = adding a file and registering it.
- **Renderer takes a layer stack + target resolution** → draws each layer in order, applying blend modes
  and opacity per layer.
- **Config serializer** encodes the full wallpaper state into a URL-safe string.

## Color Engine

Works entirely in **HSL color space** (hue 0–360, saturation 0–100, lightness 0–100).

### Harmony Types

| Harmony | Algorithm |
|---|---|
| Complementary | Base hue + 180° |
| Analogous | Base hue ± 30° (3 colors) |
| Triadic | Base hue + 120°, + 240° |
| Split-complementary | Base hue + 150°, + 210° |
| Tetradic | Base hue + 90°, + 180°, + 270° |

### Palette Flow

1. User picks a base color (color picker or random).
2. User selects a harmony type.
3. Engine generates harmony colors.
4. User can fine-tune each color's saturation and lightness.
5. Engine generates dark and light mode variants automatically:
   - Light mode → higher lightness, slightly desaturated backgrounds.
   - Dark mode → lower lightness, slightly more saturated accents.

### Dark/Light Wallpaper Generation

The palette's dark/light variants drive the wallpaper output. Same patterns, same layout, different color
mappings.

### Manual Override

Users can bypass harmony rules and manually set any color.

## Pattern System

| Pattern | Description | Key Config |
|---|---|---|
| Gradient | Linear, radial, conic with multiple color stops | Direction/center, stop positions, palette colors |
| Geometric | Tessellations, hex grids, triangulated meshes, polygon scatter | Shape type, density, size variance, rotation |
| Waves | Layered sine waves, organic flowing curves | Amplitude, frequency, phase, count |
| Noise | Simplex noise fields as color maps or displacement | Scale, octaves, color mapping |
| Particles | Bokeh circles, dot scatter, constellation patterns | Count, size range, connection distance |
| Text | Rendered text on a layer | Font, size, content, alignment, color |

## Layer System

- Each wallpaper is a stack of layers, rendered bottom-to-top.
- Each layer has: pattern type, pattern config, opacity (0–1), blend mode
  (`globalCompositeOperation`), and optional filters (blur, brightness, contrast, hue-rotate).
- Users can add, remove, reorder (drag), and duplicate layers.
- Default: 2 layers (gradient base + one pattern on top).

## UI Design

### Layout

- **Desktop:** Two-panel. Left → controls (resolution, palette, layers). Right → live preview.
- **Mobile:** Single column. Controls in accordion/drawer at bottom. Preview takes full width above.

### Neumorphic / Glass Theme

- `backdrop-filter: blur()` and semi-transparent backgrounds for glass effect.
- Subtle inset/outset box-shadows for neumorphic elements.
- **Dark mode:** Dark translucent panels, light text, soft glow accents.
- **Light mode:** Frosted white panels, dark text, subtle shadows.
- Follows `prefers-color-scheme` by default, with manual toggle.
- All theming via CSS custom properties in `variables.css`.

### Key UI Components

- **Resolution picker:** Dropdown with common presets + custom input.
- **Color palette bar:** Swatches with click-to-edit. Harmony selector above.
- **Layer panel:** Visual stack with drag handles, opacity sliders, blend mode dropdowns.
- **Preview:** Live-rendered at reduced resolution, CSS-scaled to fit viewport.
- **Export bar:** "Download Dark" / "Download Light" / "Download Both" / "Copy Share Link".

### Footer

- "Crafted with ♥ by Luke Hollenback and Claude Code"
- Link → `https://lukehollenback.me`
- Link → `https://github.com/lukehollenback/wallpaper-generator`
- "Built with spec-driven development"
- © 2026 Luke Hollenback

## Export & Sharing

### Export

- Off-screen canvas renders at target resolution.
- `canvas.toBlob('image/png')` → download via temporary `<a>` element.
- "Download Both" creates two separate PNGs.
- Naming: `wallpaper-{dark|light}-{width}x{height}.png`.

### URL Sharing

- Config serialized to JSON → compressed with LZ-string → URL hash fragment.
- Example: `https://lukehollenback.github.io/wallpaper-generator/#config=eNpLzs8ty...`
- On load, app checks for hash config → deserializes and renders if present.
- "Copy Share Link" generates URL and copies to clipboard.

### Resolutions

Desktop: 1920×1080, 2560×1440, 3840×2160, 5120×2880.
Ultrawide: 2560×1080, 3440×1440, 5120×1440.
Mobile: 1080×1920, 1170×2532, 1440×3120.
Plus custom resolution input.

## Testing Strategy

### Tested (pure logic)

- **Color engine:** Harmony calculations, dark/light variants, HSL↔RGB↔Hex conversions, hue wrapping.
- **Config serialization:** Round-trip serialize/deserialize equality. Edge cases.
- **Layers:** Ordering, opacity clamping, blend mode validation.
- **Pattern modules:** `draw()` callable with valid config, no errors. Math/config validation.
- **Resolution presets:** Valid positive integer dimensions.

### Not tested (pragmatism)

- Visual output (too brittle for generative art).
- DOM/UI interactions (would need browser environment).

### Spec-Driven

Specs in `docs/specs/` describe behaviors. Tests verify those behaviors. Both updated on every impactful
change.
