import test from 'node:test';
import assert from 'node:assert/strict';
import {powerGrouping,powerDiagram,powerComparison} from '../lib/fermat-powers.js';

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

test('fringe comparison preserves the original Pythagorean reference and exact difference',()=>{
  const expected=[0n,34n,288n,1858n];
  expected.forEach((gap,i)=>{
    const q=powerComparison(3,4,i+2);
    assert.equal(q.z,5);
    assert.equal(q.gap,gap);
    assert.equal(q.a+q.b+q.gap,q.capacity);
    assert.ok(Math.abs((1-q.filledEdge*q.filledEdge)-q.parts[2])<1e-12);
    assert.ok(Math.abs(q.blueEdge*q.blueEdge-q.parts[0])<1e-12);
    const scaled=powerComparison(30,40,i+2);
    assert.equal(scaled.gap,q.gap*10n**BigInt(i+2));
    assert.deepEqual(scaled.parts,q.parts);
  });
  assert.equal(powerComparison(3,3,2).gap,7n);
  assert.ok(powerComparison(3,4,20).gap>0n);
});
test('large fringe counts remain exact and drawing ratios are finite',()=>{
  for (const [x,y] of [[1,1],[1,200],[200,200],[36,48]])for(let n=2;n<=20;n++){
    const q=powerComparison(x,y,n);
    assert.ok(q.gap>=0n);
    assert.equal(q.a+q.b+q.gap,q.capacity);
    assert.ok(q.parts.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
    assert.ok(q.blueEdge<=q.filledEdge&&q.filledEdge<=1);
  }
});
