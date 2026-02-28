# Pattern System Specification

## Overview

Patterns are pluggable rendering modules. Each draws onto a Canvas 2D context using colors from
the palette. The system uses a registry to map pattern names to their modules.

## Pattern Interface

Every pattern module exports:
- `name` → string identifying the pattern type.
- `defaultConfig()` → returns the default configuration object for this pattern.
- `draw(ctx, width, height, colors, config)` → renders the pattern onto the canvas context.
  - `ctx` → CanvasRenderingContext2D.
  - `width`, `height` → canvas dimensions in pixels.
  - `colors` → array of HSL color objects (`{ h, s, l }`).
  - `config` → pattern-specific configuration (merged with defaults).

## Pattern Registry

- `register(patternModule)` → registers a pattern by its `name` property.
- `get(name)` → returns the pattern module. Throws if not found.
- `list()` → returns array of registered pattern names.

## Pattern Types

### gradient
- Config: `{ type: 'linear'|'radial'|'conic', angle: number, cx: number, cy: number }`
- Defaults: `{ type: 'linear', angle: 135, cx: 0.5, cy: 0.5 }`
- Draws linear, radial, or conic gradients with palette colors as stops.

### geometric
- Config: `{ shape: 'triangles'|'hexagons'|'squares'|'circles'|'diamonds', density: number,
  sizeVariance: number, rotation: number, filled: boolean, seed: number }`
- Defaults: `{ shape: 'triangles', density: 20, sizeVariance: 0.5, rotation: 0, filled: true,
  seed: 42 }`
- Scatters geometric shapes across the canvas using a seeded random.

### waves
- Config: `{ count: number, amplitude: number, frequency: number, phase: number,
  thickness: number }`
- Defaults: `{ count: 5, amplitude: 0.15, frequency: 2, phase: 0, thickness: 3 }`
- Draws layered sine waves. Amplitude is relative to canvas height.

### noise
- Config: `{ scale: number, octaves: number, z: number }`
- Defaults: `{ scale: 4, octaves: 4, z: 0 }`
- Renders simplex noise field mapped to palette colors.

### particles
- Config: `{ count: number, minSize: number, maxSize: number, connectionDistance: number,
  style: 'dots'|'bokeh'|'constellation', seed: number }`
- Defaults: `{ count: 100, minSize: 2, maxSize: 8, connectionDistance: 100,
  style: 'dots', seed: 42 }`

### text
- Config: `{ content: string, fontFamily: string, fontSize: number, x: number, y: number,
  rotation: number, align: string }`
- Defaults: `{ content: 'Hello', fontFamily: 'sans-serif', fontSize: 72, x: 0.5, y: 0.5,
  rotation: 0, align: 'center' }`
- x, y are fractions of canvas width/height (0 to 1).

### landscape
- Config: `{ style: 'mountains'|'hills'|'dunes'|'mesa', layers: number, jaggedness: number,
  heightMin: number, heightMax: number, horizon: number, fill: 'solid'|'lowpoly',
  seed: number }`
- Defaults: `{ style: 'mountains', layers: 4, jaggedness: 0.5, heightMin: 0.2, heightMax: 0.7,
  horizon: 0.65, fill: 'solid', seed: 42 }`
- Draws layered terrain silhouettes from back to front (painter's algorithm).
- Each layer uses a palette color cyclically with modified lightness for depth.
- `jaggedness` → 0 = smooth rolling, 1 = sharp peaks (primarily affects 'mountains').
- `heightMin`/`heightMax` → peak height as fraction of canvas height (0-1).
- `horizon` → Y position of the horizon line (0 = top, 1 = bottom).
- `layers` → number of overlapping silhouette layers (clamped 2-8).
- `fill` → how terrain silhouettes are filled:
  - `solid` → flat color fill (default).
  - `lowpoly` → each silhouette is filled with faceted triangles (clipped to the
    terrain profile). Uses shared low-poly utilities for triangulation and shading.
- Styles:
  - `mountains` → sharp peaks via midpoint displacement, controlled by `jaggedness`.
  - `hills` → smooth sine-based undulation with multiple frequencies.
  - `dunes` → asymmetric gentle Gaussian curves (steeper windward side).
  - `mesa` → flat tops with steep sigmoid-based sides.

### lowpoly
- Config: `{ cellSize: number, jitter: number, lightAngle: number,
  lightIntensity: number, contrast: number, seed: number }`
- Defaults: `{ cellSize: 60, jitter: 0.8, lightAngle: 135, lightIntensity: 0.7,
  contrast: 0.6, seed: 42 }`
- Generates a full-canvas faceted low-poly mesh of triangles.
- Algorithm:
  1. Generate a jittered grid of points (extends beyond canvas to avoid edge artifacts).
  2. Triangulate via Bowyer-Watson Delaunay triangulation.
  3. Shade each face based on a virtual directional light for a 3D crystalline look.
- `cellSize` → approximate grid cell size in pixels (smaller = denser mesh).
- `jitter` → how much each point is displaced from the grid (0 = perfect grid, 1 = full cell).
- `lightAngle` → direction of virtual light in degrees (0 = right, 90 = top).
- `lightIntensity` → how strongly the light affects shading (0-1).
- `contrast` → how much face lightness varies (0 = flat, 1 = high variation).
- Shared utilities in `lowpoly-utils.js` → also used by landscape's `fill: 'lowpoly'` mode.

### celestial
- Config: `{ style: 'planet'|'moon'|'sun'|'starfield', size: number, x: number, y: number,
  hasRings: boolean, hasGlow: boolean, starCount: number, seed: number }`
- Defaults: `{ style: 'planet', size: 0.25, x: 0.5, y: 0.3, hasRings: false, hasGlow: true,
  starCount: 200, seed: 42 }`
- `size` → diameter relative to canvas min dimension (0.05-0.8).
- `x`, `y` → position as fractions of canvas width/height (0-1).
- Styles:
  - `planet` → filled circle with radial gradient 3D shading. Optional rings via `hasRings`
    (elliptical bands). Optional atmospheric glow via `hasGlow`.
  - `moon` → filled circle with muted color. Seeded random craters (clipped to disk).
    Optional soft white glow via `hasGlow`.
  - `sun` → filled circle with warm color. Always has a large radial glow. Rays radiate
    outward at seeded random angles with low opacity.
  - `starfield` → scatters `starCount` small circles (varying size 0.5-3px) at seeded
    random positions. Varying brightness/opacity. ~15% of stars are larger (twinkling).
