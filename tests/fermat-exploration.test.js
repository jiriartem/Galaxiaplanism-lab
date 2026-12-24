import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizedRoot,inverseSteps,parityClasses,modPow,sieve,exactResidual,geometryLattice,lineProjection} from '../lib/fermat-exploration.js';
test('normalized roots and inverse integer checks',()=>{
  assert.equal(inverseSteps(3,4,1).lo,7n);
  assert.equal(inverseSteps(3,4,2).exact,true);
  assert.equal(inverseSteps(3,4,2).steps[1].back,5n);
  assert.equal(inverseSteps(3,4,3).exact,false);
  assert.equal(inverseSteps(3,4,3).lo,4n);
  assert.equal(inverseSteps(3,4,3).hi,5n);
  for(const x of [1,3,200])for(const y of [2,4,200])for(let n=1;n<=20;n++){
    const q=inverseSteps(x,y,n);
    assert.ok(q.lo**BigInt(n)<=q.sum&&q.hi**BigInt(n)>q.sum);
    assert.ok(Math.abs(normalizedRoot(x,y,n).z/(x**n+y**n)**(1/n)-1)<1e-12);
  }
  assert.ok(Number.isFinite(normalizedRoot(1e250,1e250,100).z));
});
test('parity class restrictions retain both exponent parities',()=>{
  assert.equal(parityClasses(3).filter(p=>p.mod2).length,4);
  assert.equal(parityClasses(2).filter(p=>p.mod2&&p.mod4&&p.primitive).length,2);
  assert.equal(parityClasses(3).filter(p=>p.mod2&&p.mod4&&p.primitive).length,3);
});
test('modular sieve matches exact residues, with persistent Pythagorean points',()=>{
  for(let n=2;n<=8;n++){
    const s=sieve(n,32);
    assert.equal(s[0].length,4590);
    for(let k=1;k<=16;k++){
      assert.deepEqual(s[k],s[0].filter(p=>exactResidual(p.x,p.y,p.z,n)%BigInt(2**k)===0n));
      assert.ok(s[k].length<=s[k-1].length);
    }
    assert.equal(s[16].filter(p=>exactResidual(p.x,p.y,p.z,n)===0n).length,n===2?5:0);
  }
  assert.equal(sieve(3,32)[12].length,0);
  assert.equal(sieve(7,32)[6].length,0);
  assert.equal(sieve(4,32)[16].length,1);
  assert.equal(modPow(32,20,65536),0);
});

test('geometry lattice marks exact integer intersections, never modular candidates',()=>{
  const line=geometryLattice(1,8), circle=geometryLattice(2,8), cube=geometryLattice(3,8);
  assert.equal(line.points.length,140);
  assert.equal(line.exact.length,28);
  assert.deepEqual(circle.exact.map(({x,y,z})=>[x,y,z]),[[3,4,5],[4,3,5]]);
  assert.equal(cube.exact.length,0);
  assert.equal(geometryLattice(2.5,8).exact.length,0);
  const large=geometryLattice(2,401);
  assert.ok(large.step>1&&large.axis.length<=10);
  assert.ok(large.exact.every(p=>exactResidual(p.x,p.y,p.z,2)===0n));
});
test('number line uses one affine coordinate scale, with a faithful zoom',()=>{
  assert.equal(lineProjection(0,0,8),24);
  assert.equal(lineProjection(3,0,8),126);
  assert.equal(lineProjection(4,0,8),160);
  assert.equal(lineProjection(5,0,8),194);
  const z=normalizedRoot(3,4,3).z;
  assert.ok(lineProjection(z,0,8)>160&&lineProjection(z,0,8)<194);
  assert.ok(lineProjection(z,4,5)>24&&lineProjection(z,4,5)<296);
});
