# Renderer Specification

## Overview

The renderer draws a wallpaper by compositing a stack of pattern layers onto a Canvas 2D
context. It handles layer ordering, opacity, blend modes, and filters. It also provides
off-screen rendering for PNG export.

## Behaviors

### B1: Render Layer Stack
- Given a canvas context, width, height, palette (array of HSL colors), and a layer stack:
  for each layer bottom-to-top, save context, set globalAlpha to layer.opacity, set
  globalCompositeOperation to layer.blendMode, set ctx.filter to the layer's CSS filter string,
  call the layer's pattern draw function, then restore context.

### B2: Create Off-Screen Canvas
- Given width and height, returns `{ canvas, ctx }` using OffscreenCanvas if available,
  falling back to document.createElement('canvas').

### B3: Render to Blob
- Given width, height, palette, and layer stack, renders to an off-screen canvas and returns
  a PNG Blob via canvas.convertToBlob() or canvas.toBlob().

### B4: Render Both Variants
- Given width, height, base palette colors, and layer stack, uses darkVariant and lightVariant
  from the color engine to create two palettes, renders each, and returns
  `{ dark: Blob, light: Blob }`.

### B5: Compute Output Dimensions
- Given a resolution `{ width, height }` and a ratio string (e.g. '16:9'), computes the
  effective output dimensions. The longer dimension from the resolution is preserved as the
  longer edge of the output; the shorter edge is computed from the ratio. When ratio is 'auto'
  or null, returns the resolution as-is. Returns `{ width, height }`.
- Examples (resolution 1920×1080):
  - auto → 1920×1080 (unchanged).
  - 16:9 → 1920×1080 (already matches).
  - 1:1 → 1920×1920 (square, longer edge preserved).
  - 9:16 → 1080×1920 (portrait, longer edge becomes height).

### B6: Render with Crop
- Renders patterns at the resolution's native aspect ratio, then center-crops the result to
  the output dimensions. Patterns always see proportions matching the resolution (e.g. 16:9),
  regardless of the output shape. When the resolution AR matches the output AR, renders
  directly with no offscreen canvas.
- Internal render dimensions are computed to "cover" the output at the resolution's AR.
  The crop is always centered.
