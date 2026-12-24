
import {powerGrouping,powerDiagram,powerComparison} from "../lib/fermat-powers.js";
import {initAdvanced} from "./advanced.js";
(()=>{
 const by=id=>document.getElementById(id),bar=by('powerN'),track=by('powerTrack'),fmt=v=>v.toLocaleString('es-ES');
 const triples=[],slider=by('pySlider');
 function gcd(a,b){return b?gcd(b,a%b):a}
 for(let x=1;x<200;x++)for(let y=x+1;y<=200;y++){
  const z=Math.sqrt(x*x+y*y);
  if(Number.isInteger(z)&&gcd(x,y)===1)triples.push([x,y,z]);
 }
 triples.sort(([a,b],[c,d])=>a*d-b*c);
 slider.max=triples.length;
 slider.value=1+triples.findIndex(([x,y])=>x===3&&y===4);
 function showTriple(){
  const [x,y,z]=triples[slider.value-1];
  const values=[x,y,z];
  values.forEach((v,i)=>by('pyLine').children[i].style.width=50*v*v/(z*z)+'%');
  by('pyKey').innerHTML=values.map(v=>'<span>'+v+'² = '+fmt(v*v)+'</span>').join('');
  by('pyResult').textContent=x+'² + '+y+'² = '+z+'²';
 }
 slider.addEventListener('input',showTriple);showTriple();
 const cube=by('cube345');
 let angle=.72,tilt=.53,drag=null,parts=[],currentN=3;
 const namesByDimension=['','fila','cuadrícula','cubo'];
 const countLabel=(v,base,exp)=>v<=999999n?fmt(v):base+'<sup>'+exp+'</sup>';
 function showGroups(x,y,z,n){
  const descriptions=[x,y,z].map(v=>powerGrouping(v,n));
  const levels=descriptions[2].layers;
  by('powerLayers').innerHTML=levels.map((d,i)=>'<span class="power-layer">'+(i===levels.length-1?(d===2?'Cuadrado':d===3?'Cubo':'Fila'):namesByDimension[d]+' de grupos')+' · '+d+'</span>').join('<span aria-hidden="true">→</span>');
  by('powerLayers').setAttribute('aria-label','Exponente '+n+' = '+levels.join(' + ')+'. Cada nivel multiplica por la base elevada a su dimensión.');
  by('powerShapes').innerHTML=descriptions.map((q,i)=>{
   const label=n===2?'Cuadrado de '+q.base+' por '+q.base:n===3?'Cubo de '+q.base+' por '+q.base+' por '+q.base:fmt(q.units)+' cubos de '+fmt(q.unitValue)+' unidades agrupados en '+q.layers.join(' + ')+' niveles de agrupación';
   const detail=n===2||n===3?fmt(q.total)+' unidades':countLabel(q.units,q.base,n-3)+' cubos × '+fmt(q.unitValue);
   return '<div class="power-shape" data-base="'+q.base+'" data-exponent="'+n+'" data-units="'+q.units+'" data-total="'+q.total+'"><h4>'+['Azul','Amarillo','Referencia'][i]+' · '+q.base+'<sup>'+n+'</sup></h4><svg viewBox="0 0 140 100" role="img" aria-label="'+label+'">'+powerDiagram(q)+'</svg><p title="'+fmt(q.total)+' unidades en total">'+detail+'</p></div>';
  }).join('');
  const description=n===2?'Una cuadrícula de unidades; el exponente 2 corresponde al área.':n===3?'Un cubo de unidades; el exponente 3 corresponde al volumen.':n<=6?'Cada cubo representa la base al cubo; se agrupan en '+namesByDimension[levels[0]]+(levels[0]===3?' (un cubo de cubos).':'.'):'Cada nivel agrupa los del nivel interior. '+n+' = '+levels.join(' + ')+'; la forma de fuera es '+namesByDimension[levels[0]]+'.';
  by('powerGroupingNote').textContent=description+' Esquema con hasta 5 elementos por eje; los recuentos son exactos.'+(n>3?' Es una agrupación, no una geometría espacial de '+n+' dimensiones.':'');
 }
 // Preserve the first square's reference base for every exponent.
 function showFringes(x,y,n){
  const first=powerComparison(x,y,2);
  by('fringeReference').textContent='Referencia '+x+' – '+y+' – '+first.z+' · '+(first.gap===0n?'encaje pitagórico con n = 2.':'ya hay hueco con n = 2.');
  const exponents=n<=5?[2,3,4,5]:[2,3,4,5,n];
  by('fringeExamples').innerHTML=exponents.map(exp=>{
   const q=powerComparison(x,y,exp), blue=92*q.blueEdge, total=92*q.filledEdge, gapPct=q.parts[2]*100;
   const percentage=q.gap===0n?'0 %':gapPct<.1?'menos de 0,1 %':gapPct.toLocaleString('es-ES',{maximumFractionDigits:1})+' %';
   const label=q.gap===0n?'Encaje exacto':q.gap<=99999999n?'Hueco: '+fmt(q.gap):'Hueco: '+percentage;
   return '<button type="button" class="fringe-card" data-n="'+exp+'" data-gap="'+q.gap+'" data-capacity="'+q.capacity+'" aria-pressed="'+(exp===n)+'" aria-label="Exponente '+exp+'. Hueco '+fmt(q.gap)+' de '+fmt(q.capacity)+' unidades. '+percentage+'" title="'+fmt(q.a)+' + '+fmt(q.b)+' de '+fmt(q.capacity)+'; hueco '+fmt(q.gap)+'">'+
    '<strong>n = '+exp+'</strong><svg viewBox="0 0 100 100" aria-hidden="true">'+
    '<rect x="4" y="4" width="92" height="92" fill="var(--c)" fill-opacity=".48"/>'+
    '<defs><pattern id="fringeHatch'+exp+'" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V7" stroke="var(--ink)" stroke-opacity=".27" stroke-width="1"/></pattern></defs>'+
    '<rect x="4" y="4" width="92" height="92" fill="url(#fringeHatch'+exp+')"/>'+
    '<rect x="4" y="4" width="'+total+'" height="'+total+'" fill="var(--b)"/>'+
    '<rect x="4" y="4" width="'+blue+'" height="'+blue+'" fill="var(--a)"/>'+
    '<rect x="4" y="4" width="92" height="92" fill="none" stroke="var(--ink)" stroke-opacity=".55" stroke-width=".8"/></svg>'+
    '<small>'+label+'</small>'+(q.gap!==0n&&q.gap<=99999999n?'<small>'+percentage+'</small>':'')+'</button>';
  }).join('');
 }
 by('fringeExamples').addEventListener('click',e=>{
  const card=e.target.closest('button[data-n]');
  if(!card)return;
  bar.value=card.dataset.n;
  bar.dispatchEvent(new Event('input',{bubbles:true}));
  by('fringeExamples').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
 });
 function powers(){
  const x=+by('blueSide').value,y=+by('side').value,n=+bar.value;
  currentN=n;
  const q=powerComparison(x,y,n),z=q.z,a=q.a,b=q.b,c=q.capacity,d=q.gap;
  parts=q.parts;
  showFringes(x,y,n);
  parts.forEach((v,i)=>track.children[i].style.width=100*v+'%');
  track.lastElementChild.style.left='100%';
  by('powerKey').innerHTML=[a,b,d].map((v,i)=>'<span>'+(i===2?'Faltan ':[x,y][i]+'<sup>'+n+'</sup> = ')+fmt(v)+'</span>').join('');
  by('powerResult').textContent=fmt(a+b)+' de '+fmt(c)+(d===0n?' · Encaje exacto':'');
  by('cubeEquation').innerHTML=x+'<sup>'+n+'</sup> + '+y+'<sup>'+n+'</sup> '+(d===0n?'=':'≠')+' '+z+'<sup>'+n+'</sup>';
  by('cubePhrase').textContent=d===0n?"you're simply elegant":"why can't I be you";
  showGroups(x,y,z,n);
  cube.setAttribute('aria-label',(n===2?'Proporciones en el cuadrado. ':'Proporciones en el cubo. ')+by('powerResult').textContent+(n===2?'':'. Gira con las flechas.'));
  cube.tabIndex=n===2?-1:0;
  by('cubeMeaning').textContent=n===2?'El área coloreada conserva las proporciones de la barra.':'Este cubo compara las proporciones de la barra, no la cantidad literal de cubos. Arrástralo para girarlo.';
  render();
 }
 function render(){
  if(currentN===2){
   let start=-75;
   cube.innerHTML=parts.map((v,i)=>{const w=150*v;const rect='<rect x="'+start+'" y="-75" width="'+w+'" height="150" fill="var(--'+['a','b','c'][i]+')" fill-opacity="'+(i===2?.22:1)+'" stroke="var(--ink)" stroke-opacity=".3"/>';start+=w;return rect}).join('');
   return;
  }
  const co=Math.cos(angle),si=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  const depth=[co*ct,si*ct,st];
  const project=([x,y,z])=>[140*(si*x-co*y),140*(st*(co*x+si*y)-ct*z)].join(',');
  const bands=[];
  let start=-.5;
  parts.forEach((h,i)=>{
   if(h>0)bands.push({lo:start,hi:start+h,i});
   start+=h;
  });
  if(st<0)bands.reverse();
  let html='';
  for(const {lo,hi,i} of bands){
   const limits=[[-.5,.5],[-.5,.5],[lo,hi]];
   for(let axis=0;axis<3;axis++){
    if(axis===2&&i===(st>0?0:1))continue;
    const points=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
     const t=[],j=(axis+1)%3,k=(axis+2)%3;
     t[axis]=limits[axis][depth[axis]>0?1:0];t[j]=limits[j][u];t[k]=limits[k][v];return project(t);
    }).join(' ');
    html+='<polygon points="'+points+'" fill="var(--'+['a','b','c'][i]+')" fill-opacity="'+(i===2?.22:1)+'" stroke="var(--ink)" stroke-opacity=".32" stroke-width=".65" style="filter:brightness('+[.84,.96,1.08][axis]+')"/>';
   }
  }
  cube.innerHTML=html;
 }
 bar.addEventListener('input',powers);
 for(const id of ['blueSide','side'])by(id).addEventListener('input',()=>{if(page===2)powers()});
 cube.onpointerdown=e=>{if(currentN===2)return;cube.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,tilt]};
 cube.onpointermove=e=>{if(drag){angle=drag[2]+(e.clientX-drag[0])*.012;tilt=Math.max(-1.5,Math.min(1.5,drag[3]+(e.clientY-drag[1])*.012));render()}};
 cube.onlostpointercapture=()=>drag=null;
 cube.onkeydown=e=>{if(currentN===2)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowRight'?.2:e.key==='ArrowLeft'?-.2:0;tilt=Math.max(-1.5,Math.min(1.5,tilt+(e.key==='ArrowUp'?.2:e.key==='ArrowDown'?-.2:0)));render()}};
 const advanced=initAdvanced();
 const pages=['elegant','squares','more3','advanced','inverse','residues','normalization'],names=['Recta','Cuadrado','3D y más','Geometría','Vuelta','Residuos','Normalización'];
 let page=0;
 function go(to){
  if(to<0||to>=pages.length)return;
  if(page===0&&to===1){
   by('square').click();
   {
    const [x,y]=triples[slider.value-1];
    by('blueSide').value=x;by('side').value=y;
    for(const id of ['blueSide','side'])by(id).dispatchEvent(new Event('input',{bubbles:true}));
   }
  }
  if(to===2)by('square').click();
  if(to<=2)by(to===2?'cubeControls':'squareControls').append(by('sharedSides'));
  if(to===3&&page===2){by('advX').value=by('blueSide').value;by('advY').value=by('side').value;by('advN').value=bar.value;advanced.geometry()}
  if(to===3||to===4||to===6)by({3:'advancedControls',4:'inverseControls',6:'normControls'}[to]).append(by('advShared'));
  page=to;
  pages.forEach((id,i)=>by(id).hidden=i!==page);
  by('stepName').textContent=(page+1)+' / '+pages.length+' · '+names[page];
  by('prevStep').disabled=page===0;
  by('nextStep').disabled=page===pages.length-1;
  if(page===2)powers();
  const heading=by(pages[page]).querySelector('h2,h3')||by(pages[page]);
  heading.tabIndex=-1;heading.focus({preventScroll:true});
 }
 // The positive-integer equality is possible at n=2, never at n>2.
 by('validCase').onclick=()=>{
  const blue=by('blueSide'), yellow=by('side');
  const oldX=+blue.value, oldY=+yellow.value;
  const keep=page===2&&+bar.value>2&&powerComparison(oldX,oldY,2).gap===0n;
  // Preserve a valid reference when returning from higher powers; otherwise
  // select a different Pythagorean pair within both sliders' bounds.
  if(!keep){
   const candidates=triples.flatMap(([x,y])=>{
    const limit=Math.min(Math.floor(+blue.max/x),Math.floor(+yellow.max/y));
    return Array.from({length:limit},(_,i)=>[x*(i+1),y*(i+1)]);
   }).filter(([x,y])=>x!==oldX||y!==oldY);
   const [x,y]=candidates[Math.floor(Math.random()*candidates.length)];
   blue.value=x;yellow.value=y;
  }
  bar.value=2;
  by('square').click();
  for(const control of [blue,yellow])control.dispatchEvent(new Event('input',{bubbles:true}));
 };
 by('prevStep').onclick=()=>go(page-1);
 by('nextStep').onclick=()=>go(page+1);
 by('nextStep').disabled=false;
 const requested=pages.indexOf(location.hash.slice(1));
 if(requested>=0)go(requested);
})();
