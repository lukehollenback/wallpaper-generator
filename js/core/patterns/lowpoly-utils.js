/**
 * Low-Poly Triangulation Utilities
 *
 * Generates a jittered grid of points, triangulates via Delaunay, and shades
 * each triangle face based on a virtual directional light source for a 3D
 * faceted appearance.
 *
 * Shared between the standalone lowpoly pattern and the landscape fill option.
 *
 * Specification → docs/specs/patterns.md
 */

import { hslToCSS } from '../color-engine.js';

// --- Seeded PRNG (Mulberry32) ---

export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// --- Jittered grid point generation ---

/**
 * Generate a jittered grid of points covering the given bounds.
 * Points extend slightly beyond bounds to avoid edge artifacts.
 *
 * @param {number} width → Canvas width.
 * @param {number} height → Canvas height.
 * @param {number} cellSize → Approximate cell size in pixels.
 * @param {number} jitter → Jitter amount (0 = grid, 1 = full cell displacement).
 * @param {function} rand → Seeded PRNG function.
 * @returns {Array<{x: number, y: number}>}
 */
export function generateJitteredGrid(width, height, cellSize, jitter, rand) {
  const points = [];
  const margin = cellSize * 1.5;
  const cols = Math.ceil((width + margin * 2) / cellSize);
  const rows = Math.ceil((height + margin * 2) / cellSize);

  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= cols; col++) {
      const baseX = -margin + col * cellSize;
      const baseY = -margin + row * cellSize;
      const jx = baseX + (rand() - 0.5) * cellSize * jitter;
      const jy = baseY + (rand() - 0.5) * cellSize * jitter;
      points.push({ x: jx, y: jy });
    }
  }

  return points;
}

// --- Delaunay triangulation (Bowyer-Watson) ---

/**
 * Perform Delaunay triangulation on a set of 2D points using Bowyer-Watson.
 *
 * @param {Array<{x: number, y: number}>} points
 * @returns {Array<[number, number, number]>} → Array of index triples.
 */
export function triangulate(points) {
  if (points.length < 3) return [];

  // Find bounding box.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }

  const dx = maxX - minX;
  const dy = maxY - minY;
  const dmax = Math.max(dx, dy);
  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;

  // Create a super-triangle that contains all points (CCW winding order).
  const st0 = { x: midX - 20 * dmax, y: midY - dmax };
  const st1 = { x: midX + 20 * dmax, y: midY - dmax };
  const st2 = { x: midX, y: midY + 20 * dmax };

  // Working set: all points + super-triangle vertices.
  const allPoints = [...points, st0, st1, st2];
  const n = points.length;

  // Start with the super-triangle.
  let triangles = [{ a: n, b: n + 1, c: n + 2 }];

  // Insert each point one at a time.
  for (let i = 0; i < n; i++) {
    const p = allPoints[i];
    const badTriangles = [];
    const edges = [];

    // Find all triangles whose circumcircle contains the point.
    for (let j = triangles.length - 1; j >= 0; j--) {
      const tri = triangles[j];
      if (inCircumcircle(p, allPoints[tri.a], allPoints[tri.b], allPoints[tri.c])) {
        badTriangles.push(j);
        edges.push([tri.a, tri.b], [tri.b, tri.c], [tri.c, tri.a]);
      }
    }

    // Remove bad triangles (iterate in reverse to preserve indices).
    for (let j = badTriangles.length - 1; j >= 0; j--) {
      triangles.splice(badTriangles[j], 1);
    }

    // Find boundary edges (edges that appear exactly once).
    const boundary = [];
    for (let j = 0; j < edges.length; j++) {
      let shared = false;
      for (let k = 0; k < edges.length; k++) {
        if (j === k) continue;
        if (
          (edges[j][0] === edges[k][1] && edges[j][1] === edges[k][0]) ||
          (edges[j][0] === edges[k][0] && edges[j][1] === edges[k][1])
        ) {
          shared = true;
          break;
        }
      }
      if (!shared) boundary.push(edges[j]);
    }

    // Create new triangles from boundary edges to the inserted point.
    for (const edge of boundary) {
      triangles.push({ a: edge[0], b: edge[1], c: i });
    }
  }

  // Remove triangles that share vertices with the super-triangle.
  triangles = triangles.filter(
    (tri) => tri.a < n && tri.b < n && tri.c < n
  );

  return triangles.map((tri) => [tri.a, tri.b, tri.c]);
}

/**
 * Test whether point p lies inside the circumcircle of triangle (a, b, c).
 */
function inCircumcircle(p, a, b, c) {
  const ax = a.x - p.x;
  const ay = a.y - p.y;
  const bx = b.x - p.x;
  const by = b.y - p.y;
  const cx = c.x - p.x;
  const cy = c.y - p.y;

  const det =
    (ax * ax + ay * ay) * (bx * cy - cx * by) -
    (bx * bx + by * by) * (ax * cy - cx * ay) +
    (cx * cx + cy * cy) * (ax * by - bx * ay);

  return det > 0;
}

// --- Face shading ---

