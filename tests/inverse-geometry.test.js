import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ERRORS, NO_ERRORS, observedPoint, reconstructPoint,
  estimatedErrors, arcMetrics
} from '../lib/inverse-geometry.js';

test('La longitud analítica por semimitad es πR y la altura tiende a cero', () => {
  for (let n = 0; n <= 8; n++) {
    const N = 2 ** n, r = 1 / N;
    assert.equal(N * Math.PI * r, Math.PI);
    assert.ok(r <= 1);
  }
  assert.ok(Math.abs(arcMetrics(t => observedPoint(t)).length - Math.PI) < 0.0001);
});
test('Sin corrección la figura reconstruida coincide con la observación', () => {
  for (const errors of [DEFAULT_ERRORS, {pi:15,sin:-30,cos:30}]) {
    const metrics = arcMetrics(t => reconstructPoint(observedPoint(t, errors), NO_ERRORS));
    const original = arcMetrics(t => observedPoint(t, errors));
    assert.ok(Math.abs(metrics.length - original.length) < 1e-12);
    assert.ok(Math.abs(metrics.maxError - original.maxError) < 1e-12);
  }
});
test('La corrección exacta recupera forma y longitud incluso con π por exceso', () => {
  for (const errors of [DEFAULT_ERRORS, {pi:15,sin:-30,cos:30}, {pi:-15,sin:30,cos:-30}]) {
    const estimate = estimatedErrors(errors,{pi:100,sin:100,cos:100});
    const metric = arcMetrics(t => reconstructPoint(observedPoint(t,errors),estimate));
    assert.ok(metric.maxError < 1e-12);
    assert.ok(Math.abs(metric.length-Math.PI) < 0.0001);
  }
});
test('Corregir cada error por separado recupera la figura cuando es la única perturbación', () => {
  for (const key of ['pi','sin','cos']) {
    const errors = {...NO_ERRORS,[key]:15};
    const initial = arcMetrics(t => observedPoint(t,errors));
    assert.ok(initial.maxError > .1);
    const correction = {...NO_ERRORS,[key]:100};
    const metric = arcMetrics(t => reconstructPoint(observedPoint(t,errors),estimatedErrors(errors,correction)));
    assert.ok(metric.maxError < 1e-12);
  }
});
