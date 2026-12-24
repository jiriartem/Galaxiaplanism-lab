import test from 'node:test';
import assert from 'node:assert/strict';
import {powerGrouping,powerDiagram} from '../lib/fermat-powers.js';

test('powers above 3 are exact groups of cubes',()=>{
  const expected=[[2],[3],[1,3],[2,3],[3,3],[1,3,3],[2,3,3],[3,3,3]];
  expected.forEach((levels,i)=>assert.deepEqual(powerGrouping(5,i+2).layers,levels));
  for(const base of [1,3,4,5,283])for(let n=2;n<=20;n++){
    const q=powerGrouping(base,n);
    assert.equal(q.layers.reduce((a,b)=>a+b,0),n);
    assert.equal(q.units*q.unitValue,q.total);
    assert.equal(q.total,BigInt(base)**BigInt(n));
    assert.ok(q.sample<=5);
    assert.ok(powerDiagram(q).length<120000);
  }
  assert.equal(powerGrouping(5,4).units,5n);
  assert.equal(powerGrouping(5,5).units,25n);
  assert.equal(powerGrouping(5,6).units,125n);
});
test('representations distinguish square, cube, row, grid and cube of cubes',()=>{
  const drawings=Array.from({length:5},(_,i)=>powerDiagram(powerGrouping(5,i+2)));
  assert.equal(new Set(drawings).size,drawings.length);
});
test('invalid inputs do not produce invalid groups',()=>{
  for(const [b,n] of [[0,3],[2.5,4],[5,1],[5,3.2]])assert.throws(()=>powerGrouping(b,n),RangeError);
});
