/**
 * Config Serialization Module.
 *
 * Serializes and deserializes WallpaperConfig objects to/from URL-safe base64
 * strings for sharing via URL hash fragments.
 *
 * @see docs/specs/config.md
 */

/**
 * Serialize a WallpaperConfig to a URL-safe base64 string.
 * Algorithm: JSON.stringify → UTF-8-safe btoa → URL-safe character substitution.
 *
 * @param {object} config → A WallpaperConfig object.
 * @returns {string} → URL-safe base64-encoded string.
 */
export function serialize(config) {
  const json = JSON.stringify(config);
  // Handle Unicode: encode to URI component first, then convert percent-encoding to bytes.
  const base64 = btoa(unescape(encodeURIComponent(json)));
  // Make URL-safe: replace + with -, / with _, remove = padding.
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Deserialize a URL-safe base64 string back to a WallpaperConfig.
 *
 * @param {string} str → URL-safe base64-encoded string.
 * @returns {object} → The deserialized WallpaperConfig object.
 * @throws {Error} → If the input is invalid or corrupted.
 */
export function deserialize(str) {
  if (!str) {
    throw new Error('Failed to deserialize config: input is empty.');
  }
  try {
    // Restore standard base64: reverse URL-safe replacements, add padding.
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    const pad = (4 - (base64.length % 4)) % 4;
    base64 += '='.repeat(pad);
    const json = decodeURIComponent(escape(atob(base64)));
    return JSON.parse(json);
  } catch (e) {
    throw new Error(`Failed to deserialize config: ${e.message}`);
  }
}

/**
 * Generate a shareable URL from a WallpaperConfig.
 *
 * @param {object} config → A WallpaperConfig object.
 * @param {string} baseURL → The base URL (e.g., "https://example.com").
 * @returns {string} → Full URL with config in hash fragment.
 */
export function toShareURL(config, baseURL) {
  return `${baseURL}#config=${serialize(config)}`;
}

/**
 * Parse a WallpaperConfig from a shareable URL.
 *
 * @param {string} url → A URL potentially containing a `#config=` hash fragment.
 * @returns {object|null} → The deserialized WallpaperConfig, or null if not present.
 */
export function fromShareURL(url) {
  const hashIndex = url.indexOf('#');
  if (hashIndex === -1) return null;
  const hash = url.slice(hashIndex + 1);
  if (!hash.startsWith('config=')) return null;
  const encoded = hash.slice('config='.length);
  if (!encoded) return null;
  return deserialize(encoded);
}
