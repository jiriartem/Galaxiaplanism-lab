// Shared execution contract for two-channel models. Values are intensities,
// not necessarily in [0,1]; scaling belongs to the presentation layer.
export function fieldSize(w, h) {
  if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) ||
      w < 1 || h < 1 || !Number.isSafeInteger(w * h)) {
    throw Error('Resolución inválida');
  }
  return w * h;
}

export function validateField(values, size) {
  if (!values || !Number.isSafeInteger(values.length) || !values.length ||
      (size !== undefined && values.length !== size)) {
    throw Error('Dimensiones de canal incorrectas');
  }
  for (const value of values) {
    if (!Number.isFinite(value)) throw Error('Canal contiene valores no finitos');
  }
  return values;
}

export function runModel(model, w, h, parameters) {
  const size = fieldSize(w, h);
  const channels = model.run(w, h, { ...parameters });
  if (!Array.isArray(channels) || channels.length !== 2) {
    throw Error('Se esperaban dos canales');
  }
  for (const channel of channels) validateField(channel, size);
  return channels;
}

export function seededRandom(seed = 42) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

export function downloadJSON(data, name) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json'
  }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
