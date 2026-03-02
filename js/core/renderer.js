/**
 * Renderer Module.
 *
 * Composites a stack of pattern layers onto a Canvas 2D context. Handles layer
 * ordering, opacity, blend modes, and CSS filters. Provides off-screen rendering
 * for PNG export and dual dark/light variant generation.
 *
 * @see docs/specs/renderer.md for the full specification (behaviors B1-B4).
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
 * B5: Compute internal render dimensions for crop mode.
 *
 * When the render ratio differs from the output aspect ratio, patterns render
 * at the internal dimensions (which "cover" the output) and the caller crops
 * to the target resolution.
 *
 * @param {number} targetW → Output width in pixels.
 * @param {number} targetH → Output height in pixels.
 * @param {string} ratio → Aspect ratio string (e.g. '16:9') or 'auto'.
 * @returns {{ internalW: number, internalH: number, srcX: number, srcY: number }}
 */
export function computeCropDimensions(targetW, targetH, ratio, offsetX = 0.5, offsetY = 0.5) {
  if (!ratio || ratio === 'auto') {
    return { internalW: targetW, internalH: targetH, srcX: 0, srcY: 0 };
  }

  const [rw, rh] = ratio.split(':').map(Number);
  if (!rw || !rh) {
    return { internalW: targetW, internalH: targetH, srcX: 0, srcY: 0 };
  }

  const ratioAR = rw / rh;
  const targetAR = targetW / targetH;
  let internalW, internalH;

  if (ratioAR > targetAR) {
    // Render ratio is wider than target → match height, extend width.
    internalH = targetH;
    internalW = Math.round(targetH * ratioAR);
  } else if (ratioAR < targetAR) {
    // Render ratio is taller than target → match width, extend height.
    internalW = targetW;
    internalH = Math.round(targetW / ratioAR);
  } else {
    // Same aspect ratio — no crop needed.
    return { internalW: targetW, internalH: targetH, srcX: 0, srcY: 0 };
  }

  // Crop offset: how much excess to skip on each axis.
  const excessW = internalW - targetW;
  const excessH = internalH - targetH;
  const srcX = Math.round(excessW * offsetX);
  const srcY = Math.round(excessH * offsetY);

  return { internalW, internalH, srcX, srcY };
}

/**
 * B6: Render with crop.
 *
 * Renders the layer stack at internal dimensions determined by the crop ratio,
 * then copies the cropped region to the target context.
 *
 * @param {CanvasRenderingContext2D} ctx → Target rendering context.
 * @param {number} targetW → Output canvas width.
 * @param {number} targetH → Output canvas height.
 * @param {Array} colors → HSL palette.
 * @param {Array} layers → Layer stack.
 * @param {object} crop → Crop config { ratio, offsetX, offsetY }.
 * @param {object} [reg=registry] → Pattern registry.
 */
export function renderWithCrop(ctx, targetW, targetH, colors, layers, crop, reg = registry) {
  if (!crop || crop.ratio === 'auto') {
    renderStack(ctx, targetW, targetH, colors, layers, reg);
    return;
  }

  const { internalW, internalH, srcX, srcY } = computeCropDimensions(
    targetW, targetH, crop.ratio, crop.offsetX, crop.offsetY,
  );

  // If no effective crop, render directly.
  if (internalW === targetW && internalH === targetH) {
    renderStack(ctx, targetW, targetH, colors, layers, reg);
    return;
  }

  // Render to an offscreen canvas at internal dimensions.
  const { canvas: offscreen, ctx: offCtx } = createCanvas(internalW, internalH);
  renderStack(offCtx, internalW, internalH, colors, layers, reg);

  // Copy the cropped region to the target.
  ctx.drawImage(offscreen, srcX, srcY, targetW, targetH, 0, 0, targetW, targetH);
}

/**
 * B3: Render to a PNG Blob.
 *
 * Creates an off-screen canvas, renders the layer stack onto it, and converts
 * the result to a PNG Blob.
 *
 * @param {number} width → Canvas width in pixels.
 * @param {number} height → Canvas height in pixels.
 * @param {Array<{h:number, s:number, l:number}>} colors → HSL color palette.
 * @param {Array<object>} layers → Layer objects.
 * @param {object} [crop=null] → Optional crop config { ratio, offsetX, offsetY }.
 * @returns {Promise<Blob>} → PNG blob.
 */
export async function renderToBlob(width, height, colors, layers, crop = null) {
  const { canvas, ctx } = createCanvas(width, height);
  renderWithCrop(ctx, width, height, colors, layers, crop);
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
