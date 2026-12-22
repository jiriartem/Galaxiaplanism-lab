import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseTSV,solarStrong,solarWeak,parseFiras,mean,sem,solarOffset,solarScore,firasFraction,firasScore} from '../lib/observed-audit.js';
const read=f=>readFileSync(new URL('../research/data/'+f,import.meta.url),'utf8');
const close=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
test('VizieR A.1: original 188 filas; 15 Fe I fuertes reproducen 639 ±14 m/s',()=>{
  const a=parseTSV(read('solar-iron-a1.tsv')),s=solarStrong(a);
  assert.equal(a.length,188);assert.equal(s.length,15);
  close(mean(s.map(r=>r.raw)),619.65,.02);close(mean(s.map(r=>r.corrected)),639.26,.02);close(sem(s.map(r=>r.corrected)),14.46,.02);
});
test('VizieR A.2: 97 líneas, media global ≈638 ±6 m/s; ajuste extra empeora reserva',()=>{
  const w=solarWeak(parseTSV(read('solar-iron-a2.tsv')));
  assert.equal(w.length,97);close(mean(w.map(r=>r.fit)),637.699,.001);close(sem(w.map(r=>r.fit)),5.557,.001);
  close(solarOffset(w),15.114,.001);close(solarScore(w).holdout,53.996,.001);close(solarScore(w,solarOffset(w)).holdout,57.702,.001);
});
test('FIRAS: 43 canales; conversión cm^-1 a GHz; plantilla residual no mejora reserva',()=>{
  const f=parseFiras(read('firas_monopole_spec_v1.txt'));assert.equal(f.length,43);close(f[0].ghz,68.052888,.00001);
  assert.equal(f.at(-1).residual,-432);
  close(firasFraction(f),-.002076445,.00000001);
  close(firasScore(f).holdout,1.041331806,.00000001);close(firasScore(f,firasFraction(f)).holdout,1.041393906,.00000001);
});
