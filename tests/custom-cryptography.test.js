import test from 'node:test';
import assert from 'node:assert/strict';
import {encrypt,decrypt,makeRecipe} from '../lib/custom-cryptography.js';
import {createSyntheticImage} from '../lib/synthetic-image.js';

const recipe={odd:10,even:20,nonPrime:30,seed:2026};

test('GALAXIA: regla, ruido y reconstrucción exacta',()=>{
  const text=new TextEncoder().encode('GALAXIA');
  const packet=encrypt(text,recipe);
  assert.equal(String.fromCharCode(...packet.values),'Q\x60lbzXe');
  assert.equal(packet.cipher.length,52);
  assert.deepEqual(decrypt(packet).plain,text);
  // Solo se necesitan el cifrado y los desplazamientos y longitudes de ruido.
  assert.deepEqual(decrypt({cipher:packet.cipher,rows:packet.rows.map(({i,delta,noiseCount})=>({i,delta,noiseCount}))}).plain,text);
});
test('Todos los bytes y UTF-8 sobreviven a recetas y bloques diferentes',()=>{
  const all=Uint8Array.from({length:256},(_,i)=>i);
  for(const seed of [0,42,17263,4294967295]){
    const k=makeRecipe(seed);
    assert.deepEqual(decrypt(encrypt(all,k,7)).plain,all);
    const text=new TextEncoder().encode('Galaxia ñ 🌌');
    assert.deepEqual(decrypt(encrypt(text,k)).plain,text);
  }
  assert.deepEqual(decrypt(encrypt(new Uint8Array(),recipe)).plain,new Uint8Array());
});
test('El generador compartido es reproducible y permite cifrar RGB',()=>{
  const image=createSyntheticImage(17263,{modelId:'M025'});
  assert.equal(image.id,'M025');
  assert.equal(image.stages.length,6);
  assert.equal(image.rgba.length,64*64*4);
  assert.deepEqual(image.rgba,createSyntheticImage(17263,{modelId:'M025'}).rgba);
  // La selección automática depende del catálogo disponible, no de un ID fijo.
  const automatic=createSyntheticImage(17263);
  const repeated=createSyntheticImage(17263);
  assert.equal(automatic.id,repeated.id);
  assert.deepEqual(automatic.rgba,repeated.rgba);
  assert.deepEqual(automatic.rgba,createSyntheticImage(17263,{modelId:automatic.id}).rgba);
  for(const source of [image,automatic]){
    const rgb=Uint8Array.from({length:source.size*source.size*3},(_,i)=>source.rgba[Math.floor(i/3)*4+i%3]);
    assert.deepEqual(decrypt(encrypt(rgb,recipe,7)).plain,rgb);
  }
});

test('Operación Planeta: ajuste dirigido de la regla original y regreso exacto',()=>{
  const encoder=new TextEncoder(),text=encoder.encode('GALAXIA'),target=encoder.encode('Planeta');
  for(const k of [recipe,makeRecipe(42)]){
    const packet=encrypt(text,k,text.length,target);
    assert.deepEqual(packet.values,target);
    assert.equal(packet.cipher.length,52);
    assert.ok(packet.rows.every(r=>r.beforeFit+r.correction===r.value));
    assert.deepEqual(packet.rows.map(r=>r.delta),[9,43,21,45,13,43,32]);
    assert.deepEqual(decrypt({cipher:packet.cipher,rows:packet.rows.map(({i,delta,noiseCount})=>({i,delta,noiseCount}))}).plain,text);
  }
  assert.throws(()=>encrypt(text,recipe,text.length,encoder.encode('Sol')),RangeError);
});
