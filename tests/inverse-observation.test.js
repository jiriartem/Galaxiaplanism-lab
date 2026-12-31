import test from 'node:test';
import assert from 'node:assert/strict';
import {N,scene,observe,normalize,rmse,describe,rankHypotheses,distanceHypothesis,syntheticObservation,memoryHypotheses,gameTrophies,trophies,repeatedCaptureIndices,biasEvidence,historicalComparison,historyTrophy,pairDefaults,pairScene,comparePairScenes,fitPairScenes,evaluatePairEpochs} from '../lib/inverse-observation.js';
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

test('original trophies are linked to decisions, residuals and real parameter counts',()=>{
  const base={band:'visible',angle:0,time:0,distance:1,blur:0,noise:0};
  const train=[{settings:base,field:Float64Array.of(1,0,0,0)}];
  const hold=[{settings:{...base,angle:180},field:Float64Array.of(0,0,1,0)}];
  const strategies=memoryHypotheses(train,hold);
  const fixed=strategies.find(x=>x.family==='foto'),pulpo=strategies.find(x=>x.family==='pulpo');
  assert.equal(fixed.error,0);assert.ok(fixed.reserveError>.025);
  assert.equal(pulpo.parameters,4);assert.equal(pulpo.error,0);
  const ranking=[{family:'emisores',error:0,residuals:[0]},{family:'disco',error:.1,residuals:[.1]}];
  const reserve=[{family:'emisores',error:0,residuals:[0]},{family:'disco',error:.1,residuals:[.1]}];
  const awards=guess=>gameTrophies({guess,truth:'emisores',train,hold,ranking,reserve,strategies}).map(x=>x.id);
  assert.deepEqual(awards('emisores'),['bartolo','punteria']);
  assert.deepEqual(awards('disco'),['metedura']);
  assert.deepEqual(awards('foto'),['punteria','houston','metedura']);
  assert.deepEqual(awards('pulpo'),['punteria','pulpo','houston','metedura']);
  assert.deepEqual(awards(''),['duda']);
  assert.equal(trophies.length,9);
  assert.equal(new Set(trophies.map(x=>x.id)).size,9);
});
test('memory models never fit reserved data and only predict supported settings',()=>{
  const base={band:'visible',angle:0,time:0,distance:1,blur:0,noise:0};
  const train=[
    {settings:base,field:Float64Array.of(1,0,0,0)},
    {settings:{...base,angle:360,seed:2},field:Float64Array.of(.8,.2,0,0)},
    {settings:{...base,angle:180},field:Float64Array.of(0,0,1,0)}
  ];
  const hold=[{settings:{...base,band:'radio'},field:Float64Array.of(0,1,0,0)}];
  const before=memoryHypotheses(train),after=memoryHypotheses(train,hold);
  assert.deepEqual(before.map(x=>x.residuals),after.map(x=>x.residuals));
  assert.equal(after[1].parameters,8);
  assert.equal(after[0].reserveError,null);assert.equal(after[1].reserveError,null);
  assert.deepEqual(after[0].reserveResiduals,[null]);
  // This is a different band, not an isolated change of observer.
  const got=gameTrophies({guess:'foto',truth:'emisores',train,hold,ranking:[],reserve:[],strategies:after});
  assert.ok(!got.some(x=>x.id==='houston'));
});

