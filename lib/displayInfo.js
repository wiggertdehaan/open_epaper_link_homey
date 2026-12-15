'use strict';

/**
 * Turns an AP tag type definition into the read-only strings shown on a
 * device's settings page: model, display size, colours and rotation.
 *
 * Every field always has a value. When the tag type is not known (the AP has
 * not been reached yet, or has no definition for this hardware) the fields
 * fall back to the dash the other info labels use, and the size falls back
 * from "2.9" - 296 x 128 px" to whatever part of it can be worked out.
 */

const UNKNOWN = '-';

/** "M2 1.54\"" -> 1.54. Inch sizes are only ever given in the model name. */
function inchesFromName(name) {
  const match = /(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:"|''|”|in\b|inch)/i.exec(String(name || ''))
    || /\b(\d{1,2}[.,]\d{1,2})\b/.exec(String(name || ''));
  if (!match) return null;
  const value = Number(match[1].replace(',', '.'));
  return Number.isFinite(value) && value > 0 && value < 100 ? value : null;
}

function positive(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** The size as the user holds it: upright pixels, not the buffer's. */
function formatSize(tagType) {
  if (!tagType) return UNKNOWN;

  const inches = inchesFromName(tagType.name);
  const width = positive(tagType.width);
  const height = positive(tagType.height);
  const pixels = width && height ? `${width} × ${height} px` : null;
  const inchText = inches ? `${inches}"` : null;

  if (inchText && pixels) return `${inchText} (${pixels})`;
  return inchText || pixels || UNKNOWN;
}

function formatColours(tagType) {
  const table = tagType && tagType.colortable;
  const names = table && typeof table === 'object' ? Object.keys(table) : [];
  if (names.length > 0) return names.join(', ');

  const bpp = positive(tagType && tagType.bpp);
  if (bpp === 1) return 'black, white';
  return UNKNOWN;
}

function formatRotation(tagType) {
  if (!tagType) return UNKNOWN;
  const steps = Number(tagType.rotatebuffer || 0);
  return Number.isFinite(steps) ? `${(((steps % 4) + 4) % 4) * 90}°` : UNKNOWN;
}

/**
 * @param {object|null} tagType AP tag type definition, or null when unknown
 * @param {string} [fallbackModel] model name stored at pairing time
 * @returns {{displayModel:string,displaySize:string,displayColours:string,displayRotation:string}}
 */
function describeDisplay(tagType, fallbackModel) {
  const model = (tagType && tagType.name) || fallbackModel || UNKNOWN;
  return {
    displayModel: model,
    displaySize: formatSize(tagType || (fallbackModel ? { name: fallbackModel } : null)),
    displayColours: formatColours(tagType),
    displayRotation: formatRotation(tagType),
  };
}

module.exports = { describeDisplay, inchesFromName };
