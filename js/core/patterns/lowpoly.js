/**
 * Low-Poly Pattern
 *
 * Generates a faceted low-poly mesh of triangles covering the entire canvas.
 * A jittered grid is triangulated via Delaunay, then each face is shaded by a
 * virtual directional light to create a 3D crystalline appearance.
 *
 * Specification → docs/specs/patterns.md
 */

import {
  mulberry32,
  generateJitteredGrid,
  triangulate,
  renderTriangles,
} from './lowpoly-utils.js';

export const name = 'lowpoly';

export function defaultConfig() {
  return {
    cellSize: 60,
    jitter: 0.8,
    lightAngle: 135,
    lightIntensity: 0.7,
    contrast: 0.6,
    seed: 42,
  };
}

export function draw(ctx, width, height, colors, config) {
  if (!colors.length) return;
  const cfg = { ...defaultConfig(), ...config };
  const rand = mulberry32(cfg.seed);

  // Generate jittered grid points.
  const points = generateJitteredGrid(width, height, cfg.cellSize, cfg.jitter, rand);

  // Triangulate.
  const triangles = triangulate(points);

  // Render shaded triangles with positional color gradient.
  renderTriangles(
    ctx, points, triangles, colors,
    cfg.lightAngle, cfg.lightIntensity, cfg.contrast
  );
}
