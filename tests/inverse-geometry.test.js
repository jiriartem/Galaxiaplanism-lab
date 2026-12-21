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

import {observedMeshPoint,reconstructMeshPoint,meshMetrics,appearance} from '../lib/inverse-geometry.js';

test('La malla puede aparentar convergencia o divergencia sin cambiar de métrica', () => {
  const convergent = {pi:12,sin:-18,cos:15};
  assert.equal(appearance(meshMetrics(p=>observedMeshPoint(p,convergent)).ratio),'Convergente');
  assert.equal(appearance(meshMetrics(p=>observedMeshPoint(p,DEFAULT_ERRORS)).ratio),'Divergente');
  assert.equal(appearance(meshMetrics(p=>observedMeshPoint(p,NO_ERRORS)).ratio),'Paralela');
});
test('La reconstrucción de la malla invierte las perturbaciones, no los datos de referencia', () => {
  for (const errors of [DEFAULT_ERRORS,{pi:15,sin:-30,cos:30},{pi:-15,sin:30,cos:-30}]) {
    const obs=p=>observedMeshPoint(p,errors);
    const raw=meshMetrics(obs);
    const unchanged=meshMetrics(p=>reconstructMeshPoint(obs(p),NO_ERRORS));
    assert.ok(Math.abs(raw.maxError-unchanged.maxError)<1e-12);
    const restored=meshMetrics(p=>reconstructMeshPoint(obs(p),errors));
    assert.ok(restored.maxError<1e-12);
    assert.ok(Math.abs(restored.ratio-1)<1e-12);
  }
});
test('La malla se mantiene finita en las correcciones parciales y extremos de los controles', () => {
  for(const pi of [-15,15]) for(const sin of [-30,30]) for(const cos of [-30,30]) {
    const errors={pi,sin,cos};
    for (const a of [0,50,100]) for (const b of [0,50,100]) for (const c of [0,50,100]) {
      const guess=estimatedErrors(errors,{pi:a,sin:b,cos:c});
      const m=meshMetrics(p=>reconstructMeshPoint(observedMeshPoint(p,errors),guess),8);
      assert.ok(Object.values(m).every(Number.isFinite));
    }
  }
});
