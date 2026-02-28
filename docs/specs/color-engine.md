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

### B1: HSL to RGB Conversion
- Given an HSL color, returns the equivalent RGB color.
- Hue wraps modulo 360 (e.g., 390 becomes 30, -30 becomes 330).
- Saturation and lightness are clamped to 0-100.

### B2: RGB to HSL Conversion
- Given an RGB color, returns the equivalent HSL color.
- RGB values are clamped to 0-255.

### B3: HSL to Hex Conversion
- Given an HSL color, returns a 7-character hex string (#RRGGBB).

### B4: Hex to HSL Conversion
- Given a valid hex string (#RGB or #RRGGBB), returns an HSL color.
- Throws on invalid hex strings.

### B5: Complementary Harmony
- Given a base HSL color, returns an array of 2 colors: [base, base+180 degrees].
- Only the hue changes; saturation and lightness are preserved.

### B6: Analogous Harmony
- Given a base HSL color, returns an array of 3 colors: [base-30 degrees, base, base+30 degrees].

### B7: Triadic Harmony
- Given a base HSL color, returns an array of 3 colors: [base, base+120 degrees, base+240 degrees].

### B8: Split-Complementary Harmony
- Given a base HSL color, returns an array of 3 colors: [base, base+150 degrees, base+210 degrees].

### B9: Tetradic Harmony
- Given a base HSL color, returns an array of 4 colors: [base, base+90 degrees, base+180 degrees,
  base+270 degrees].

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

### B14: HSL to CSS String
- Given an HSL color, returns a CSS-compatible string like "hsl(210, 80%, 50%)".
