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

// False-colour ramps inspired by astronomical image processing: dark indigo,
// diffuse teal, rose and amber, with light cores. They do not assign any
// particular physical emission line or temperature to a model channel.
const nebulaBalanced = [
  [0,0,0], [15,14,39], [62,68,135], [54,122,157],
  [98,196,198], [220,113,166], [255,237,192]
];
const nebulaWarm = [
  [0,0,0], [26,12,39], [103,39,100], [197,69,112],
  [238,143,89], [251,203,146], [255,247,219]
];
const nebulaCool = [
  [0,0,0], [5,18,42], [22,76,121], [41,145,172],
  [99,199,192], [178,229,222], [240,252,248]
];

function nebulaPixel(data, offset, a, b, gain, peak) {
  const x = Math.max(0, a), y = Math.max(0, b), strength = Math.max(x, y);
  // Soft compression retains gradations at higher intensity; channel ratio
  // controls the warm/cool balance, including when both channels are equal.
  const level = strength === 0 || gain === 0 ? 0 : -Math.expm1(-(strength / peak) * gain);
  const position = level * (nebulaBalanced.length - 1);
  const index = Math.min(nebulaBalanced.length - 2, Math.floor(position));
  const fraction = position - index;
  const difference = strength === 0 ? 0 : (x / strength - y / strength);
  const mix = Math.abs(difference);
  const tint = difference >= 0 ? nebulaWarm : nebulaCool;
  for (let c = 0; c < 3; c++) {
    const neutral = nebulaBalanced[index][c] * (1-fraction) + nebulaBalanced[index+1][c] * fraction;
    const hue = tint[index][c] * (1-fraction) + tint[index+1][c] * fraction;
    data[offset+c] = neutral * (1-mix) + hue * mix;
  }
}

// Original two-field false colour remains the comparator default. A nebula
// palette can be selected explicitly without modifying the model fields.
export function paintChannels(image, a, b, gain = 1, grayscale = false, peak = 1, palette = 'classic') {
  const count = fieldSize(image.width, image.height);
  validateField(a, count);
  validateField(b, count);
  checkGain(gain);
  if (!Number.isFinite(peak) || peak <= 0) throw Error('Escala inválida');
  for (let i = 0; i < count; i++) {
    const x = clamp(a[i] * gain / peak), y = clamp(b[i] * gain / peak), offset = i * 4;
    if (!grayscale && palette === 'nebula') {
      nebulaPixel(image.data, offset, a[i], b[i], gain, peak);
      image.data[offset + 3] = 255;
      continue;
    }
    image.data[offset] = 255 * x;
    image.data[offset + 1] = grayscale ? 255 * x : 180 * y;
    image.data[offset + 2] = grayscale ? 255 * x : 255 * y;
    image.data[offset + 3] = 255;
  }
}

// Enhance the existing fine structure of the two rendered fields. The common
// local contrast multiplier preserves their ratio and never adds emitters in
// blank pixels. This is presentation processing, not a change to the model.
export function stellarDetail(a, b, w, h, amount = 0) {
  const size = fieldSize(w, h);
  validateField(a, size);
  validateField(b, size);
  if (!Number.isFinite(amount) || amount < 0 || amount > 1) throw Error('Granularidad inválida');
  if (amount === 0) return [a, b];
  const outA = new Float32Array(size), outB = new Float32Array(size);
  const intensity = i => Math.max(0, a[i]) + Math.max(0, b[i]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y*w+x, center = intensity(i);
      if (center === 0) continue;
      let sum = 0, count = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x+dx, yy = y+dy;
          if ((!dx&&!dy) || xx<0 || xx>=w || yy<0 || yy>=h) continue;
          sum += intensity(yy*w+xx);
          count++;
        }
      }
      const mean = count ? sum/count : center;
      const contrast = (center-mean)/(center+mean);
      const factor = Math.max(.15, 1 + 1.65*amount*contrast);
      outA[i] = Math.max(0,a[i])*factor;
      outB[i] = Math.max(0,b[i])*factor;
    }
  }
  return [outA,outB];
}
