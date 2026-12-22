import test from 'node:test';
import assert from 'node:assert/strict';
import {normalize,decimalPlaces,finiteDecimal,routeExample} from '../research/number-representations.js';
test('Reconocer terminación decimal a partir del denominador reducido',()=>{
  assert.equal(decimalPlaces(2),1);
  assert.equal(decimalPlaces(40),3);
  assert.equal(decimalPlaces(6),null);
  assert.equal(finiteDecimal(3,6),'0,5');
  assert.equal(finiteDecimal(1,3),null);
  assert.equal(finiteDecimal(-1,5),'-0,2');
  assert.throws(()=>normalize(1,0));
});
test('Una entrada periódica puede volver a decimal exacta tras operar',()=>{
  const ex=routeExample(3,3);
  assert.equal(ex.inputDecimal,null);
  assert.deepEqual(ex.periodic,[1n,1n]);
  assert.deepEqual(ex.total,[3n,2n]);
  assert.equal(ex.outputDecimal,'1,5');
  assert.equal(routeExample(3,2).outputDecimal,null);
  assert.equal(routeExample(2,2).outputDecimal,'1,5');
});
test('Los dos caminos preservan la misma suma racional',()=>{
  for(let d=2;d<=20;d++)for(let n=1;n<=20;n++){
    const ex=routeExample(d,n);
    assert.deepEqual(ex.total,normalize(BigInt(d+2*n),BigInt(2*d)));
  }
});
