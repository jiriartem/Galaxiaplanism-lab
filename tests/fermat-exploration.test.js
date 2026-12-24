import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizedRoot,inverseSteps,parityClasses,modPow,sieve,exactResidual} from '../lib/fermat-exploration.js';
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
