import test from 'node:test';
import assert from 'node:assert/strict';
import {C,AU,SOLAR_LINE,solarResidual,annualDipole,rangeAudit,lambdaScale} from '../lib/solar-audit.js';
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
test('Redshift solar conserva la medida publicada y audita una corrección hipotética',()=>{
 const r=solarResidual();close(r.residual,5.9);close(r.sigma,5.9/14);close(r.z,639/C);
 close(solarResidual(5.9).residual,0);assert.equal(SOLAR_LINE.observed,639);
});
test('Dipolo orbital cambia de signo y se anula transversalmente',()=>{
 const a=annualDipole(0),b=annualDipole(180),c=annualDipole(90);
 close(a.mK,-b.mK);close(c.mK,0);assert.ok(a.mK>.27&&a.mK<.28);
});
test('Corrección del retardo y ángulo restaura el punto en XYZt',()=>{
 const r=rangeAudit(10,0,0);r.delta.forEach(x=>close(x,0));close(r.lookbackDeltaUs,0);
 close(r.flightSeconds,10*AU/C);
});
test('El error de retardo de ida y vuelta se traduce en la mitad en rango',()=>{
 const r=rangeAudit(10,20,0);close(r.radialKm,C*20e-6/2000);close(r.spatial,r.radialKm,1e-6);close(r.lookbackDeltaUs,-10);
});
test('Un error angular cambia el mapa espacial y no el tiempo en este modelo',()=>{
 const a=rangeAudit(1,0,1),b=rangeAudit(10,0,1);close(a.lookbackDeltaUs,0);close(a.radialKm,0);close(a.delta[2],0);
 close(b.spatial/a.spatial,10,1e-6);
});
test('El cociente entre Λ y gravedad solar crece como r al cubo',()=>{
 const a=lambdaScale(1),b=lambdaScale(10);close(b.ratio/a.ratio,1e3,1e-6);assert.ok(a.ratio<1e-21);
});
