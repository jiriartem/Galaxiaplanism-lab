import { validateField } from './runtime.js';

// Root mean square error. Compare equally sized vectors in the same units.
export function compare(a, b) {
  validateField(a);
  validateField(b, a.length);
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += (a[i] - b[i]) ** 2;
  const result = Math.sqrt(sum / a.length);
  if (!Number.isFinite(result)) throw Error('Distancia no finita');
  return result;
}