test('redundancy and bias trophies require an explicit supported action and retain the reservation',()=>{
  const base={band:'visible',angle:0,time:0,distance:1,blur:0,noise:.012};
  const train=[{settings:base,field:Float64Array.of(1,0,0,0)}];
  const duplicate={settings:{...base,angle:360,seed:2},field:Float64Array.of(.9,.1,0,0)};
  const hold=[{settings:{...base,band:'radio'},field:Float64Array.of(0,0,1,0),reserved:true}];
  const records=[...train,duplicate,...hold,{settings:{...base,blur:2},field:train[0].field}];
  assert.deepEqual(repeatedCaptureIndices(records),[1]);
  assert.deepEqual(repeatedCaptureIndices([train[0],{...duplicate,archived:true},...hold]),[]);
  assert.equal(biasEvidence('seleccion',train,[]),null);
  assert.match(biasEvidence('seleccion',train,hold),/radio/);
  assert.equal(biasEvidence('ponderacion',train,hold),null);
  assert.match(biasEvidence('ponderacion',train,hold,[{...duplicate,archived:true}]),/1 captura/);
  const baseArgs={guess:'',truth:'emisores',train,hold,ranking:[],reserve:[],strategies:[]};
  assert.deepEqual(gameTrophies(baseArgs).map(a=>a.id),['duda']);
  assert.deepEqual(gameTrophies({...baseArgs,archived:[{...duplicate,archived:true}],bias:'seleccion'}).map(a=>a.id),['empacho','sesgos','duda']);
  assert.deepEqual(gameTrophies({...baseArgs,archived:[{...duplicate,settings:{...duplicate.settings,time:1}}],bias:'ponderacion'}).map(a=>a.id),['duda']);
});
test('historical comparison acknowledges dates, coverage and attribution; notes are not automatic conclusions',()=>{
  const source={id:'a',object:'Sol',epoch:'14/02/1990',band:'visible',credit:'NASA/JPL',diskPixels:null};
  const target={id:'b',object:'Sol',epoch:'Publicación 17/01/2017',band:'239 GHz',credit:'ALMA',diskPixels:55};
  const c=historicalComparison(source,target);
  assert.equal(c.eligible,true);assert.equal(c.sameBand,false);assert.equal(c.morphometry,false);assert.equal(c.publicationDate,true);
  const notes={permanence:'Mismo objeto documentado',change:'Banda y observador diferentes',provenance:'Créditos institucionales; faltan roles individuales'};
  assert.equal(historyTrophy(source,target,notes)?.id,'arqueologo');
  assert.match(historyTrophy(source,target,notes).reason,/publicación/);
  assert.equal(historyTrophy(source,{...target,id:'a'},notes),null);
  assert.equal(historyTrophy(source,{...target,object:'Juno'},notes),null);
  assert.equal(historyTrophy(source,{...target,epoch:source.epoch},notes),null);
  assert.equal(historyTrophy(source,{...target,credit:'Procedencia no indicada'},notes),null);
  assert.equal(historyTrophy(source,{...target,band:'No indicada'},notes),null);
  assert.equal(historyTrophy(source,target,{...notes,provenance:''}),null);
});

test('two projected emitters and a single disk share four spots but distinct envelopes',()=>{
  const params={...pairDefaults,separation:1,angle:90,blur:2,balance:.8};
  const b=pairScene('double',params),a=pairScene('single',params);
  assert.equal(b.length,N*N);
  assert.ok(b.every(v=>Number.isFinite(v)&&v>=0));
  assert.ok(a.every(v=>Number.isFinite(v)&&v>=0));
  assert.ok(rmse(normalize(a),normalize(b))>0);
  assert.deepEqual(pairScene('double',params),b);
  assert.notDeepEqual(pairScene('double',{...params,mix:0}),pairScene('double',{...params,mix:1}));
  assert.deepEqual(pairScene('single',{...params,mix:0}),pairScene('single',{...params,mix:1}));
  const comparison=comparePairScenes(b,params);
  assert.equal(comparison[1].error,0);
  assert.ok(comparison[0].error>0);
});
test('both envelopes search the same finite grid and reuse fitted fields for other epochs',()=>{
  const params={...pairDefaults,separation:1,angle:90,blur:2};
  const target=pairScene('double',params);
  const fit=fitPairScenes(target,{...params,separation:0,angle:0},{separations:[0,1],angles:[0,90]});
  assert.equal(fit.attempts,4);
  assert.equal(fit.models[1].error,0);
  assert.equal(fit.models[1].settings.separation,1);
  assert.equal(fit.models[1].settings.angle,90);
  assert.ok(fit.models[0].error>0);
  const reference=pairScene('single',params),before=fit.models.map(m=>({...m.settings}));
  const other=evaluatePairEpochs(fit.models,reference);
  assert.equal(other.length,2);
  assert.ok(other.every(m=>Number.isFinite(m.error)));
  assert.deepEqual(fit.models.map(m=>m.settings),before);
});
