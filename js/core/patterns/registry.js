/**
 * Pattern Registry
 *
 * Maps pattern names to their modules. Validates that each module conforms
 * to the pattern interface (name, draw, defaultConfig).
 *
 * Specification → docs/specs/patterns.md
 */

import * as gradient from './gradient.js';
import * as geometric from './geometric.js';
import * as waves from './waves.js';
import * as noise from './noise.js';
import * as particles from './particles.js';
import * as text from './text.js';
import * as landscape from './landscape.js';
import * as celestial from './celestial.js';
import * as texture from './texture.js';

const patterns = new Map();

export function register(patternModule) {
  if (!patternModule.name || !patternModule.draw || !patternModule.defaultConfig) {
    throw new Error('Pattern module must export name, draw, and defaultConfig.');
  }
  patterns.set(patternModule.name, patternModule);
}

export function get(name) {
  const pattern = patterns.get(name);
  if (!pattern) throw new Error(`Unknown pattern: ${name}`);
  return pattern;
}

export function list() {
  return Array.from(patterns.keys());
}

// Register built-in patterns.
register(gradient);
register(geometric);
register(waves);
register(noise);
register(particles);
register(text);
register(landscape);
register(celestial);
register(texture);
