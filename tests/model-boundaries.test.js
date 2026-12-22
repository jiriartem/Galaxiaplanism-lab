import test from 'node:test';
import assert from 'node:assert/strict';
import {models} from '../demo/models.js';
import {runModel} from '../lib/runtime.js';

for (const [id, model] of Object.entries(models)) {
  test(id + ' repeated runs at resolution and parameter boundaries', () => {
    const extremes = ['min', 'max'].map((_, i) => Object.fromEntries(
      model.controls.map(([key, , min, max]) => [key, i ? max : min])));
    const cases = [model.params, ...extremes,
      ...model.controls.flatMap(([key, , min, max]) => [{[key]: min}, {[key]: max}])];
    for (const [w,h] of [[64,40],[1,1]]) {
      for (const params of cases) {
        const p = {...model.params, ...params};
        const before = {...p};
        const a = runModel(model,w,h,p);
        const b = runModel(model,w,h,p);
        assert.deepEqual(a,b);
        assert.deepEqual(p,before);
      }
    }
  });
}
