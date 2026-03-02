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

### B5: Compute Crop Dimensions
- Given target width/height, a ratio string (e.g. '16:9'), and optional offset values
  (0–1), computes internal render dimensions that "cover" the target at the given aspect
  ratio. Returns `{ internalW, internalH, srcX, srcY }`. When ratio is 'auto' or null,
  returns the target dimensions with zero offset.

### B6: Render with Crop
- When crop is enabled (ratio !== 'auto'), renders the layer stack to an offscreen canvas
  at the internal dimensions from B5, then copies the cropped region to the target context
  via `drawImage`. Falls through to B1 (renderStack) when no crop is needed.
