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
