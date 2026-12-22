import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const page=new URL('../bias/hossenfelderometro.html',import.meta.url);
const html=readFileSync(page,'utf8');
test('El boletín del Hossenfelderómetro concuerda con las líneas revisadas',()=>{
  const counts=Object.fromEntries(['red','amber','green'].map(status=>[status,0]));
  const topics=new Set();
  for(const [,topic,status] of html.matchAll(/data-topic="([^"]+)" data-status="(red|amber|green)"/g)){
    assert.ok(!topics.has(topic),topic);topics.add(topic);counts[status]++;
  }
  assert.ok(topics.size>0);
  for(const [,status,count] of html.matchAll(/data-band="(red|amber|green)"\s*>\s*<div class="hm-count">(\d+)<\/div>/g)){
    assert.equal(Number(count),counts[status],status);
  }
  assert.equal((html.match(/data-band="/g)||[]).length,3);
  assert.match(html,/No son notas de Sabine/);
});
test('Navegación interna y referencias de las secciones revisadas',()=>{
  const steps=[...html.matchAll(/<section id="([^"]+)" data-step="/g)].map(m=>m[1]);
  assert.equal(new Set(steps).size,steps.length);
  for(const [,idx] of html.matchAll(/data-next-step="(\d+)"/g))assert.ok(Number(idx)<steps.length);
  for(const [,href] of html.matchAll(/href="([^"]+)"/g)){
    if(/^https?:/.test(href))continue;
    assert.ok(existsSync(fileURLToPath(new URL(href,page))),href);
  }
  assert.match(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/href="bias\/hossenfelderometro.html"/);
  assert.match(readFileSync(new URL('../bias/index.html',import.meta.url),'utf8'),/href="hossenfelderometro.html"/);
});
