// Experimento didáctico: errores de cálculo controlados en el plano euclídeo.
// Las funciones matemáticas no cambian: se perturban su argumento y sus resultados.
export const DEFAULT_ERRORS = Object.freeze({ pi: -10, sin: 24, cos: -18 });
export const NO_ERRORS = Object.freeze({ pi: 0, sin: 0, cos: 0 });
export function parameters(errors = NO_ERRORS) {
  return {
    angle: Math.PI * (1 + errors.pi / 100),
    sin: 1 + errors.sin / 100,
    cos: 1 + errors.cos / 100
  };
}
export function observedPoint(t, errors = NO_ERRORS) {
  const p = parameters(errors);
  return [-p.cos * Math.cos(t * p.angle), p.sin * Math.sin(t * p.angle)];
}
// Suponemos el centro, radio nominal, orden y rama de cada arco conocidos.
// Invertir primero las ganancias y después la fase, sin sustituir el radio observado.
export function reconstructPoint(point, guessedErrors = NO_ERRORS) {
  const p = parameters(guessedErrors);
  const x = point[0] / p.cos, y = point[1] / p.sin;
  const radius = Math.hypot(x, y);
  let angle = Math.atan2(y, -x);
  if (angle < -1e-12) angle += 2 * Math.PI; // permite π aproximado por exceso
  const correctedAngle = angle * Math.PI / p.angle;
  return [-radius * Math.cos(correctedAngle), radius * Math.sin(correctedAngle)];
}
export function estimatedErrors(errors, correction) {
  return Object.fromEntries(['pi', 'sin', 'cos'].map(key => [key, errors[key] * correction[key] / 100]));
}
export function sampleArc(pointAt, segments = 256) {
  return Array.from({ length: segments + 1 }, (_, i) => pointAt(i / segments));
}
export function arcMetrics(pointAt, segments = 256) {
  const points = sampleArc(pointAt, segments);
  let length = 0, maxError = 0;
  points.forEach(([x, y], i) => {
    const [ix, iy] = observedPoint(i / segments);
    maxError = Math.max(maxError, Math.hypot(x - ix, y - iy));
    if (i) length += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
  });
  return { length, maxError };
}

// Malla euclídea sintética. La diferencia entre una evaluación ideal y otra
// perturbada de cos(θ)+sin²(θ) se convierte en una escala transversal positiva.
// No se cambia la métrica del espacio: solo se transforma su representación.
export function meshScale(y, errors = NO_ERRORS) {
  const p = parameters(errors), ideal = Math.PI * y / 2, angle = p.angle * y / 2;
  const delta = p.cos * Math.cos(angle) - Math.cos(ideal)
    + p.sin * Math.sin(angle) ** 2 - Math.sin(ideal) ** 2;
  return Math.exp(delta);
}
export function observedMeshPoint([x, y], errors = NO_ERRORS) {
  return [x * meshScale(y, errors), y * parameters(errors).sin];
}
export function reconstructMeshPoint([x, y], guessedErrors = NO_ERRORS) {
  const originalY = y / parameters(guessedErrors).sin;
  return [x / meshScale(originalY, guessedErrors), originalY];
}
export function meshMetrics(pointAt, segments = 32) {
  let maxError = 0, maxX = 0, maxY = 0;
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j <= segments; j++) {
      const x = 2 * i / segments - 1, y = 2 * j / segments - 1;
      const [rx, ry] = pointAt([x,y]);
      maxError = Math.max(maxError, Math.hypot(rx-x,ry-y));
      maxX = Math.max(maxX, Math.abs(rx)); maxY = Math.max(maxY, Math.abs(ry));
    }
  }
  const width = y => Math.abs(pointAt([1,y])[0]-pointAt([-1,y])[0]);
  const ratio = (width(1)+width(-1))/(2*width(0));
  return { maxError, maxX, maxY, ratio };
}
export function appearance(ratio, tolerance = .02) {
  return ratio > 1+tolerance ? 'Divergente' : ratio < 1-tolerance ? 'Convergente' : 'Paralela';
}
