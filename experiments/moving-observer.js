import {defaults,eye,simulate,paintGalaxy} from '../models/moving-observer.js';
import {downloadJSON} from '../lib/runtime.js';

const $=id=>document.getElementById(id);
const modes=[...document.querySelectorAll('[data-mode]')];
const initial={...defaults,speed:.22,rotation:.14};
let p={...initial},mode=1,paused=false,dirty=true,last=performance.now();
const controls=[
  ['height','Amplitud vertical',0,8,.5],['radius','Radio orbital',8,30,.5],
  ['zoom','Zoom',.5,2,.1],['speed','Órbita (rad/s)',0,1,.01],
  ['rotation','Giro (rad/s)',-1,1,.01],['arms','Brazos',1,8,1]
];
for(const [id,title,min,max,step] of controls){
  const label=document.createElement('label');
  label.innerHTML=title+'<output id="out-'+id+'"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">';
  $('sliders').append(label);
  $(id).oninput=()=>{p[id]=Number($(id).value);sync()};
}
function sync(){
  dirty=true;
  modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  $('pause').disabled=!mode;
  $('pause').textContent=paused?'Continuar':'Pausa';
  for(const [id] of controls){
    $(id).value=p[id];
    $('out-'+id).textContent=$(id).value;
  }
}
function select(n){mode=n;paused=false;sync()}
modes.forEach((b,i)=>b.onclick=()=>select(i));
$('pause').onclick=()=>{paused=!paused;sync()};
$('reset').onclick=()=>{p={...initial};select(1)};
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='INPUT')return;
  const k=e.key.toLowerCase();
  if(k==='o'||k==='g')select(mode^(k==='o'?1:2));
  else if(k==='r')$('reset').click();
  else if(['arrowup','arrowdown','+','-'].includes(k)){
    const el=$(k.startsWith('arrow')?'height':'zoom');
    if(k==='arrowup'||k==='+')el.stepUp();else el.stepDown();
    el.oninput();
  }else return;
  e.preventDefault();
});

function surface(canvas,resize=true){
  if(resize){
    const scale=Math.min(2,window.devicePixelRatio||1,640/Math.max(1,canvas.clientWidth));
    const w=Math.round(canvas.clientWidth*scale),h=Math.round(canvas.clientHeight*scale);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  }
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.fillStyle='#070d1b';ctx.fillRect(0,0,w,h);
  return {ctx,w,h};
}
function dot(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function reference(canvas,axis){
  const {ctx:c,w,h}=surface(canvas);
  const k=Math.min(w/(2*p.radius+4),h/(axis===1?2*p.radius+7:30));
  const xy=q=>[w/2+k*q[0],h*.56-k*q[axis]];
  c.strokeStyle='#327b80';c.beginPath();
  for(let i=0;i<=240;i++)c.lineTo(...xy(eye(p,i*Math.PI/120)));
  c.stroke();
  const marker=xy(eye(p));
  c.beginPath();c.moveTo(...marker);c.lineTo(w/2,h*.56);c.strokeStyle='#334761';c.stroke();
  c.fillStyle='#93b8ff88';
  return {plot:(x,y,z)=>c.fillRect(w/2+k*x,h*.56-k*(axis===1?y:z),1.25,1.25),
    finish:()=>{dot(c,w/2,h*.56,3,'#ffcb71');dot(c,...marker,Math.max(4,w*.013),'#64f8cb')}};
}
function draw(capture=false){
  const canvas=capture?document.createElement('canvas'):$('sky');
  if(capture)canvas.width=canvas.height=900;
  const {ctx:c,w,h}=surface(canvas,!capture);
  const refs=capture?[]:[reference($('topView'),1),reference($('side'),2)];
  if(!w||!h)return canvas;
  const [warm,blue]=simulate(w,h,p,capture?null:(x,y,z)=>{
    for(const ref of refs)ref.plot(x,y,z);
  });
  const image=c.createImageData(w,h);
  paintGalaxy(image,warm,blue);
  c.putImageData(image,0,0);
  refs.forEach(r=>r.finish());
  if(!capture){
    $('reading').textContent='Z = '+eye(p)[2].toFixed(2)+'  ·  '+(Math.atan2(eye(p)[2],p.radius)*180/Math.PI).toFixed(1)+'°';
  }
  return canvas;
}
$('png').onclick=()=>{
  const link=document.createElement('a');
  link.href=draw(true).toDataURL();link.download='M025.png';link.click();
};
$('json').onclick=()=>downloadJSON({model:'M025',version:globalThis.labVersions['M025'],seed:42,mode,paused,params:p},'M025.json');
$('send').onclick=()=>{
  try{
    sessionStorage.setItem('lab.M025',draw(true).toDataURL());
    location.href='../analysis/?source=M025';
  }catch{alert('No se pudo transferir la imagen. Guarda el PNG y ábrelo en el analizador.')}
};
function frame(now){
  if(now-last<33){requestAnimationFrame(frame);return}
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(mode&&!paused){
    if(mode&1)p.orbit+=dt*p.speed;
    if(mode&2)p.spin+=dt*p.rotation;
    dirty=true;
  }
  if(dirty){draw();dirty=false}
  requestAnimationFrame(frame);
}
window.addEventListener('resize',()=>{dirty=true});
sync();requestAnimationFrame(frame);
