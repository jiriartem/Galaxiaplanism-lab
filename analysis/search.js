import {machine,analysisGraph} from '../lib/state-machine.js';
import {runModel,seededRandom,downloadJSON} from '../lib/runtime.js';
import {models} from '../demo/models.js';import {features,distance,normalize} from '../lib/image-metrics.js';import {render} from '../lib/filters.js';const $=id=>document.getElementById(id),N=64;let failures=[],target,results=[],filename='';const sm=machine('idle',analysisGraph,sync);function sync(){const locked=['loading','running','stopping'].includes(sm.state);$('file').disabled=$('sample').disabled=$('count').disabled=locked;$('run').disabled=locked||!target;$('stop').disabled=sm.state!=='running';$('save').disabled=locked||(!results.length&&!failures.length);$('status').dataset.state=sm.state}function beginLoad(){if(!sm.can('loading'))return false;reset();sm.go('loading');return true};function prepare(){const c=$('target'),ctx=c.getContext('2d');const d=ctx.getImageData(0,0,N,N).data;target=normalize(Float32Array.from({length:N*N},(_,i)=>(.2126*d[4*i]+.7152*d[4*i+1]+.0722*d[4*i+2])/255));sm.go('ready');$('status').textContent='Imagen preparada · v4. Pulsa Buscar modelos.'}function reset(){target=null;results=[];failures=[];$('results').replaceChildren();$('run').disabled=$('save').disabled=true}
const panel=document.createElement('details');panel.hidden=true;panel.open=true;panel.innerHTML='<summary>Cómo se construye la imagen</summary><label>Semilla <input type="number" id="syntheticSeed" min="0" max="4294967295" value="42"></label><label>Contraste <select id="syntheticStretch"><option value="asinh">Asinh</option><option value="log">Logarítmico</option><option value="linear">Lineal</option></select></label><label><input type="checkbox" id="syntheticColor" checked> Falso color</label><div id="syntheticStages" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px"></div><small>Simulación didáctica: canales de modelos, no bandas espectrales reales. El analizador compara luminancia.</small>';$('target').before(panel);
function synth(seed){const rand=seededRandom(seed),ids=Object.keys(models),id=ids[Math.floor(rand()*ids.length)],m=models[id],p={...m.params};for(const [key,label,min,max,step] of m.controls)p[key]=Math.min(max,min+Math.round(rand()*(max-min)/step)*step);for(const key of ['radius','amplitude','radial','speed','wind'])if(key in p)p[key]*=.5;const [a,b]=runModel(m,N,N,p),base=normalize(a.map((v,i)=>(v+b[i])/2)),channel=normalize(b),sources=base.slice();const count=1+Math.floor(rand()*5);for(let j=0;j<count;j++){const cx=rand()*N,cy=rand()*N,r=1+rand()*5,amp=rand()*.35;for(let i=0;i<sources.length;i++)sources[i]+=amp*Math.exp(-((i%N-cx)**2+(Math.floor(i/N)-cy)**2)/(2*r*r))}const blur=(arr)=>Float32Array.from(arr,(v,i)=>{const x=i%N,y=Math.floor(i/N);return (4*v+arr[x?i-1:i]+arr[x<N-1?i+1:i]+arr[y?i-N:i]+arr[y<N-1?i+N:i])/8});const observed=blur(sources).map(v=>Math.max(0,v+(rand()-.5)*.12)),clean=blur(observed),stretch=v=>{v=Math.max(0,v);return Math.min(1,$('syntheticStretch').value==='log'?Math.log1p(9*v)/Math.log(10):$('syntheticStretch').value==='asinh'?Math.asinh(9*v)/Math.asinh(9):v)};const root=$('syntheticStages');root.replaceChildren();const stages=[['Modelo '+id,base],['Fuentes superpuestas',sources],['Óptica y ruido',observed],['Suavizado',clean],['Contraste',clean.map(stretch)],['Composición final',clean.map(stretch)]];for(let j=0;j<stages.length;j++){const [label,arr]=stages[j],fig=document.createElement('figure'),c=document.createElement('canvas'),caption=document.createElement('figcaption');c.width=c.height=N;c.style.cssText='width:100%;max-width:128px;image-rendering:auto';caption.textContent=label;const ctx=c.getContext('2d'),im=ctx.createImageData(N,N);for(let i=0;i<arr.length;i++){const v=255*Math.min(1,Math.max(0,arr[i])),w=255*stretch(channel[i]);im.data.set(j===5&&$('syntheticColor').checked?[v,.7*v+.3*w,.45*v+.55*w,255]:[v,v,v,255],i*4)}ctx.putImageData(im,0,0);fig.append(c,caption);root.append(fig);if(j===5)$('target').getContext('2d').drawImage(c,0,0)}filename='synthetic-'+id+'-'+seed+'-'+$('syntheticStretch').value+($('syntheticColor').checked?'-color':'-gray');panel.hidden=false;prepare()}
function generate(fresh){if(!beginLoad())return;try{if(fresh)$('syntheticSeed').value=(Math.random()*4294967296)>>>0;synth(Number($('syntheticSeed').value)>>>0)}catch(e){target=null;sm.go('error');$('status').textContent='Error sintético: '+e.message}}
$('sample').onclick=()=>generate(true);for(const key of ['syntheticSeed','syntheticStretch','syntheticColor'])$(key).onchange=()=>generate(false)
;$('file').onchange=async()=>{const f=$('file').files[0];if(!f||!beginLoad())return;panel.hidden=true;let stage='lectura del archivo';try{$('status').textContent='Leyendo '+f.name+' ('+f.size+' bytes)';const src=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>fail(reader.error);reader.readAsDataURL(f)});stage='decodificación';const img=await new Promise((ok,fail)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>fail(new Error('Formato no reconocido'));i.src=src});stage='canvas';$('target').getContext('2d').drawImage(img,0,0,N,N);stage='extracción de píxeles';filename=f.name;prepare()}catch(e){target=null;sm.go('error');$('status').textContent='v4 · Error en '+stage+': '+(e?.message||e)}};function show(){
  const root=$('results'),stage=document.createDocumentFragment();
  const el=(tag,cls,value='')=>Object.assign(document.createElement(tag),{className:cls,textContent:value});
  const done=sm.state==='done';
  const banner=el('div','race-head');
  const ref=el('canvas','reference');
  ref.width=ref.height=N;
  ref.getContext('2d').drawImage($('target'),0,0,N,N);
  ref.setAttribute('aria-label','Imagen de referencia');
  const intro=el('div','intro');
  intro.append(el('strong','',done?'🏆 ¡Que suba la temperatura!':sm.state==='running'?'🔥 La pista está que arde':'🏁 Clasificación parcial'),
    el('span','','Referencia a la izquierda · '+results.length+' de '+Object.keys(models).length+' modelos con resultado'));
  banner.append(ref,intro);stage.append(banner);
  const podium=el('div','podium'),list=el('div','chasers');
  const worst=results.at(-1).error;
  let rank=0;
  results.forEach((r,i)=>{
    if(!i||r.error!==results[i-1].error)rank=i+1;
    const card=el('section','place place-'+rank);
    const badge=el('strong','badge',(rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':'')+' '+rank+'.º');
    const name=el('h3','runner',r.id+' · '+models[r.id].name);
    const img=el('canvas','shot');img.width=img.height=N;
    img.setAttribute('aria-label','Simulación '+r.id);render(img,r.image);
    const stats=el('div','stats');
    stats.append(el('b','',r.error.toLocaleString('es-ES',{minimumFractionDigits:5,maximumFractionDigits:5})),
      el('small','',r.trials+' '+(r.trials===1?'ensayo':'ensayos')));
    const track=el('div','track');
    const fill=el('div','fill');fill.style.width=(worst?100*r.error/worst:0)+'%';track.append(fill);
    track.setAttribute('aria-hidden','true');
    if(rank<=3){
      badge.append(el('span','',['','💘 Flechazo','🌶️ Pura química','💋 Con chispa'][rank]));
      card.append(badge,img,name,stats,track);podium.append(card);
    }else{
      const info=el('div','info');info.append(name,track);
      card.append(badge,img,info,stats);list.append(card);
    }
  });
  stage.append(el('div','legend','Distancia de rasgos · Cuanto menor es la cifra y más corta la barra, mayor es el parecido visual.'),podium);
  if(list.childElementCount)stage.append(el('h3','more','🪩 La fiesta continúa'),list);
  root.replaceChildren(stage);
}
$('run').onclick=async()=>{if(!target||!sm.can('running'))return;results=[];failures=[];sm.go('running');$('results').replaceChildren();$('run').disabled=$('file').disabled=$('save').disabled=true;$('status').textContent='Iniciando búsqueda…';await new Promise(r=>setTimeout(r,80));try{const n=Number($('count').value),goal=features(target,N,N);if(!Number.isInteger(n)||n<1||n>100)throw Error('Número de ensayos inválido');const rand=seededRandom(42);for(const [id,m] of Object.entries(models)){let best=null,completed=0;for(let j=0;j<n&&sm.state==='running';j++){const p={...m.params};for(const [key,label,min,max,step] of m.controls)if(j)p[key]=Math.min(max,min+Math.round(rand()*(max-min)/step)*step);for(const key of ['radius','amplitude','radial','speed','wind'])if(key in p)p[key]*=.5;$('status').textContent='Calculando '+id+' · '+(j+1)+' / '+n;await new Promise(r=>setTimeout(r,20));if(sm.state==='stopping')break;try { const [a,b]=runModel(m,N,N,p);const image=normalize(a.map((v,i)=>(v+b[i])/2));const error=distance(goal,features(image,N,N));if(!Number.isFinite(error))throw Error('Distancia no finita');if(!best||error<best.error)best={id,parameters:p,error,image,trials:j+1};completed++;best.trials=completed;$('status').textContent=id+' · ensayo '+(j+1)+' / '+n;await new Promise(r=>setTimeout(r,0))}catch(e){failures.push({id,trial:j+1,message:e.message});}}if(best){results.push(best);results.sort((a,b)=>a.error-b.error);show()}if(sm.state==='stopping')break}const stopped=sm.state==='stopping';sm.go(stopped?'cancelled':results.length?'done':'error');if(results.length)show();$('status').textContent=stopped?'Búsqueda detenida. Resultados parciales.':results.length?'Búsqueda terminada. Ranking relativo, no probabilidad de acierto.':'Ningún ensayo válido.';if(failures.length)$('status').textContent+=' · Ensayos fallidos: '+failures.length+' (ver JSON)'}catch(e){if(sm.can('error'))sm.go('error');failures.push({stage:'search',message:String(e.message||e)});$('status').textContent='Error de simulación: '+(e.stack||e.message||e)}finally{sync()}};$('stop').onclick=()=>{if(sm.can('stopping')){sm.go('stopping');$('status').textContent='Deteniendo…'}};$('save').onclick=()=>{const data={reference:filename,seed:42,resolution:N,metric:'normalized grayscale moments and edges v1',results:results.map(({image,...r})=>({...r,rank:results.findIndex(item=>item.error===r.error)+1,version:globalThis.labVersions[r.id]})),state:sm.state,failures,assessment:'pending'};downloadJSON(data,'model-search.json')};sync();
const captureId=new URLSearchParams(location.search).get('source');
if(['M025','M026'].includes(captureId)){
  const image=new Image();
  image.onload=()=>{
    if(!beginLoad())return;
    panel.hidden=true;
    filename=captureId+'.png';
    $('target').getContext('2d').drawImage(image,0,0,N,N);
    prepare();
    $('status').textContent=captureId+' · Captura preparada. Pulsa Buscar modelos.';
  };
  image.onerror=()=>{$('status').textContent='Captura no disponible. Selecciona el PNG de '+captureId+'.'};
  const source=sessionStorage.getItem('lab.'+captureId);
  if(source?.startsWith('data:image/png;base64,'))image.src=source;
}
