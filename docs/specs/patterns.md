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
