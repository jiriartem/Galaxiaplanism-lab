import {parseTSV,solarStrong,solarWeak,parseFiras,mean,sem,solarOffset,solarScore,firasFraction,firasScore,SOLAR_REF} from '../lib/observed-audit.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=1)=>n.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const show=(id,v)=>{$(id).value=v};
const color={blue:'#7fc3ff',gold:'#ffd183',pink:'#f3a5bf',grid:'#405572',text:'#dce8f8'};
function svgEl(s,t,a,txt){const el=document.createElementNS('http://www.w3.org/2000/svg',t);for(const [k,v] of Object.entries(a))el.setAttribute(k,v);if(txt!=null)el.textContent=txt;s.append(el);return el}
function line(s,x1,y1,x2,y2,stroke=color.grid,dash=''){return svgEl(s,'line',{x1,y1,x2,y2,stroke,'stroke-width':1,'stroke-dasharray':dash})}
function text(s,x,y,t,anchor='start',fill=color.text){return svgEl(s,'text',{x,y,'text-anchor':anchor,fill,'font-size':10},t)}
function dot(s,x,y,fill,r=2.8){return svgEl(s,'circle',{cx:x,cy:y,r,fill})}
function axes(s,{xr,yr,xt,yt,xlabel,ylabel,height=212}) {
  s.replaceChildren();
  const x=v=>42+(v-xr[0])/(xr[1]-xr[0])*300,y=v=>height-36-(v-yr[0])/(yr[1]-yr[0])*(height-58);
  for(const v of yt){line(s,42,y(v),342,y(v));text(s,36,y(v)+3,String(v),'end')}
  for(const v of xt){line(s,x(v),height-36,x(v),height-32);text(s,x(v),height-20,String(v),'middle')}
  line(s,42,height-36,342,height-36);text(s,42,13,ylabel);text(s,192,height-5,xlabel,'middle');
  return {x,y};
}
const average=(a)=>fmt(mean(a))+' ± '+fmt(sem(a))+' m/s';
async function load(file){const r=await fetch(new URL('data/'+file,location.href),{cache:'no-store'});if(!r.ok)throw Error(file+': HTTP '+r.status);return r.text()}
async function init(){
  const [a1,a2,raw]=await Promise.all(['solar-iron-a1.tsv','solar-iron-a2.tsv','firas_monopole_spec_v1.txt'].map(load));
  const A=parseTSV(a1),W=solarWeak(parseTSV(a2)),S=solarStrong(A),F=parseFiras(raw);
  if(A.length!==188||S.length!==15||W.length!==97||F.length!==43)throw Error('Número de registros inesperado');
  $('dataStatus').textContent='Archivos cargados: 188 líneas, 97 ajustes de línea y 43 canales de microondas.';
  show('strongRaw',average(S.map(r=>r.raw)));show('strongCorrected',average(S.map(r=>r.corrected)));
  const strong=$('strongPlot'),s=axes(strong,{xr:[480,570],yr:[480,760],xt:[480,500,520,540,560],yt:[500,550,600,650,700,750],xlabel:'Longitud de onda (nm)',ylabel:'Desplazamiento (m/s)',height:204});
  line(strong,42,s.y(SOLAR_REF),342,s.y(SOLAR_REF),'#dce8f8','4 3');
  for(const r of S){line(strong,s.x(r.nm),s.y(r.raw),s.x(r.nm),s.y(r.corrected),'#8795a7');dot(strong,s.x(r.nm),s.y(r.raw),color.blue);dot(strong,s.x(r.nm),s.y(r.corrected),color.gold)}
  show('weakCore',average(W.map(r=>r.core)));show('weakFit',average(W.map(r=>r.fit)));
  const sb=$('solarBias'),fitS=solarOffset(W),baseS=solarScore(W);
  function solar(){
    const offset=Number(sb.value),score=solarScore(W,offset);
    show('weakBase',fmt(baseS.holdout)+' m/s');show('weakAfter',fmt(score.holdout)+' m/s');
    $('solarFitInfo').textContent='Ajuste aprendido: '+fmt(fitS,2)+' m/s. RMS en ajuste: '+fmt(score.train)+' m/s. RMS en reserva: '+fmt(score.holdout)+' m/s.';
    const plot=$('weakPlot'),{x,y}=axes(plot,{xr:[0,180],yr:[0,900],xt:[0,30,60,90,120,150,180],yt:[0,200,400,600,800],xlabel:'Anchura equivalente (mÅ)',ylabel:'Desplazamiento (m/s)'});
    line(plot,42,y(SOLAR_REF),342,y(SOLAR_REF),'#dce8f8','4 3');
    W.forEach((r,i)=>{dot(plot,x(r.ew),y(r.core),color.blue,2);dot(plot,x(r.ew),y(r.fit),color.gold,2.4);if(i%2&&Math.abs(offset)>.001)dot(plot,x(r.ew),y(r.fit-offset),color.pink,2.4)});
  }
  sb.addEventListener('input',solar);$('fitSolar').onclick=()=>{sb.value=fitS;sb.dispatchEvent(new Event('input',{bubbles:true}))};$('resetSolar').onclick=()=>{sb.value=0;sb.dispatchEvent(new Event('input',{bubbles:true}))};solar();
  const spec=$('firasSpectrum'),{x,y}=axes(spec,{xr:[0,660],yr:[0,400],xt:[0,100,200,300,400,500,600],yt:[0,100,200,300,400],xlabel:'Frecuencia (GHz)',ylabel:'Intensidad (MJy/sr)',height:162});
  svgEl(spec,'polyline',{points:F.map(r=>x(r.ghz)+','+y(r.intensity)).join(' '),fill:'none',stroke:color.blue,'stroke-width':1.4});
  F.forEach(r=>dot(spec,x(r.ghz),y(r.intensity),color.gold,2.2));
  const gb=$('galacticFraction'),fitF=firasFraction(F),baseF=firasScore(F);
  function firas(){
    const fraction=Number(gb.value)/100,score=firasScore(F,fraction);
    show('firasBase',fmt(baseF.holdout,4)+' σ');show('firasAfter',fmt(score.holdout,4)+' σ');
    $('firasFitInfo').textContent='Ajuste aprendido: '+fmt(fitF*100,3)+' %. RMS en ajuste: '+fmt(score.train,4)+' σ. Reserva: '+fmt(score.holdout,4)+' σ.';
    const plot=$('firasResidual'),max=Math.max(4,Math.ceil(Math.max(...F.map(r=>Math.abs((r.residual-fraction*r.galaxy)/r.sigma))))),a=axes(plot,{xr:[0,660],yr:[-max,max],xt:[0,100,200,300,400,500,600],yt:[-max,0,max],xlabel:'Frecuencia (GHz)',ylabel:'Residuo / σ de canal',height:205});
    svgEl(plot,'rect',{x:42,y:a.y(1),width:300,height:a.y(-1)-a.y(1),fill:'#314a58',opacity:.65});
    line(plot,42,a.y(0),342,a.y(0),'#dce8f8','3 3');
    F.forEach((r,i)=>{dot(plot,a.x(r.ghz),a.y(r.residual/r.sigma),i%2?color.gold:color.blue);if(i%2&&Math.abs(fraction)>1e-8)dot(plot,a.x(r.ghz),a.y((r.residual-fraction*r.galaxy)/r.sigma),color.pink)});
  }
  gb.addEventListener('input',firas);$('fitFiras').onclick=()=>{gb.value=fitF*100;gb.dispatchEvent(new Event('input',{bubbles:true}))};$('resetFiras').onclick=()=>{gb.value=0;gb.dispatchEvent(new Event('input',{bubbles:true}))};firas();
}
init().catch(e=>{$('dataStatus').textContent='No se pudieron cargar o validar los datos: '+e.message;document.querySelectorAll('#fitSolar,#resetSolar,#fitFiras,#resetFiras,#solarBias,#galacticFraction').forEach(e=>e.disabled=true)});
