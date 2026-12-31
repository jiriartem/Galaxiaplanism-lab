import test from 'node:test';
import assert from 'node:assert/strict';
import {N,scene,observe,normalize,rmse,describe,rankHypotheses,distanceHypothesis,syntheticObservation} from '../lib/inverse-observation.js';
test('identity and deterministic controlled perturbations',()=>{
  const a=scene('combinado');assert.equal(rmse(a,observe(a)),0);
  const opts={distance:3,blur:2,noise:.03,rotation:20,seed:42};
  assert.deepEqual(observe(a,opts),observe(a,opts));
  assert.ok(describe(observe(a,{distance:3})).sum<describe(a).sum);
});
test('independent band and angle observations recover hidden synthetic family',()=>{
  const settings=[{band:'visible',angle:20},{band:'radio',angle:90,time:2},{band:'infrarrojo',angle:180}];
  const records=settings.map(s=>({settings:s,field:syntheticObservation('emisores',s)}));
  const result=rankHypotheses(records);assert.equal(result[0].family,'emisores');assert.equal(result[0].error,0);
  assert.ok(result[1].error>0);assert.equal(normalize(new Float64Array(N*N)).every(x=>x===0),true);
});
test('angular geometry scales diameter linearly and flux luminosity quadratically',()=>{
  const a=distanceHypothesis(180),b=distanceHypothesis(360);
  assert.ok(Math.abs(a.diameterSolar-355)<3);assert.equal(b.diameterSolar/a.diameterSolar,2);
  assert.equal(a.parallaxMas/b.parallaxMas,2);assert.equal(b.luminosityRatio/a.luminosityRatio,4);
});
