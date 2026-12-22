import { fieldSize, validateField } from './runtime.js';

function clamp(value) {
  return Math.min(1, Math.max(0, value));
}

function checkGain(gain) {
  if (!Number.isFinite(gain) || gain < 0) throw Error('Ganancia inválida');
}

// Write directly into the ImageData buffer instead of allocating an RGBA array
// for every pixel. Inputs are never changed.
export function render(canvas, data, palette = 'gray', gain = 1) {
  validateField(data, fieldSize(canvas.width, canvas.height));
  checkGain(gain);
  const ctx = canvas.getContext('2d');
  const im = ctx.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < data.length; i++) {
    const v = clamp(data[i] * gain), offset = i * 4;
    im.data[offset] = palette === 'false' ? v * v * 255 : v * 255;
    im.data[offset + 1] = palette === 'false' ? v * .35 * 255 : v * 255;
    im.data[offset + 2] = palette === 'false' ? Math.sqrt(v) * 255 : v * 255;
    im.data[offset + 3] = 255;
  }
  ctx.putImageData(im, 0, 0);
}

// Original two-field false colour, shared by wizard and comparator.
export function paintChannels(image, a, b, gain = 1, grayscale = false, peak = 1) {
  const count = fieldSize(image.width, image.height);
  validateField(a, count);
  validateField(b, count);
  checkGain(gain);
  if (!Number.isFinite(peak) || peak <= 0) throw Error('Escala inválida');
  for (let i = 0; i < count; i++) {
    const x = clamp(a[i] * gain / peak), y = clamp(b[i] * gain / peak), offset = i * 4;
    image.data[offset] = 255 * x;
    image.data[offset + 1] = grayscale ? 255 * x : 180 * y;
    image.data[offset + 2] = grayscale ? 255 * x : 255 * y;
    image.data[offset + 3] = 255;
  }
}
