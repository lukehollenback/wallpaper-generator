# Layer System Specification

## Overview

A wallpaper is composed of an ordered stack of layers, rendered bottom-to-top. Each layer
references a pattern type and its configuration, plus compositing properties.

## Data Types

### Layer

```
{
  id: string,            → Unique identifier.
  patternType: string,   → One of the registered pattern type names.
  patternConfig: object, → Pattern-specific configuration object.
  opacity: number,       → 0 to 1. Clamped on set.
  blendMode: string,     → A valid Canvas globalCompositeOperation value.
  filters: {             → Optional CSS-style filters.
    blur: number,        → Pixels. Default 0.
    brightness: number,  → Multiplier. Default 1.
    contrast: number,    → Multiplier. Default 1.
    hueRotate: number,   → Degrees. Default 0.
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
- Adds a layer to the top of the stack. Returns a new stack array.

### B5: Remove Layer from Stack
- Given a layer id, removes it from the stack. Throws if not found. Returns a new stack array.

### B6: Reorder Layer
- Given a layer id and a new index, moves the layer to that position.
- Clamps index to valid range (0 to length-1). Returns a new stack array.

### B7: Duplicate Layer
- Given a layer id, creates a copy with a new unique id and inserts it directly above the
  original. Returns a new stack array.

### B8: Update Layer
- Given a layer id and a partial update object, merges the update into the layer.
- Opacity is clamped. Blend mode is validated. Returns a new stack array.

### B9: Filter Defaults
- A new layer's filters default to: blur 0, brightness 1, contrast 1, hueRotate 0.

### B10: Get Filter CSS String
- Given a layer, returns a CSS filter string like "blur(2px) brightness(1.2)".
- Omits filters at their default value. Returns empty string if all defaults.
