# Config Serialization Specification

## Overview

Wallpaper state is serialized to a URL-safe string for sharing. The config includes version,
resolution, palette, and the full layer stack.

## Data Types

### WallpaperConfig

```
{
  version: 1,
  resolution: { width: number, height: number },
  palette: {
    base: { h: number, s: number, l: number },
    harmony: string,
    colors: [{ h: number, s: number, l: number }, ...],
  },
  layers: Layer[],
}
```

## Behaviors

### B1 → Serialize Config

- Given a WallpaperConfig, returns a URL-safe base64 string.
- Algorithm: JSON.stringify → btoa (with Unicode-safe encoding) → replace `+` with `-`, `/`
  with `_`, remove `=` padding.

### B2 → Deserialize Config

- Given a URL-safe base64 string, returns a WallpaperConfig.
- Reverses B1's algorithm. Throws on invalid/corrupted input.

### B3 → Round-Trip Integrity

- Deserializing a serialized config produces an identical object.

### B4 → Generate Share URL

- Given a WallpaperConfig and a base URL, returns a full URL with the config in the hash
  fragment as `#config=<serialized>`.

### B5 → Parse Share URL

- Given a URL with a `#config=` hash fragment, returns the deserialized WallpaperConfig.
- Returns null if no config fragment is present.
