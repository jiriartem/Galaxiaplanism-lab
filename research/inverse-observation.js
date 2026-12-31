import {observations} from '../lib/inverse-observation-data.js';
import {N,normalize,rmse,observe,describe,commonFrame,seeded,families,syntheticObservation,rankHypotheses,distanceHypothesis,memoryHypotheses,gameTrophies,trophies,repeatedCaptureIndices,biasEvidence,historicalComparison,historyTrophy,pairDefaults,comparePairScenes,fitPairScenes,evaluatePairEpochs} from '../lib/inverse-observation.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=3)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:d});
const list=observations.map(s=>({...s,field:Float64Array.from(atob(s.pixels),c=>c.charCodeAt(0)/255)}));
const journal=[],records=[],earned=new Set();
let step=0,realState=null,caseIndex=0,truth='',revealed=false,rankResult=null,historyPair='',pairState=null;
const palette=[[8,6,12],[43,22,44],[106,47,51],[179,102,36],[245,193,52],[255,244,173]];
function paint(id,field,peak=true){
  const c=$(id),ctx=c.getContext('2d'),img=ctx.createImageData(N,N),v=peak?normalize(field):field;
  for(let i=0;i<v.length;i++){
    const t=Math.max(0,Math.min(1,v[i]))*(palette.length-1),k=Math.min(palette.length-2,Math.floor(t)),f=t-k;
    for(let j=0;j<3;j++)img.data[4*i+j]=Math.round(palette[k][j]*(1-f)+palette[k+1][j]*f);
    img.data[4*i+3]=255;
  }ctx.putImageData(img,0,0);
}
function options(){
  for(const id of ['source','target']){
    const el=$(id),old=el.value;el.replaceChildren();
    for(const s of list){const o=document.createElement('option');o.value=s.id;o.textContent=s.label;el.append(o);}
    if(old)el.value=old;
  }
}
function find(id){return list.find(s=>s.id===$(id).value)||list[0];}
function credit(id,s,derived=false){
  const el=$(id);el.replaceChildren();let lead=document.createElement('span');
  lead.textContent=(derived?'Transformación de ':'')+s.label+' · '+s.band+' · '+s.epoch+' · '+s.distance+'. '+s.credit+' · '+s.license+'. '+s.method+' ';
  el.append(lead);
  if(s.url){const a=document.createElement('a');a.href=s.url;a.textContent='Fuente original';el.append(a);}
}
function vals(){return {distance:+$('distance').value,blur:+$('blur').value,rotation:+$('rotation').value,noise:+$('noise').value,seed:42};}
function metric(el,label,value){const d=document.createElement('div'),b=document.createElement('strong');b.textContent=value;d.append(b,document.createTextNode(label));el.append(d);}
function renderReal(){
  const source=find('source'),target=find('target'),settings=vals(),threshold=+$('threshold').value,field=observe(source.field,settings);
  const a=describe(source.field,threshold),b=describe(field,threshold),canCompare=source.diskPixels>0&&target.diskPixels>0;
  let ca=field,cb=target.field,error=null;
  if(canCompare){ca=commonFrame(field,source.diskPixels/settings.distance);cb=commonFrame(target.field,target.diskPixels);error=rmse(normalize(ca),normalize(cb));}
  paint('original',source.field);paint('observed',$('zoom').checked&&canCompare?ca:field);paint('comparison',$('zoom').checked&&canCompare?cb:target.field);
  credit('sourceCredit',source);credit('derivedCredit',source,true);credit('targetCredit',target);
  const m=$('metrics');m.replaceChildren();
  metric(m,'Diámetro angular hipotético (arcsec)',source.diameterArcsec?fmt(source.diameterArcsec/settings.distance,6):'Sin dato');
  metric(m,'Contorno equivalente (muestras, antes → después)',fmt(a.diameter,1)+' → '+fmt(b.diameter,1));
  metric(m,'Suma de tonos simulada / original',a.sum?fmt(b.sum/a.sum*100,1)+' %':'Sin señal');
  metric(m,'Variación local media, antes → después',fmt(a.texture,4)+' → '+fmt(b.texture,4));
  metric(m,'RMSE reencuadrado y normalizado',error===null?'No evaluable':fmt(error,5));
  metric(m,'Desplazamiento del centro (muestras)',fmt(Math.hypot(a.centroidX-b.centroidX,a.centroidY-b.centroidY),2));
  $('obsStatus').textContent=!canCompare?'🧐 Doctor Honoris Duda: falta un diámetro gráfico utilizable. Voyager es una observación de campo amplio con dispersión; el contorno de brillo no mide el disco.':source.band!==target.band?'🧪 Hemos cambiado de gafas: las bandas difieren. El residuo mezcla física, instrumento y época; no es una identificación.':'🔬 Metedura de pata reproducible: las diferencias incluyen encuadre, época y respuesta instrumental. Cambia un factor cada vez.';
  realState={kind:'imagen pública / local (tonos, no fotometría)',source:metadata(source),target:metadata(target),settings,threshold,metrics:{source:a,transformed:b,rmseNormalized:error},note:$('obsStatus').textContent,version:'1.3'};
  renderHistorical(source,target);
}
function metadata(s){const {field,pixels,...meta}=s;return meta;}
// Controlled visual experiment on the three archived ALMA samples.
const pairControls={separation:'pairSeparation',angle:'pairAngle',spotWidth:'pairWidth',contrast:'pairContrast',blur:'pairBlur',mix:'pairMix',balance:'pairBalance'};
function pairSettings(){return Object.fromEntries(Object.entries(pairControls).map(([key,id])=>[key,+$(id).value]));}
function pairTarget(){return list.find(s=>s.id===$('pairTarget').value)||list.find(s=>s.id==='rd0');}
function pairReference(s){return commonFrame(s.field,s.diskPixels);}
function renderPair(fitted=null){
  const target=pairTarget(),reference=pairReference(target),settings=pairSettings();
  const models=fitted?.models??comparePairScenes(reference,settings),a=models[0],b=models[1];
  paint('pairSingle',a.field);paint('pairDouble',b.field);paint('pairReference',reference);
  credit('pairCredit',target);
  for(const [m,id] of [[a,'pairSingleScore'],[b,'pairDoubleScore']]){
    $(id).textContent='RMSE '+fmt(m.error,5)+' · separación '+fmt(m.settings.separation,2)+' R · giro '+fmt(m.settings.angle,0)+'°';
  }
  const difference=a.error-b.error,win=difference>1e-8?'dos esferas':difference< -1e-8?'una esfera':'empate';
  $('pairResult').textContent=(fitted?'Ajuste por búsqueda: '+fitted.attempts+' configuraciones por hipótesis. ':'Mismos parámetros en ambos modelos. ')+(win==='empate'?'Los dos residuos coinciden.':'Aquí se parece más el modelo de '+win+' (diferencia de RMSE: '+fmt(Math.abs(difference),5)+').');
  const rows=$('pairEpochRows');rows.replaceChildren();
  const epochs=list.filter(x=>['rd0','rd1','rd2'].includes(x.id)).map(epoch=>{
    const scores=evaluatePairEpochs(models,pairReference(epoch)),tr=document.createElement('tr');
    for(const value of [epoch.epoch,epoch.id===target.id?'Imagen de ajuste':'Contraste sin reajustar',fmt(scores[0].error,5),fmt(scores[1].error,5)]){
      const td=document.createElement('td');td.textContent=value;tr.append(td);
    }
    rows.append(tr);return {observation:metadata(epoch),role:epoch.id===target.id?'ajuste':'contraste sin reajustar',scores};
  });
  pairState={kind:'Comparación conceptual · una esfera frente a dos',reference:metadata(target),mode:fitted?'búsqueda de separación y giro':'manual',attemptsPerModel:fitted?.attempts??null,models:models.map(({kind,settings,error})=>({kind,settings,error})),epochs,version:'1.3',limitations:'Discos emisores proyectados, cuatro focos colocados por parejas, campo común y RMSE sobre tonos de divulgación normalizados. La geometría no demuestra multiplicidad física, fusión ni interacción. Otras épocas no se reajustan.'};
  $('pairMessage').textContent='';
}
function schedulePair(){if(schedulePair.pending)return;schedulePair.pending=requestAnimationFrame(()=>{schedulePair.pending=0;renderPair();});}
function optimizePair(){
  const target=pairTarget(),settings=pairSettings(),button=$('pairFit');
  button.disabled=true;$('pairMessage').textContent='Buscando separación y giro para cada modelo…';
  // Defer the bounded grid so the status is rendered first.
  setTimeout(()=>{
    try{
      if(target.id!==pairTarget().id||JSON.stringify(settings)!==JSON.stringify(pairSettings()))return;
      renderPair(fitPairScenes(pairReference(target),settings));
    }finally{button.disabled=false;}
  },0);
}
function renderHistorical(source,target){
  const c=historicalComparison(source,target),key=source.id+'|'+target.id;
  if(key!==historyPair){
    historyPair=key;$('historyAward').hidden=true;$('historyMessage').textContent='';
    for(const id of ['histPermanence','histChange','histProvenance'])$(id).value='';
  }
  $('historyStatus').textContent=c.reason+(c.eligible?' '+source.epoch+' ↔ '+target.epoch+'. '+(c.sameBand?'Banda indicada coincidente.':'Bandas distintas: '+source.band+' / '+target.band+'.')+(c.publicationDate?' Una fecha es de publicación, no necesariamente de captura.':'')+(!c.morphometry?' Comparación cualitativa: no hay diámetro gráfico utilizable en ambos registros.':''):'');
  $('saveHistory').disabled=!c.eligible;
}
function saveHistory(){
  const source=find('source'),target=find('target'),context=historicalComparison(source,target);
  const notes={permanence:$('histPermanence').value.trim(),change:$('histChange').value.trim(),provenance:$('histProvenance').value.trim()};
  const result=historyTrophy(source,target,notes);
  if(!result){$('historyMessage').textContent=context.eligible?'Completa los tres campos: semejanzas, diferencias y procedencia (también puedes indicar qué información falta).':context.reason;return;}
  const award=$('historyAward'),t=trophies.find(t=>t.id===result.id);
  award.replaceChildren(trophyCard(t,result.reason,null));award.hidden=false;
  earned.add(t.id);renderTrophies();
  const error=context.morphometry?rmse(normalize(commonFrame(source.field,source.diskPixels)),normalize(commonFrame(target.field,target.diskPixels))):null;
  record({kind:'Estudio comparativo histórico',source:metadata(source),target:metadata(target),context,notes,metrics:{rmseOriginalsNormalized:error},awards:[{...t,...result}],version:'1.3',limitations:'Compara registros visuales originales muestreados, no la imagen transformada. Las notas son aportadas por el participante; no se validan automáticamente fechas o créditos locales ni causas físicas.'});
  $('historyMessage').textContent='Estudio comparativo guardado en el cuaderno. '+(error==null?'Sin RMSE de originales utilizable.':'RMSE de originales reencuadrados: '+fmt(error,5)+'.');
}
function scheduleReal(){if(scheduleReal.pending)return;scheduleReal.pending=requestAnimationFrame(()=>{scheduleReal.pending=0;renderReal();});}
function record(entry){journal.push({date:new Date().toISOString(),...entry});renderJournal();}
function renderJournal(){
  const el=$('journal');el.replaceChildren();
  if(!journal.length){el.textContent='Aún no hay ensayos guardados.';return;}
  journal.forEach((j,i)=>{const a=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('pre');s.textContent=(i+1)+' · '+j.kind;p.style.whiteSpace='pre-wrap';p.style.overflowWrap='anywhere';p.textContent=JSON.stringify(j,null,2);a.append(s,p);el.append(a);});
  $('journalStatus').textContent=journal.length+' registros en esta sesión.';
}
function setStep(n){step=Math.max(0,Math.min(3,n));document.querySelectorAll('[data-mission]').forEach((el,i)=>el.hidden=i!==step);document.querySelectorAll('[data-step]').forEach((el,i)=>{el.classList.toggle('active',i===step);i===step?el.setAttribute('aria-current','step'):el.removeAttribute('aria-current');});$('previous').disabled=step===0;$('next').disabled=step===3;$('progress').textContent=(step+1)+' / 4 · '+['Transformación','Prueba a ciegas','Distancias alternativas','Cuaderno'][step];}
function trainingRecords(){return records.filter(r=>!r.reserved&&!r.archived);}
function heldRecords(){return records.filter(r=>r.reserved);}
function archivedRecords(){return records.filter(r=>r.archived);}
function renderBiasReview(){
  const choice=$('biasAudit').value,detected=biasEvidence(choice,trainingRecords(),heldRecords(),archivedRecords());
  $('biasStatus').textContent=!choice?'Reconoce un riesgo de sesgo en tus observaciones o en el método.':detected||'Todavía no constan las condiciones para esta objeción. Revisa las capturas o elige otro riesgo.';
}
function renderCaptureAudit(){
  const train=trainingRecords(),repeated=repeatedCaptureIndices(records),archive=archivedRecords();
  $('captureAudit').textContent=train.length+' en comparación · '+heldRecords().length+' en reserva · '+archive.length+' archivadas · '+repeated.length+' repetición(es) en comparación.';
  $('archiveRepeats').disabled=revealed||!repeated.length;$('restoreRepeats').disabled=revealed||!archive.length;
  $('biasAudit').disabled=revealed;
  renderBiasReview();
}
function archiveRepeats(restore=false){
  if(revealed)return;
  if(restore)for(const r of records)r.archived=false;
  else for(const i of repeatedCaptureIndices(records))records[i].archived=true;
  $('rankPanel').hidden=true;rankResult=null;renderCaptures();
  $('blindStatus').textContent=restore?'Repeticiones reincorporadas a la comparación.':'Repeticiones apartadas: se mantienen en el registro, fuera del ajuste y de la reserva.';
}
function blindSettings(){return {band:$('band').value,angle:+$('angle').value,time:+$('time').value,distance:+$('blindDistance').value,blur:+$('blindBlur').value,noise:.012,seed:20261231+caseIndex*31+records.length};}
function renderBlind(){paint('blind',syntheticObservation(truth,blindSettings()));}
function resetBlind(){
  caseIndex++;truth=families[Math.floor(seeded(123456+caseIndex*9191)()*families.length)];records.length=0;revealed=false;rankResult=null;
  $('guess').value='';$('biasAudit').value='';$('guess').disabled=false;$('rankPanel').hidden=true;$('award').hidden=true;$('capture').disabled=false;$('reserve').disabled=false;$('reveal').disabled=false;$('rank').disabled=false;
  renderCaptures();renderBlind();$('blindStatus').textContent='Caso '+caseIndex+' · Identidad oculta. Toma observaciones de al menos dos bandas y reserva una para el contraste.';
}
function renderCaptures(){
  const tbody=$('captures');tbody.replaceChildren();
  records.forEach((r,i)=>{const tr=document.createElement('tr');for(const t of ['#'+(i+1),r.settings.band,r.settings.angle+'° / '+r.settings.time,fmt(r.settings.distance,1)+' × / '+fmt(r.settings.blur,1),r.reserved?'Reserva':r.archived?'Archivo · repetición':'Comparación']){const td=document.createElement('td');td.textContent=t;tr.append(td);}tbody.append(tr);});renderCaptureAudit();
}
function capture(reserved){
  if(revealed)return;
  if(records.length>=12){$('blindStatus').textContent='Límite de 12 observaciones por caso. Revela o inicia otro caso.';return;}
  const settings=blindSettings(),field=syntheticObservation(truth,settings);
  records.push({settings,field,reserved,archived:false});renderCaptures();$('rankPanel').hidden=true;rankResult=null;renderBlind();
  $('blindStatus').textContent=(reserved?'Observación reservada; no entra en el ajuste.':'Observación incorporada.')+' '+records.length+'/12.';
}
const names={disco:'Disco idealizado',emisores:'Fuentes múltiples',combinado:'Fuentes y modulación',irregular:'Contorno irregular',foto:'Fotografía inmóvil',pulpo:'Ajuste libre de píxeles'};
function rank(showReserve=false){
  const train=trainingRecords(),hold=heldRecords();
  if(!train.length){$('blindStatus').textContent='Toma primero una observación no reservada.';return null;}
  const rankings=rankHypotheses(train),test=showReserve?rankHypotheses(hold):[];
  const strategies=memoryHypotheses(train,showReserve?hold:[]);
  const table=$('rankRows'),head=$('rankHead');table.replaceChildren();head.replaceChildren();
  const labels=['Familia / estrategia','Ajuste','RMSE conjunto',...train.map(r=>'C'+(records.indexOf(r)+1)),...(showReserve?['Reserva RMSE',...hold.map(r=>'R'+(records.indexOf(r)+1))]:[])];
  const hr=document.createElement('tr');labels.forEach(t=>{const th=document.createElement('th');th.scope='col';th.textContent=t;hr.append(th);});head.append(hr);
  const residual=v=>v==null?'—':fmt(v,5);
  const score=(v,all)=>v==null?'—':residual(v)+(all.some(e=>e==null)?' ('+all.filter(e=>e!=null).length+'/'+all.length+')':'');
  function row(data,extra=false){
    const tr=document.createElement('tr');if(extra)tr.className='strategy';
    data.forEach((value,i)=>{const td=document.createElement(i===0?'th':'td');if(i===0)td.scope='row';td.textContent=value;tr.append(td);});table.append(tr);
  }
  for(const r of rankings){
    const held=test.find(x=>x.family===r.family);
    row([names[r.family],'0 ajustados',residual(r.error),...r.residuals.map(residual),...(showReserve?[held?.error==null?'Sin reserva':residual(held.error),...(held?.residuals||[]).map(residual)]:[])]);
  }
  for(const model of strategies){
    row([names[model.family],model.parameters?fmt(model.parameters,0)+' coeficientes':fmt(model.storedValues,0)+' tonos copiados',score(model.error,model.residuals),...model.residuals.map(residual),...(showReserve?[score(model.reserveError,model.reserveResiduals),...model.reserveResiduals.map(residual)]:[])],true);
  }
  $('rankPanel').hidden=false;rankResult={ranking:rankings,reserve:showReserve?test:null,strategies};return rankResult;
}
function trophyCard(t,reason,obtained){
  const card=document.createElement('article'),title=document.createElement('h4'),description=document.createElement('p');
  card.className='trophy'+(obtained?' earned':'');title.textContent=t.icon+' '+t.title;description.textContent=t.description;card.append(title,description);
  if(reason){const detail=document.createElement('p');detail.className='trophy-reason';detail.textContent=reason;card.append(detail);}
  if(obtained!==null){
    const status=document.createElement('span');status.className='trophy-state';status.textContent=obtained?'✓ Conseguido':'Por conseguir';card.append(status);
  }
  return card;
}
function renderTrophies(){
  $('trophyCount').textContent=earned.size+' / '+trophies.length;
  const shelf=$('trophyShelf');shelf.replaceChildren();
  for(const t of trophies)shelf.append(trophyCard(t,null,earned.has(t.id)));
}
function reveal(){
  if(revealed)return;
  const r=rank(true);if(!r)return;
  revealed=true;const guess=$('guess').value,train=trainingRecords(),hold=heldRecords(),archived=archivedRecords(),bias=$('biasAudit').value;
  const bandCount=new Set(train.map(x=>x.settings.band)).size,hasHold=hold.length>0;
  const awards=gameTrophies({guess,truth,train,hold,ranking:r.ranking,reserve:r.reserve,strategies:r.strategies,archived,bias});
  const award=$('award');award.replaceChildren();award.hidden=false;
  const summary=document.createElement('p'),heading=document.createElement('strong');
  heading.textContent='El objeto era: '+names[truth]+'. ';summary.append(heading,document.createTextNode((bandCount<2?'Falta contraste entre bandas. ':'')+(!hasHold?'No hay reserva independiente. ':'Reserva evaluada sin reajuste. ')+(archived.length?archived.length+' repetición(es) conservadas en el archivo. ':'')+'Todas las familias siguen visibles en la tabla.'));award.append(summary);
  if(awards.length){
    const h=document.createElement('h3'),cards=document.createElement('div');h.textContent='Premios de este ensayo';cards.className='trophy-grid';award.append(h,cards);
    for(const result of awards){const t=trophies.find(x=>x.id===result.id);earned.add(t.id);cards.append(trophyCard(t,result.reason,null));}
  }else{
    const p=document.createElement('p');p.textContent='Todavía sin trofeo. Prueba con otra posición reservada o con una hipótesis más concreta.';award.append(p);
  }
  renderTrophies();renderCaptureAudit();
  $('guess').disabled=$('capture').disabled=$('reserve').disabled=$('reveal').disabled=$('rank').disabled=true;
  $('blindStatus').textContent='Caso revelado. Puedes iniciar otro objeto.';
  record({kind:'Prueba sintética a ciegas',case:caseIndex,truth,guess:guess||'indeterminada',observations:records.map(x=>({settings:x.settings,reserved:x.reserved,archived:x.archived})),biasReview:{selected:bias||null,evidence:biasEvidence(bias,train,hold,archived)},...r,awards:awards.map(a=>({...trophies.find(t=>t.id===a.id),...a})),version:'1.3',limitations:'Mismo generador conceptual, bandas artificiales. Las estrategias de memoria no son familias físicas. No valida una hipótesis astrofísica.'});
}
function renderHyp(){
  const d=+$('hypDistance').value,result=distanceHypothesis(d),m=$('hypMetrics');m.replaceChildren();
  metric(m,'Diámetro requerido',fmt(result.diameterSolar,2)+' D☉');
  metric(m,'Paralaje esperada',fmt(result.parallaxMas,2)+' mas');
  metric(m,'Luminosidad / referencia',fmt(result.luminosityRatio,6)+' ×');
  metric(m,'Estructura dominante (13,1 mas)',fmt(result.cellAU,4)+' UA');
  $('hypStatus').textContent=d>=52*3.26156&&d<=58*3.26156?'Compatible con intervalo publicado de distancia de Hipparcos (±3 pc).':'Fuera del intervalo publicado (±3 pc): la imagen angular por sí sola no basta. La hipótesis debe explicar además esta discrepancia.';
  const tb=$('hypRows');tb.replaceChildren();
  [.5,5,20,60,180,600,1800].forEach(ly=>{const a=distanceHypothesis(ly),tr=document.createElement('tr');for(const t of [fmt(ly,1),fmt(a.diameterSolar,2),fmt(a.parallaxMas,2),fmt(a.luminosityRatio,6),ly>=52*3.26156&&ly<=58*3.26156?'Dentro del intervalo':'Fuera del intervalo']){const td=document.createElement('td');td.textContent=t;tr.append(td);}tb.append(tr);});
}
async function addLocal(){
  const file=$('upload').files[0],status=$('uploadStatus');
  if(!file){status.textContent='Selecciona una imagen primero.';return;}
  if(file.size>20*1024*1024){status.textContent='La imagen supera 20 MB.';return;}
  const object=$('localObject').value.trim(),band=$('localBand').value.trim(),epoch=$('localEpoch').value.trim(),creditValue=$('localCredit').value.trim(),raw=$('localPixels').value.trim(),px=raw?Number(raw):null;
  if(px!==null&&(!Number.isFinite(px)||px<1||px>64)){status.textContent='Diámetro gráfico: indica un número entre 1 y 64, o déjalo vacío.';return;}
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement('canvas');c.width=c.height=N;const ctx=c.getContext('2d');const scale=N/Math.max(img.width,img.height),w=img.width*scale,h=img.height*scale;
    ctx.fillStyle='black';ctx.fillRect(0,0,N,N);ctx.drawImage(img,(N-w)/2,(N-h)/2,w,h);
    const pixels=ctx.getImageData(0,0,N,N).data,field=Float64Array.from({length:N*N},(_,i)=>(.2126*pixels[i*4]+.7152*pixels[i*4+1]+.0722*pixels[i*4+2])/255);
    const id='local-'+Date.now();list.push({id,label:(object||'Objeto sin identificar')+' · '+file.name,object:object||'No indicado',band:band||'No indicada',epoch:epoch||'No indicada',distance:'No indicada',credit:creditValue||'Procedencia no indicada',license:'Archivo local; no publicado',url:null,diameterArcsec:null,diskPixels:px,method:'Muestreo gris 64 × 64; encuadre conservado, no fotometría.',field});
    options();$('source').value=id;status.textContent='Imagen incorporada localmente; los datos omitidos quedan sin identificar.';renderReal();
  }catch(e){status.textContent='No se pudo leer la imagen.';}finally{URL.revokeObjectURL(url);}
}
options();$('source').value='sun';$('target').value='rd0';
for(const id of ['source','target','distance','blur','rotation','noise','threshold','zoom'])$(id).addEventListener('input',scheduleReal);
$('resetReal').onclick=()=>{for(const [id,value] of Object.entries({distance:1,blur:5,rotation:0,noise:0,threshold:.5}))$(id).value=value;$('zoom').checked=true;renderReal();};
$('saveReal').onclick=()=>{renderReal();record(realState);$('obsStatus').textContent+=' · Ensayo guardado.';};
$('addLocal').onclick=addLocal;
for(const id of Object.values(pairControls))$(id).addEventListener('input',schedulePair);
$('pairTarget').addEventListener('change',()=>renderPair());
$('pairReset').onclick=()=>{for(const [key,id] of Object.entries(pairControls))$(id).value=pairDefaults[key];renderPair();};
$('pairFit').onclick=optimizePair;$('pairSave').onclick=()=>{if(pairState){record(pairState);$('pairMessage').textContent='Comparación guardada en el cuaderno.';}};
$('saveHistory').onclick=saveHistory;
for(const [id,pair] of Object.entries({histSun:['voyager','mars'],histStar:['rd0','rd2']}))$(id).onclick=()=>{$('source').value=pair[0];$('target').value=pair[1];renderReal();};
for(const id of ['band','angle','time','blindDistance','blindBlur'])$(id).addEventListener('input',renderBlind);
$('archiveRepeats').onclick=()=>archiveRepeats(false);$('restoreRepeats').onclick=()=>archiveRepeats(true);$('biasAudit').onchange=renderBiasReview;
$('capture').onclick=()=>capture(false);$('reserve').onclick=()=>capture(true);$('newCase').onclick=resetBlind;$('rank').onclick=()=>rank(false);$('reveal').onclick=reveal;
$('hypDistance').onchange=renderHyp;$('saveHyp').onclick=()=>{record({kind:'Hipótesis geométrica condicional',...distanceHypothesis(+$('hypDistance').value),comparison:$('hypStatus').textContent});$('hypStatus').textContent+=' · Registrada.';};
$('saveNote').onclick=()=>{record({kind:'Duda razonada',behaviour:$('behaviour').value,candidates:[...document.querySelectorAll('.checks input:checked')].map(e=>e.value),notes:$('notes').value});$('notes').value='';$('journalStatus').textContent='Duda guardada.';};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({title:'Lo que permanece y lo que se pierde',version:'1.3',trophies:[...earned],records:journal},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='observacion-inversa.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);};
$('clearJournal').onclick=()=>{if(confirm('¿Vaciar los ensayos de esta sesión?')){journal.length=0;renderJournal();$('journalStatus').textContent='Cuaderno vacío.';}};
document.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{setStep(+el.dataset.step);$('progress').scrollIntoView({block:'start'});});$('next').onclick=()=>{setStep(step+1);$('progress').scrollIntoView({block:'start'});};$('previous').onclick=()=>{setStep(step-1);$('progress').scrollIntoView({block:'start'});};
renderReal();renderPair();resetBlind();renderHyp();renderJournal();renderTrophies();setStep(0);
