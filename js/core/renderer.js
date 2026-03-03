/**
 * Renderer Module.
 *
 * Composites a stack of pattern layers onto a Canvas 2D context. Handles layer
 * ordering, opacity, blend modes, and CSS filters. Provides off-screen rendering
 * for PNG export and dual dark/light variant generation.
 *
 * @see docs/specs/renderer.md for the full specification (behaviors B1–B4).
 */

import { getFilterCSS } from './layers.js';
import { darkVariant, lightVariant } from './color-engine.js';
import * as registry from './patterns/registry.js';

/**
 * B1: Render a layer stack onto a canvas context.
 *
 * Iterates layers bottom-to-top, applying each layer's opacity, blend mode,
 * and CSS filter before calling the pattern's draw function.
 *
 * @param {CanvasRenderingContext2D} ctx → Target rendering context.
 * @param {number} width → Canvas width in pixels.
 * @param {number} height → Canvas height in pixels.
 * @param {Array<{h:number, s:number, l:number}>} colors → HSL color palette.
 * @param {Array<object>} layers → Layer objects from the layer system.
 * @param {object} [reg=registry] → Pattern registry (injectable for testing).
 */
export function renderStack(ctx, width, height, colors, layers, reg = registry) {
  for (const layer of layers) {
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    ctx.globalCompositeOperation = layer.blendMode;
    const filterStr = getFilterCSS(layer);
    if (filterStr) {
      ctx.filter = filterStr;
    }
    const pattern = reg.get(layer.patternType);
    pattern.draw(ctx, width, height, colors, layer.patternConfig);
    ctx.restore();
  }
}

/**
 * B2: Create an off-screen canvas.
 *
 * Uses OffscreenCanvas when available (Web Workers, modern browsers),
 * falls back to document.createElement('canvas') for older environments.
 *
 * @param {number} width → Canvas width in pixels.
 * @param {number} height → Canvas height in pixels.
 * @returns {{ canvas: OffscreenCanvas|HTMLCanvasElement, ctx: CanvasRenderingContext2D }}
 */
export function createCanvas(width, height) {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    return { canvas, ctx: canvas.getContext('2d') };
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d') };
}

/**
 * B3: Render to a PNG Blob.
 *
 * Creates an off-screen canvas at the given dimensions, renders the layer
 * stack, and converts to a PNG Blob.
 *
 * @param {number} width → Canvas width in pixels.
 * @param {number} height → Canvas height in pixels.
 * @param {Array<{h:number, s:number, l:number}>} colors → HSL color palette.
 * @param {Array<object>} layers → Layer objects.
 * @returns {Promise<Blob>} → PNG blob.
 */
export async function renderToBlob(width, height, colors, layers) {
  const { canvas, ctx } = createCanvas(width, height);
  renderStack(ctx, width, height, colors, layers);
  if (canvas.convertToBlob) {
    return canvas.convertToBlob({ type: 'image/png' });
  }
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/png');
  });
}

/**
 * B4: Render both dark and light variants.
 *
 * Applies darkVariant and lightVariant transforms to the palette, renders each
 * to a separate PNG blob, and returns both.
 *
 * @param {number} width → Canvas width in pixels.
 * @param {number} height → Canvas height in pixels.
 * @param {Array<{h:number, s:number, l:number}>} colors → Base HSL color palette.
 * @param {Array<object>} layers → Layer objects.
 * @returns {Promise<{ dark: Blob, light: Blob }>}
 */
export async function renderBothVariants(width, height, colors, layers) {
  const darkColors = darkVariant(colors);
  const lightColors = lightVariant(colors);
  const [dark, light] = await Promise.all([
    renderToBlob(width, height, darkColors, layers),
    renderToBlob(width, height, lightColors, layers),
  ]);
  return { dark, light };
}
