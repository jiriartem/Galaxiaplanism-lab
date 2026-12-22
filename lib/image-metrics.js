import { fieldSize, validateField } from './runtime.js';
import { compare } from './comparison.js';

// Descriptive image features, not a physical goodness-of-fit statistic.
export function features(a, w, h) {
  validateField(a, fieldSize(w, h));
  let sum = 0, mx = 0, my = 0, edge = 0;
  for (let i = 0; i < a.length; i++) {
    const v = a[i];
    sum += v;
    mx += v * (i % w);
    my += v * Math.floor(i / w);
    if (i % w) edge += Math.abs(v - a[i - 1]);
    if (i >= w) edge += Math.abs(v - a[i - w]);
  }
  const cx = mx / (sum || 1), cy = my / (sum || 1);
  let xx = 0, yy = 0, xy = 0;
  for (let i = 0; i < a.length; i++) {
    const x = (i % w - cx) / w, y = (Math.floor(i / w) - cy) / h;
    xx += a[i] * x * x;
    yy += a[i] * y * y;
    xy += a[i] * x * y;
  }
  return [sum / a.length, cx / w, cy / h, xx / (sum || 1),
    yy / (sum || 1), xy / (sum || 1), edge / a.length];
}

export const distance = compare;

// Peak-relative image features deliberately ignore overall brightness.
// Preserve the original vector and its type.
export function normalize(a) {
  validateField(a);
  let max = 0;
  for (const v of a) max = Math.max(max, v);
  return a.map(v => v / (max || 1));
}

// Shared scale for both channels of a displayed model, never between models.
export function displayPeak(a, b) {
  validateField(a);
  validateField(b, a.length);
  let peak = 1;
  for (const field of [a, b]) for (const v of field) peak = Math.max(peak, v);
  return peak;
}
