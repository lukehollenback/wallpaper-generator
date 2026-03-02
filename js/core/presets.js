/**
 * Wallpaper Presets Module.
 *
 * Provides a curated collection of wallpaper presets. Each preset defines a name,
 * description, and a createConfig() function that returns a complete WallpaperConfig
 * object ready for rendering.
 *
 * Presets cover all pattern types, all harmony types, a range of blend modes and
 * opacities, and both warm and cool palettes.
 */

/**
 * @typedef {object} Preset
 * @property {string} name → Human-readable preset name.
 * @property {string} description → Short description of the visual effect.
 * @property {function(): object} createConfig → Returns a WallpaperConfig object.
 */

/** @type {Preset[]} */
export const presets = [
  // 1. Sunset Gradient → warm analogous, gradient + waves.
  {
    name: 'Sunset Gradient',
    description: 'Warm analogous palette with flowing waves over a sunset gradient.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 20, s: 85, l: 55 },
          harmony: 'analogous',
          colors: [
            { h: 350, s: 85, l: 55 },
            { h: 20, s: 85, l: 55 },
            { h: 50, s: 85, l: 55 },
          ],
        },
        layers: [
          {
            id: 'preset-sunset-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 160, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-sunset-2',
            patternType: 'waves',
            patternConfig: { count: 6, amplitude: 0.12, frequeny: 3, phase: 0, thickness: 2 },
            opacity: 0.4,
            blendMode: 'soft-light',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 2. Ocean Deep → cool triadic, gradient + noise + particles.
  {
    name: 'Ocean Deep',
    description: 'Deep ocean blues with triadic harmony, layered noise, and floating particles.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 210, s: 80, l: 40 },
          harmony: 'triadic',
          colors: [
            { h: 210, s: 80, l: 40 },
            { h: 330, s: 80, l: 40 },
            { h: 90, s: 80, l: 40 },
          ],
        },
        layers: [
          {
            id: 'preset-ocean-1',
            patternType: 'gradient',
            patternConfig: { type: 'radial', angle: 0, x: 0.5, y: 0.6 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-ocean-2',
            patternType: 'noise',
            patternConfig: { scale: 3, octaves: 4, z: 0 },
            opacity: 0.35,
            blendMode: 'overlay',
            filters: { blur: 1, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-ocean-3',
            patternType: 'particles',
            patternConfig: { count: 60, minSize: 1, maxSize: 4, connectionDistance: 100,
              style: 'dots', seed: 77 },
            opacity: 0.3,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 3. Neon City → complementary neons, conic gradient + geometric hexagons.
  {
    name: 'Neon City',
    description: 'Electric neons with complementary contrast, conic sweep, and hexagonal shapes.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 280, s: 90, l: 55 },
          harmony: 'complementary',
          colors: [
            { h: 280, s: 90, l: 55 },
            { h: 100, s: 90, l: 55 },
          ],
        },
        layers: [
          {
            id: 'preset-neon-1',
            patternType: 'gradient',
            patternConfig: { type: 'conic', angle: 0, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-neon-2',
            patternType: 'geometric',
            patternConfig: { shape: 'hexagons', density: 12, sizeVariance: 0.4,
              rotation: 0, filled: false, seed: 33 },
            opacity: 0.5,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1.1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 4. Forest Canopy → green analogous, gradient + noise + particles constellation.
  {
    name: 'Forest Canopy',
    description: 'Lush greens with analogous harmony, organic noise, and constellation overlay.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 135, s: 65, l: 42 },
          harmony: 'analogous',
          colors: [
            { h: 105, s: 65, l: 42 },
            { h: 135, s: 65, l: 42 },
            { h: 165, s: 65, l: 42 },
          ],
        },
        layers: [
          {
            id: 'preset-forest-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-forest-2',
            patternType: 'noise',
            patternConfig: { scale: 5, octaves: 3, z: 10 },
            opacity: 0.4,
            blendMode: 'multiply',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-forest-3',
            patternType: 'particles',
            patternConfig: { count: 80, minSize: 1, maxSize: 3, connectionDistance: 120,
              style: 'constellation', seed: 55 },
            opacity: 0.25,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 5. Minimalist Dots → muted split-complementary, gradient + particles dots.
  {
    name: 'Minimalist Dots',
    description: 'Clean muted palette with split-complementary harmony and scattered dots.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 45, s: 40, l: 70 },
          harmony: 'split-complementary',
          colors: [
            { h: 45, s: 40, l: 70 },
            { h: 195, s: 40, l: 70 },
            { h: 255, s: 40, l: 70 },
          ],
        },
        layers: [
          {
            id: 'preset-minimal-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 90, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-minimal-2',
            patternType: 'particles',
            patternConfig: { count: 150, minSize: 2, maxSize: 6, connectionDistance: 100,
              style: 'dots', seed: 12 },
            opacity: 0.5,
            blendMode: 'multiply',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 6. Constellation → dark base, gradient + particles constellation.
  {
    name: 'Constellation',
    description: 'Dark starfield with connected constellation particles over a deep gradient.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 240, s: 60, l: 15 },
          harmony: 'analogous',
          colors: [
            { h: 210, s: 60, l: 15 },
            { h: 240, s: 60, l: 15 },
            { h: 270, s: 60, l: 15 },
          ],
        },
        layers: [
          {
            id: 'preset-constellation-1',
            patternType: 'gradient',
            patternConfig: { type: 'radial', angle: 0, x: 0.5, y: 0.4 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-constellation-2',
            patternType: 'particles',
            patternConfig: { count: 120, minSize: 1, maxSize: 3, connectionDistance: 150,
              style: 'constellation', seed: 99 },
            opacity: 0.7,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1.2, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 7. Geometric Flow → triadic, gradient + geometric triangles + waves.
  {
    name: 'Geometric Flow',
    description: 'Triadic colors with layered triangles and flowing wave lines.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 0, s: 75, l: 50 },
          harmony: 'triadic',
          colors: [
            { h: 0, s: 75, l: 50 },
            { h: 120, s: 75, l: 50 },
            { h: 240, s: 75, l: 50 },
          ],
        },
        layers: [
          {
            id: 'preset-geoflow-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 45, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-geoflow-2',
            patternType: 'geometric',
            patternConfig: { shape: 'triangles', density: 15, sizeVariance: 0.6,
              rotation: 30, filled: true, seed: 21 },
            opacity: 0.35,
            blendMode: 'overlay',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-geoflow-3',
            patternType: 'waves',
            patternConfig: { count: 4, amplitude: 0.08, frequeny: 2, phase: 1, thickness: 2 },
            opacity: 0.3,
            blendMode: 'soft-light',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 8. Warm Abstract → split-complementary, noise + gradient overlay.
  {
    name: 'Warm Abstract',
    description: 'Rich warm tones with split-complementary harmony and abstract noise texture.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 15, s: 80, l: 50 },
          harmony: 'split-complementary',
          colors: [
            { h: 15, s: 80, l: 50 },
            { h: 165, s: 80, l: 50 },
            { h: 225, s: 80, l: 50 },
          ],
        },
        layers: [
          {
            id: 'preset-warmabs-1',
            patternType: 'noise',
            patternConfig: { scale: 6, octaves: 5, z: 3 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-warmabs-2',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 135, x: 0.5, y: 0.5 },
            opacity: 0.6,
            blendMode: 'overlay',
            filters: { blur: 0, brightness: 1, contrast: 1.1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 9. Cool Breeze → analogous blues, gradient + waves + noise.
  {
    name: 'Cool Breeze',
    description: 'Calm blue analogous palette with gentle waves and subtle noise texture.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 200, s: 70, l: 55 },
          harmony: 'analogous',
          colors: [
            { h: 170, s: 70, l: 55 },
            { h: 200, s: 70, l: 55 },
            { h: 230, s: 70, l: 55 },
          ],
        },
        layers: [
          {
            id: 'preset-breeze-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 0, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-breeze-2',
            patternType: 'waves',
            patternConfig: { count: 8, amplitude: 0.06, frequeny: 4, phase: 0.5, thickness: 1.5 },
            opacity: 0.35,
            blendMode: 'soft-light',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-breeze-3',
            patternType: 'noise',
            patternConfig: { scale: 8, octaves: 3, z: 5 },
            opacity: 0.2,
            blendMode: 'overlay',
            filters: { blur: 2, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 10. Bold Blocks → tetradic, gradient + geometric squares.
  {
    name: 'Bold Blocks',
    description: 'Tetradic color explosion with bold filled squares over a gradient base.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 30, s: 85, l: 50 },
          harmony: 'tetradic',
          colors: [
            { h: 30, s: 85, l: 50 },
            { h: 120, s: 85, l: 50 },
            { h: 210, s: 85, l: 50 },
            { h: 300, s: 85, l: 50 },
          ],
        },
        layers: [
          {
            id: 'preset-blocks-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 135, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-blocks-2',
            patternType: 'geometric',
            patternConfig: { shape: 'squares', density: 10, sizeVariance: 0.7,
              rotation: 15, filled: true, seed: 64 },
            opacity: 0.55,
            blendMode: 'hard-light',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 11. Aurora → green/purple, gradient + waves + noise.
  {
    name: 'Aurora',
    description: 'Northern lights effect with green-purple complementary shimmer and noise.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 150, s: 75, l: 45 },
          harmony: 'complementary',
          colors: [
            { h: 150, s: 75, l: 45 },
            { h: 330, s: 75, l: 45 },
          ],
        },
        layers: [
          {
            id: 'preset-aurora-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 0, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 0.9, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-aurora-2',
            patternType: 'waves',
            patternConfig: { count: 10, amplitude: 0.18, frequeny: 1.5, phase: 0, thickness: 4 },
            opacity: 0.45,
            blendMode: 'screen',
            filters: { blur: 3, brightness: 1.1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-aurora-3',
            patternType: 'noise',
            patternConfig: { scale: 4, octaves: 4, z: 7 },
            opacity: 0.2,
            blendMode: 'color-dodge',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 12. Candy → pink tetradic, gradient + particles bokeh.
  {
    name: 'Candy',
    description: 'Playful pink tetradic palette with soft bokeh particles and radial glow.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 330, s: 80, l: 65 },
          harmony: 'tetradic',
          colors: [
            { h: 330, s: 80, l: 65 },
            { h: 60, s: 80, l: 65 },
            { h: 150, s: 80, l: 65 },
            { h: 240, s: 80, l: 65 },
          ],
        },
        layers: [
          {
            id: 'preset-candy-1',
            patternType: 'gradient',
            patternConfig: { type: 'radial', angle: 0, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-candy-2',
            patternType: 'particles',
            patternConfig: { count: 50, minSize: 5, maxSize: 25, connectionDistance: 100,
              style: 'bokeh', seed: 88 },
            opacity: 0.6,
            blendMode: 'screen',
            filters: { blur: 2, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 13. Mountain Sunset → gradient background + landscape mountains + celestial sun.
  {
    name: 'Mountain Sunset',
    description: 'Warm sunset gradient behind layered mountain silhouettes with a glowing sun.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 25, s: 85, l: 55 },
          harmony: 'analogous',
          colors: [
            { h: 355, s: 75, l: 50 },
            { h: 25, s: 85, l: 55 },
            { h: 45, s: 90, l: 60 },
          ],
        },
        layers: [
          {
            id: 'preset-mtsunset-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-mtsunset-2',
            patternType: 'celestial',
            patternConfig: { style: 'sun', size: 0.15, x: 0.75, y: 0.25, hasGlow: true,
              seed: 10 },
            opacity: 0.8,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-mtsunset-3',
            patternType: 'landscape',
            patternConfig: { style: 'mountains', layers: 5, jaggedness: 0.6, heightMin: 0.2,
              heightMax: 0.6, horizon: 0.6, seed: 42 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 14. Moonlit Peaks → dark gradient + landscape mountains + celestial moon with glow.
  {
    name: 'Moonlit Peaks',
    description: 'Dark mountain range under a glowing moon with soft atmospheric light.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 220, s: 50, l: 20 },
          harmony: 'analogous',
          colors: [
            { h: 210, s: 40, l: 15 },
            { h: 220, s: 50, l: 20 },
            { h: 240, s: 45, l: 25 },
          ],
        },
        layers: [
          {
            id: 'preset-moonpeak-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-moonpeak-2',
            patternType: 'celestial',
            patternConfig: { style: 'moon', size: 0.12, x: 0.3, y: 0.2, hasGlow: true,
              seed: 77 },
            opacity: 0.9,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-moonpeak-3',
            patternType: 'landscape',
            patternConfig: { style: 'mountains', layers: 4, jaggedness: 0.7, heightMin: 0.15,
              heightMax: 0.55, horizon: 0.65, seed: 33 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 15. Alien Planet → noise background + celestial planet with rings + starfield.
  {
    name: 'Alien Planet',
    description: 'An otherworldly ringed planet floating in a starfield over organic noise.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 270, s: 70, l: 35 },
          harmony: 'triadic',
          colors: [
            { h: 270, s: 70, l: 35 },
            { h: 30, s: 70, l: 35 },
            { h: 150, s: 70, l: 35 },
          ],
        },
        layers: [
          {
            id: 'preset-alien-1',
            patternType: 'noise',
            patternConfig: { scale: 5, octaves: 3, z: 2 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 0.8, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-alien-2',
            patternType: 'celestial',
            patternConfig: { style: 'starfield', starCount: 150, seed: 55 },
            opacity: 0.7,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-alien-3',
            patternType: 'celestial',
            patternConfig: { style: 'planet', size: 0.35, x: 0.5, y: 0.4, hasRings: true,
              hasGlow: true, seed: 42 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 16. Crimson Moonrise → warm split-complementary, gradient + moon + mountains + noise.
  {
    name: 'Crimson Moonrise',
    description: 'Warm crimson peaks under a glowing moon with subtle luminosity noise texture.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 9, s: 82, l: 47 },
          harmony: 'split-complementary',
          colors: [
            { h: 9, s: 82, l: 47 },
            { h: 159, s: 82, l: 47 },
            { h: 219, s: 82, l: 47 },
          ],
        },
        layers: [
          {
            id: 'preset-crimson-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-crimson-2',
            patternType: 'celestial',
            patternConfig: { style: 'moon', size: 0.12, x: 0.3, y: 0.2, hasGlow: true,
              seed: 77 },
            opacity: 0.9,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-crimson-3',
            patternType: 'landscape',
            patternConfig: { style: 'mountains', layers: 4, jaggedness: 0.7, heightMin: 0.15,
              heightMax: 0.55, horizon: 0.65, seed: 33 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-crimson-4',
            patternType: 'noise',
            patternConfig: { scale: 20, octaves: 4, z: 0 },
            opacity: 0.1,
            blendMode: 'luminosity',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 17. Desert Night → gradient + landscape dunes + celestial starfield.
  {
    name: 'Desert Night',
    description: 'Rolling sand dunes under a star-filled night sky.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 35, s: 50, l: 30 },
          harmony: 'split-complementary',
          colors: [
            { h: 35, s: 50, l: 30 },
            { h: 185, s: 40, l: 15 },
            { h: 245, s: 40, l: 15 },
          ],
        },
        layers: [
          {
            id: 'preset-desertnight-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-desertnight-2',
            patternType: 'celestial',
            patternConfig: { style: 'starfield', starCount: 250, seed: 99 },
            opacity: 0.8,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-desertnight-3',
            patternType: 'landscape',
            patternConfig: { style: 'dunes', layers: 3, jaggedness: 0.2, heightMin: 0.1,
              heightMax: 0.35, horizon: 0.7, seed: 64 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 18. Faceted Jewel → radial gradient + texture triangles + noise depth.
  {
    name: 'Faceted Jewel',
    description: 'Gemstone-like faceted triangles over a radial gradient with subtle noise depth.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 170, s: 70, l: 40 },
          harmony: 'triadic',
          colors: [
            { h: 170, s: 70, l: 40 },
            { h: 290, s: 70, l: 40 },
            { h: 50, s: 70, l: 40 },
          ],
        },
        layers: [
          {
            id: 'preset-jewel-1',
            patternType: 'gradient',
            patternConfig: { type: 'radial', angle: 0, x: 0.45, y: 0.45 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-jewel-2',
            patternType: 'texture',
            patternConfig: { style: 'triangles', scale: 60, rotation: 0, strokeWidth: 0.5,
              seed: 42 },
            opacity: 0.55,
            blendMode: 'overlay',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-jewel-3',
            patternType: 'noise',
            patternConfig: { scale: 6, octaves: 3, z: 4 },
            opacity: 0.15,
            blendMode: 'soft-light',
            filters: { blur: 1, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 19. Rolling Meadow → gradient + landscape hills + particles dots (fireflies).
  {
    name: 'Rolling Meadow',
    description: 'Gentle green hills with scattered firefly dots over a soft twilight gradient.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 110, s: 55, l: 45 },
          harmony: 'analogous',
          colors: [
            { h: 80, s: 50, l: 50 },
            { h: 110, s: 55, l: 45 },
            { h: 145, s: 50, l: 40 },
          ],
        },
        layers: [
          {
            id: 'preset-meadow-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 175, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-meadow-2',
            patternType: 'landscape',
            patternConfig: { style: 'hills', layers: 5, jaggedness: 0.3, heightMin: 0.15,
              heightMax: 0.45, horizon: 0.55, seed: 18 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-meadow-3',
            patternType: 'particles',
            patternConfig: { count: 40, minSize: 1, maxSize: 4, connectionDistance: 100,
              style: 'dots', seed: 73 },
            opacity: 0.5,
            blendMode: 'screen',
            filters: { blur: 1, brightness: 1.2, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 20. Mesa Twilight → gradient + starfield + landscape mesa.
  {
    name: 'Mesa Twilight',
    description: 'Flat-topped desert mesas silhouetted against a starlit twilight sky.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 15, s: 60, l: 35 },
          harmony: 'complementary',
          colors: [
            { h: 15, s: 60, l: 35 },
            { h: 195, s: 50, l: 25 },
          ],
        },
        layers: [
          {
            id: 'preset-mesa-1',
            patternType: 'gradient',
            patternConfig: { type: 'linear', angle: 180, x: 0.5, y: 0.4 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-mesa-2',
            patternType: 'celestial',
            patternConfig: { style: 'starfield', starCount: 180, seed: 37 },
            opacity: 0.6,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-mesa-3',
            patternType: 'landscape',
            patternConfig: { style: 'mesa', layers: 3, jaggedness: 0.4, heightMin: 0.15,
              heightMax: 0.45, horizon: 0.6, seed: 52 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },

  // 21. Crosshatch Sketch → dark gradient + texture crosshatch + geometric circles.
  {
    name: 'Crosshatch Sketch',
    description: 'Hand-drawn etching aesthetic with crosshatch lines and scattered circles.',
    createConfig() {
      return {
        version: 1,
        resolution: { width: 1920, height: 1080 },
        palette: {
          base: { h: 40, s: 15, l: 25 },
          harmony: 'split-complementary',
          colors: [
            { h: 40, s: 15, l: 25 },
            { h: 190, s: 20, l: 50 },
            { h: 250, s: 20, l: 50 },
          ],
        },
        layers: [
          {
            id: 'preset-sketch-1',
            patternType: 'gradient',
            patternConfig: { type: 'radial', angle: 0, x: 0.5, y: 0.5 },
            opacity: 1,
            blendMode: 'source-over',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-sketch-2',
            patternType: 'texture',
            patternConfig: { style: 'crosshatch', scale: 30, rotation: 0, strokeWidth: 0.5,
              seed: 11 },
            opacity: 0.35,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1, contrast: 1, hueRotate: 0 },
          },
          {
            id: 'preset-sketch-3',
            patternType: 'geometric',
            patternConfig: { shape: 'circles', density: 8, sizeVariance: 0.6,
              rotation: 0, filled: false, seed: 44 },
            opacity: 0.3,
            blendMode: 'screen',
            filters: { blur: 0, brightness: 1.1, contrast: 1, hueRotate: 0 },
          },
        ],
      };
    },
  },
];

/**
 * Look up a preset by name (case-insensitive).
 * @param {string} name → Preset name.
 * @returns {Preset|undefined}
 */
export function getPresetByName(name) {
  const lower = name.toLowerCase();
  return presets.find(p => p.name.toLowerCase() === lower);
}

/**
 * Return a list of all preset names.
 * @returns {string[]}
 */
export function listPresetNames() {
  return presets.map(p => p.name);
}
