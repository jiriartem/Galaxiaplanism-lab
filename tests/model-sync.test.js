import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {posix} from 'node:path';
import {models} from '../demo/models.js';
import {runModel} from '../lib/runtime.js';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const catalog=JSON.parse(read('catalog/models.json'));
const pages={
  "research/inverse-observation.html": "research/inverse-observation.js",
  "fermat/index.html": "fermat/main.js",
  "research/directional-balance.html": "research/directional-balance.js",
  "research/number-representations.html": "research/number-representations.js",
  "research/observed-data.html": "research/observed-data.js",
  "research/solar-outward.html": "research/solar-outward.js",
  "pi/vector-trace.html": "pi/vector-trace.js",
  "euclid/index.html": "euclid/inverse.js",
  "experiments/moving-sphere.html": "main.js",
  "experiments/medium-memory.html": "experiments/medium-memory.js",
  "experiments/moving-observer.html": "experiments/moving-observer.js",
  "experiments/observer-halo.html": "experiments/observer-halo.js",
  "experiments/compare.html": "experiments/compare.js",
  "demo/index.html": "demo/wizard.js",
  "cryptography/index.html": "cryptography/main.js",
  "analysis/index.html": "analysis/search.js"
};

test('Todos los modelos registrados tienen versión y dos campos finitos',()=>{
  assert.deepEqual(catalog.map(m=>m.id).sort(),Object.keys(models).sort());
  const registry=read('demo/models.js');
  for(const m of catalog){
    assert.match(m.version,/^\d+\.\d+\.\d+$/);
    assert.ok(registry.includes('../'+m.module),m.id);
    assert.equal(m.name,models[m.id].name,m.id+' nombre');
    assert.equal(m.reference,models[m.id].ref,m.id+' referencia');
    runModel(models[m.id],64,64,models[m.id].params);
  }
});

test('El cargador cubre las páginas y sus dependencias transitivas',()=>{
  const loader=read('lib/model-loader.js');
  const files=new Set(catalog.map(m=>m.module));
  const seen=new Set();
  function visit(file){
    if(seen.has(file))return;
    seen.add(file);
    const source=read(file);
    for(const [,path] of source.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)){
      assert.ok(!path.includes('?'),file+' usa una versión manual en '+path);
      const child=posix.join(posix.dirname(file),path);
      assert.ok(files.has(child)||loader.includes("'"+child+"'"),'Falta en el cargador: '+child);
      visit(child);
    }
  }
  for(const [page,entry] of Object.entries(pages)){
    const html=read(page);
    assert.ok(html.includes('src="../lib/model-loader.js" data-entry="'+entry+'"'),page);
    assert.ok(!html.includes('type="module"'),page);
    visit(entry);
  }
});
