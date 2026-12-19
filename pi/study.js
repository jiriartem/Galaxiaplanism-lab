import {trajectory} from '../lib/pi-study.js';
import {downloadJSON} from '../lib/runtime.js';
import {machine} from '../lib/state-machine.js';
const $=id=>document.getElementById(id),keys=['n','seconds','turns','headingError','geometry'];let data;
const sm=machine('idle',{idle:['running'],running:['done','error'],done:['running'],error:['running']},s=>{$('run').disabled=s==='running';$('save').disabled=s!=='done';$('status').dataset.state=s});
function run(){sm.go('running');data=null;try{const p=Object.fromEntries(keys.map(k=>[k,$(k).valueAsNumber]));if(keys.some(k=>!Number.isFinite(p[k])||!$(k).validity.valid))throw Error('Revisa los parámetros');const a=trajectory(p);if(Object.values(a).flat().some(v=>!Number.isFinite(v)))throw Error('Resultado no finito');data={parameters:p,result:a,reference:'NIST DLMF 4.24',model:'straight-ray angular sensitivity',assessment:'pending'};animate(a,p);$('result').textContent='π aproximado: '+a.p.toPrecision(15)+'\nError angular (rad): '+a.delta.toExponential(6)+'\nDistancia (m): '+a.d.toExponential(6)+'\nSeparación final (m): '+a.separation.toExponential(6)+'\nCota error π: '+a.bound.toExponential(6);sm.go('done');$('status').textContent='Cálculo completado'}catch(e){sm.go('error');$('status').textContent='Error: '+e.message;$('result').textContent='';$('plot').getContext('2d').clearRect(0,0,480,480)}}
let frame=0,active=null,progress=0,playing=false,started=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(t){if(!active)return;const {a,p}=active,ctx=$('plot').getContext('2d'),x=240,y=220,r=150,delta=a.delta*t,base=-Math.PI/2;
ctx.fillStyle='#132030';ctx.fillRect(0,0,480,480);
ctx.strokeStyle='#40576b';ctx.lineWidth=1;for(const rr of [50,100,150]){ctx.beginPath();ctx.arc(x,y,rr,0,2*Math.PI);ctx.stroke()}
for(let i=0;i<36;i++){const q=i*Math.PI/18;ctx.beginPath();ctx.moveTo(x+150*Math.cos(q),y+150*Math.sin(q));ctx.lineTo(x+160*Math.cos(q),y+160*Math.sin(q));ctx.stroke()}
ctx.font='bold 20px system-ui';ctx.textAlign='center';ctx.fillStyle='#e5edf5';for(const [s,xx,yy] of [['N',240,43],['S',240,405],['O',54,227],['E',426,227]])ctx.fillText(s,xx,yy);
function arrow(q,col,len){ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=5;const xx=x+len*Math.cos(q),yy=y+len*Math.sin(q);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-19*Math.cos(q-.45),yy-19*Math.sin(q-.45));ctx.lineTo(xx-19*Math.cos(q+.45),yy-19*Math.sin(q+.45));ctx.closePath();ctx.fill()}
ctx.strokeStyle='#efad55';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,112,base,base-delta,delta>0);ctx.stroke();arrow(base,'#78b8ef',145);arrow(base-delta,'#efad55',130);
ctx.fillStyle='#e5edf5';ctx.font='16px system-ui';ctx.fillText('πₙ = '+a.p.toFixed(8)+'  ·  n = '+p.n,240,430);ctx.fillStyle='#efad55';ctx.font='bold 22px system-ui';ctx.fillText('Deriva: '+(delta*180/Math.PI).toFixed(1)+'°',240,459);
$('driftProgress').value=String(Math.round(t*1000));$('driftCaption').textContent=t>.98&&Math.abs(Math.cos(a.delta)+1)<.05?'¡Recalculando ruta!': 'Acumulación: '+Math.round(t*100)+' %';
}
function tick(now){if(!playing)return;if(!started)started=now-progress*6500;progress=Math.min(1,(now-started)/6500);draw(progress);if(progress<1)frame=requestAnimationFrame(tick);else{playing=false;$('driftPlay').textContent='Repetir animación'}}
function pause(){playing=false;cancelAnimationFrame(frame);$('driftPlay').textContent='Reproducir'}
function animate(a,p){pause();active={a,p};progress=reduced?1:0;started=0;draw(progress);if(!reduced){playing=true;$('driftPlay').textContent='Pausar';frame=requestAnimationFrame(tick)}}
$('driftPlay').onclick=()=>{if(!active)return;if(playing){pause();return}if(progress>=1)progress=0;started=0;playing=true;$('driftPlay').textContent='Pausar';frame=requestAnimationFrame(tick)};
$('driftProgress').oninput=()=>{pause();progress=+$('driftProgress').value/1000;draw(progress)};
$('run').onclick=run;$('save').onclick=()=>{try{if(data)downloadJSON(data,'pi-study.json')}catch(e){$('status').textContent='Error de exportación: '+e.message}};run();