/**
 * Compute a shading factor for a triangle face based on its surface normal
 * relative to a virtual directional light.
 *
 * @param {{x: number, y: number}} a → First vertex.
 * @param {{x: number, y: number}} b → Second vertex.
 * @param {{x: number, y: number}} c → Third vertex.
 * @param {number} lightAngle → Light direction in degrees (0 = from right, 90 = from top).
 * @param {number} lightIntensity → How strongly the light affects shading (0-1).
 * @returns {number} → Shading factor from -1 (dark) to 1 (bright).
 */
export function computeFaceShading(a, b, c, lightAngle, lightIntensity) {
  // Compute the face normal from the cross product of two edges.
  // We treat the canvas as a height field where z varies with position.
  const e1x = b.x - a.x;
  const e1y = b.y - a.y;
  const e2x = c.x - a.x;
  const e2y = c.y - a.y;

  // The 2D "normal" is the perpendicular to the triangle's plane tilt.
  // We use the cross product's z component as a proxy for face orientation.
  const cross = e1x * e2y - e1y * e2x;
  const area = Math.abs(cross);
  if (area < 0.001) return 0;

  // Approximate a pseudo-3D normal from the centroid position gradient.
  const centroidX = (a.x + b.x + c.x) / 3;
  const centroidY = (a.y + b.y + c.y) / 3;

  // Light direction vector.
  const lightRad = (lightAngle * Math.PI) / 180;
  const lx = Math.cos(lightRad);
  const ly = -Math.sin(lightRad);

  // Use the cross product sign and edge slopes to simulate a faceted surface.
  // Normalised edge direction gives a tilt factor.
  const len1 = Math.sqrt(e1x * e1x + e1y * e1y) || 1;
  const len2 = Math.sqrt(e2x * e2x + e2y * e2y) || 1;
  const nx = (e1y / len1 + e2y / len2) / 2;
  const ny = -(e1x / len1 + e2x / len2) / 2;
  const nLen = Math.sqrt(nx * nx + ny * ny) || 1;

  // Dot product of face normal with light direction.
  const dot = (nx / nLen) * lx + (ny / nLen) * ly;

  return dot * lightIntensity;
}

// --- Color interpolation ---

/**
 * Linearly interpolate between two HSL colors.
 */
function lerpColor(c0, c1, t) {
  return {
    h: c0.h + (c1.h - c0.h) * t,
    s: c0.s + (c1.s - c0.s) * t,
    l: c0.l + (c1.l - c0.l) * t,
  };
}

// --- Rendering ---

/**
 * Render a set of shaded triangles onto a canvas context.
 *
 * Colors are assigned by interpolating the palette along the gradient direction
 * (based on each triangle's centroid position), producing smooth color flow.
 * Per-face shading from a virtual light then creates the 3D faceted appearance.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<{x: number, y: number}>} points
 * @param {Array<[number, number, number]>} triangles → Index triples.
 * @param {Array<{h: number, s: number, l: number}>} colors → Palette colors.
 * @param {number} lightAngle → Light angle in degrees.
 * @param {number} lightIntensity → Shading intensity (0-1).
 * @param {number} contrast → How much lightness varies per face (0-1).
 */
export function renderTriangles(
  ctx, points, triangles, colors, lightAngle, lightIntensity, contrast
) {
  if (!colors.length) return;

  // Compute gradient direction (perpendicular to light for natural color flow).
  const gradRad = ((lightAngle + 90) * Math.PI) / 180;
  const gdx = Math.cos(gradRad);
  const gdy = -Math.sin(gradRad);

  // Project all points to find the range along the gradient axis.
  let minProj = Infinity;
  let maxProj = -Infinity;
  for (const p of points) {
    const proj = p.x * gdx + p.y * gdy;
    if (proj < minProj) minProj = proj;
    if (proj > maxProj) maxProj = proj;
  }
  const projRange = maxProj - minProj || 1;

  for (const [ai, bi, ci] of triangles) {
    const a = points[ai];
    const b = points[bi];
    const c = points[ci];

    // Centroid position.
    const centX = (a.x + b.x + c.x) / 3;
    const centY = (a.y + b.y + c.y) / 3;

    // Project centroid onto gradient axis → interpolation factor [0, 1].
    const proj = centX * gdx + centY * gdy;
    const t = Math.max(0, Math.min(1, (proj - minProj) / projRange));

    // Interpolate base color from the palette gradient.
    let baseColor;
    if (colors.length === 1) {
      baseColor = colors[0];
    } else {
      const idx = t * (colors.length - 1);
      const lo = Math.floor(idx);
      const hi = Math.min(lo + 1, colors.length - 1);
      baseColor = lerpColor(colors[lo], colors[hi], idx - lo);
    }

    // Compute per-face shading for 3D faceted look.
    const shade = computeFaceShading(a, b, c, lightAngle, lightIntensity);

    // Apply shading to lightness: positive shade → lighter, negative → darker.
    const lightnessShift = shade * contrast * 30;
    const faceLightness = Math.max(0, Math.min(100, baseColor.l + lightnessShift));

    // Slight saturation variation for richness.
    const satShift = shade * contrast * -10;
    const faceSaturation = Math.max(0, Math.min(100, baseColor.s + satShift));

    const faceColor = { h: baseColor.h, s: faceSaturation, l: faceLightness };

    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.fillStyle = hslToCSS(faceColor);
    ctx.fill();

    // Draw a thin stroke to hide sub-pixel seams.
    ctx.strokeStyle = hslToCSS(faceColor);
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
}
