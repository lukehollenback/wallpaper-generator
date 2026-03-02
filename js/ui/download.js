/**
 * Download & Sharing Module
 *
 * Handles PNG export (dark, light, or both variants) and generation of shareable
 * URL links with config encoded in the hash fragment.
 */

import { renderToBlob } from '../core/renderer.js';
import { darkVariant, lightVariant } from '../core/color-engine.js';
import { toShareURL } from '../core/config.js';

/**
 * Show a temporary toast notification at the bottom of the screen.
 * @param {string} message - The message to display.
 */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

/**
 * Trigger a browser download of a Blob as a file.
 * @param {Blob} blob - The file content.
 * @param {string} filename - Suggested filename.
 */
async function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Wire all download and share button event listeners.
 * @param {function} getState - Returns the current app state snapshot.
 */
export function initDownload(getState) {
  document.getElementById('download-dark').addEventListener('click', async () => {
    const state = getState();
    const colors = darkVariant(state.palette.colors);
    const blob = await renderToBlob(
      state.resolution.width,
      state.resolution.height,
      colors,
      state.layers,
      state.crop,
    );
    await downloadBlob(
      blob,
      `wallpaper-dark-${state.resolution.width}x${state.resolution.height}.png`,
    );
    showToast('Dark wallpaper downloaded!');
  });

  document.getElementById('download-light').addEventListener('click', async () => {
    const state = getState();
    const colors = lightVariant(state.palette.colors);
    const blob = await renderToBlob(
      state.resolution.width,
      state.resolution.height,
      colors,
      state.layers,
      state.crop,
    );
    await downloadBlob(
      blob,
      `wallpaper-light-${state.resolution.width}x${state.resolution.height}.png`,
    );
    showToast('Light wallpaper downloaded!');
  });

  document.getElementById('download-both').addEventListener('click', async () => {
    const state = getState();
    const darkColors = darkVariant(state.palette.colors);
    const lightColors = lightVariant(state.palette.colors);
    const [darkBlob, lightBlob] = await Promise.all([
      renderToBlob(state.resolution.width, state.resolution.height, darkColors, state.layers, state.crop),
      renderToBlob(state.resolution.width, state.resolution.height, lightColors, state.layers, state.crop),
    ]);
    await downloadBlob(
      darkBlob,
      `wallpaper-dark-${state.resolution.width}x${state.resolution.height}.png`,
    );
    // Brief delay so the browser does not merge the two download prompts.
    setTimeout(async () => {
      await downloadBlob(
        lightBlob,
        `wallpaper-light-${state.resolution.width}x${state.resolution.height}.png`,
      );
    }, 500);
    showToast('Both wallpapers downloaded!');
  });

  document.getElementById('share-link').addEventListener('click', async () => {
    const state = getState();
    const config = {
      version: 1,
      resolution: state.resolution,
      palette: state.palette,
      layers: state.layers,
      crop: state.crop,
    };
    const baseURL = window.location.origin + window.location.pathname;
    const url = toShareURL(config, baseURL);
    try {
      await navigator.clipboard.writeText(url);
      showToast('Share link copied to clipboard!');
    } catch {
      // Fallback for browsers that block clipboard access.
      prompt('Copy this link:', url);
    }
  });
}
