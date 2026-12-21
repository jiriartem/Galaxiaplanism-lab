import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULTS,traceError,distanceTime,HUBBLE_GPC,HUBBLE_GYR} from '../lib/vector-error.js';
const close=(a,b,tol=1e-10)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const exact={digits:9,resolution:12};
test('Se conserva el redshift observado al factorizarlo',()=>{
  const r=traceError(DEFAULTS);
  close((1+r.modelZ)*(1+r.extraZ),1+DEFAULTS.redshift);
});
test('Las trayectorias de control de vuelta completa recuperan el vector al corregir π',()=>{
  const r=traceError({...DEFAULTS,...exact});
  r.numericDelta.forEach(v=>close(v,0));
  assert.ok(Math.hypot(...r.modelDelta.slice(0,3))>.01);
});
test('Corregir también los supuestos recupera la referencia',()=>{
  const r=traceError({...DEFAULTS,...exact,model:'standard',extra:0});
  r.totalDelta.forEach(v=>close(v,0));
});
test('El historial de expansión lineal converge hacia la solución analítica',()=>{
  const z=2,[d,t]=distanceTime(z,'coasting');
  close(d,HUBBLE_GPC*Math.log1p(z),1e-6);
  close(t,-HUBBLE_GYR*(1-1/(1+z)),1e-6);
});
test('El modelo estático tiene tiempo de vuelo y no depende de la cuadratura',()=>{
  const z=1.5,[d,t]=distanceTime(z,'static',1);
  close(d,HUBBLE_GPC*Math.log1p(z));close(t,-HUBBLE_GYR*Math.log1p(z));
  const a=traceError({...DEFAULTS,model:'static',resolution:0}),b=traceError({...DEFAULTS,model:'static',resolution:12});
  assert.deepEqual(a.computed,b.computed);
  assert.equal(a.intervals,0);
});
test('Las contribuciones firmadas reconstruyen el error y cuentan los usos por eje',()=>{
  const r=traceError(DEFAULTS);
  for(let i=0;i<4;i++){
    close(r.steps.reduce((s,v)=>s+v.delta[i],0),r.numericDelta[i]);
    close(r.numericDelta[i]+r.modelDelta[i],r.totalDelta[i]);
  }
  assert.equal(r.counts.pi,2+4*(DEFAULTS.xTurns+DEFAULTS.yTurns+DEFAULTS.zTurns));
  assert.equal(r.counts.sin,r.counts.pi);assert.equal(r.counts.cos,r.counts.pi);
  assert.ok(Math.hypot(...r.numericDelta.slice(0,3))>.01);
  r.steps.slice(1).forEach(s=>close(s.delta[3],0));
});
