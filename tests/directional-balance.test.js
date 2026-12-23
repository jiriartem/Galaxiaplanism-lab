import test from 'node:test';
import assert from 'node:assert/strict';
import {balance,planets,defaults,venusChange,EARTH_FLUX,C} from '../lib/directional-balance.js';
const approx=(a,b,tol=1e-10)=>Math.abs(a-b)<=tol*Math.max(1,Math.abs(a),Math.abs(b));
test('Las cuatro franjas conservan energía y suman los pares firmados',()=>{
 for(const planet of Object.values(planets))for(const reflection of [0,25,100]){
  const m=balance(planet,{...defaults,reflection});
  assert.ok(approx(m.channels.reduce((s,c)=>s+c.power,0),m.solar+m.outside));
  assert.ok(m.channels.every(c=>approx(c.power,c.returned+c.thermal)));
  assert.ok(approx(m.torque,m.channels.reduce((s,c)=>s+c.torque,0)));
  assert.ok(Math.abs(m.torque)<=m.maxTorque);
 }
});
test('Reparto simétrico anula el par; ejemplo inicial tiene signos opuestos',()=>{
 for(const planet of Object.values(planets))assert.equal(balance(planet,{...defaults,solarTop:50,outsideTop:50}).spinEffect,0);
 const a=balance(planets.mercury),b=balance(planets.venus);assert.ok(a.torque>0);assert.ok(b.torque<0);assert.ok(a.spinEffect>0&&b.spinEffect>0);
 assert.ok(approx(b.relativeOutside/a.relativeOutside,planets.mercury.flux/planets.venus.flux));
});
test('Invertir reparto exterior cierra el par sin inventar flujo',()=>{
 for(const planet of Object.values(planets)){let m=balance(planet);assert.ok(m.zeroOutsideTop>=0&&m.zeroOutsideTop<=100);assert.equal(balance(planet,{...defaults,outsideTop:m.zeroOutsideTop}).spinEffect,0);}
 assert.equal(balance(planets.venus,{...defaults,outside:0}).zeroOutsideTop,null);
 assert.ok(balance(planets.mercury,{...defaults,outside:1}).zeroOutsideTop<0);
});
test('Un solo haz con retorno total duplica el impulso de absorción',()=>{
 const p={...defaults,outside:0,solarTop:0,reflection:0};const a=balance(planets.mercury,p),b=balance(planets.mercury,{...p,reflection:100});
 assert.ok(approx(b.torque,2*a.torque));assert.ok(approx(a.torque,planets.mercury.radius/2*a.solar/C));
 assert.ok(approx(balance(planets.mercury,{...p,outside:100}).outside,Math.PI*planets.mercury.radius**2*EARTH_FLUX));
});
test('Variación de Venus: escala inversa con intervalo y cota fotónica insuficiente',()=>{
 const a=venusChange(100),b=venusChange(5114);assert.ok(a.ratio>9800&&a.ratio<9900);assert.ok(b.ratio>190&&b.ratio<200);assert.ok(approx(a.deltaL,b.deltaL));assert.ok(approx(a.torque*100,b.torque*5114));assert.ok(a.minimumDays>980000);
 for(const planet of Object.values(planets))assert.ok(balance(planet).maxAcceleration/balance(planet).orbitalAcceleration<1e-11);
});

test('Umbrales de inversión e intervalo de pares opuestos',async()=>{
 const {signWindow}=await import('../lib/directional-balance.js');
 const w=signWindow();assert.ok(w.matchingWindow);assert.ok(w.thresholds.venus<defaults.outside&&defaults.outside<w.thresholds.mercury);
 for(const [k,p] of Object.entries(planets))assert.equal(balance(p,{...defaults,outside:w.thresholds[k]}).spinEffect,0);
 assert.equal(signWindow({...defaults,solarTop:50,outsideTop:50}).simultaneousZero,true);
 assert.equal(signWindow({...defaults,solarTop:51,outsideTop:75}).matchingWindow,false);
 assert.equal(signWindow({...defaults,outsideTop:75}).opposing,false);
});
test('Cota inversa de irradiancia exterior requerida',async()=>{
 const {minimumOutsideForVenus}=await import('../lib/directional-balance.js');
 assert.ok(minimumOutsideForVenus(100)>2.5e7);assert.ok(minimumOutsideForVenus(5114)>4.9e5);assert.ok(minimumOutsideForVenus(100)>minimumOutsideForVenus(5114));
});

test('Balance direccional es público y sus notas internas permanecen excluidas',async()=>{
 const {readFileSync}=await import('node:fs');
 const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
 const config=read('_config.yml');
 for(const path of ['research/directional-balance.html','research/directional-balance.js','research/directional-balance.css'])assert.ok(!config.includes('  - '+path));
 assert.ok(config.includes('  - research/_drafts'));
 for(const path of ['knowledge/index.json','sitemap.xml','llms.txt','research/solar-outward.html'])assert.ok(read(path).includes('directional-balance.html'),path);
 assert.match(read('research/directional-balance.html'),/id="conclusiones"/);
 assert.match(read('research/_drafts/directional-balance-notas.md'),/Revisión 4/);
});
