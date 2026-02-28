/**
 * Pattern Registry
 *
 * Maps pattern names to their modules. Validates that each module conforms
 * to the pattern interface (name, draw, defaultConfig).
 *
 * Specification → docs/specs/patterns.md
 */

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
