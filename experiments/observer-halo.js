import {defaults,sample,exposure} from '../models/observer-halo.js';
const $=id=>document.getElementById(id);
const buttons=[...$('modes').querySelectorAll('button')];
let p={...defaults,progress:.55,speed:1},playing=true,last=performance.now(),mode=0;
const fields=[['progress','Exposición',0,1,.001],['turns','Vueltas',0,8,.25],['radius','Radio orbital',0,1.9,.05],
 ['advance','Avance',0,20,.5],['width','Anchura del halo',.5,2,.1],['memory','Memoria',0,1,.01],['speed','Velocidad',.25,4,.25]];
for(const [id,title,min,max,step] of fields){
  const label=document.createElement('label');
  label.innerHTML=title+'<output id="v'+id+'"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'">';
  $('controls').append(label);
  $(id).oninput=()=>{
    p[id]=+$(id).value;
    if(id==='progress')playing=false;
    if(['advance','radius','turns'].includes(id)&&!p.track)mode=-1;
    draw();
  };
}
const sprite=document.createElement('canvas');
sprite.width=sprite.height=128;
const brush=sprite.getContext('2d'),glow=brush.createRadialGradient(64,64,0,64,64,64);
for(const [r,color] of [[0,'rgba(177,235,255,.55)'],[.11,'rgba(60,160,255,.27)'],[.32,'rgba(32,85,219,.1)'],[1,'rgba(38,40,164,0)']])glow.addColorStop(r,color);
brush.fillStyle=glow;brush.fillRect(0,0,128,128);
function clear(id){
  const c=$(id).getContext('2d');
  c.fillStyle='#04091a';c.fillRect(0,0,c.canvas.width,c.canvas.height);
  return c;
}
function ball(c,x,y,r,color='#ffb644'){
  const g=c.createRadialGradient(x-r*.3,y-r*.35,0,x,y,r);
  g.addColorStop(0,'white');g.addColorStop(.65,color);g.addColorStop(1,'#995129');
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function renderHalo(overlay){
  const c=clear('halo'),r=36*p.width;
  c.save();c.globalCompositeOperation='lighter';
  exposure(p,({u,v},weight)=>{
    c.globalAlpha=weight;
    c.drawImage(sprite,400+800*u-r,400-800*v-r,2*r,2*r);
  });
  c.restore();
  const q=sample(p,p.progress);
  if(overlay)ball(c,400+800*q.u,400-800*q.v,40/q.d);
}
function draw(){
  renderHalo($('show').checked);
  const c=clear('real'),q=sample(p,p.progress);
  const map=({x,y,d})=>[420-d*14+22*x,221+d*2-48*y-12*x];
  const [x,y]=map(q);
  c.lineWidth=2;
  for(const [limit,color] of [[1,'#293654'],[p.progress,'#4fc4bc']]){
    c.strokeStyle=color;c.beginPath();
    for(let i=0;i<=400;i++)c.lineTo(...map(sample(p,limit*i/400)));
    c.stroke();
  }
  c.strokeStyle='#c0995c';c.setLineDash([6,6]);c.beginPath();c.moveTo(x,y);c.lineTo(420,221);c.stroke();c.setLineDash([]);
  ball(c,420,221,15);ball(c,x,y,10,'#53ffcf');
  const a=clear('instant');
  a.strokeStyle='#263a56';a.beginPath();a.moveTo(20,215);a.lineTo(480,215);a.moveTo(250,40);a.lineTo(250,390);a.stroke();
  ball(a,250+350*q.u,215-350*q.v,Math.max(4,48/q.d));
  $('read').textContent='d = '+q.d.toFixed(2)+'   /   '+Math.round(p.progress*100)+' %';
  $('play').textContent=playing?'Pausa':p.progress>=1?'Repetir':'Continuar';
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
  for(const [id] of fields){
    $(id).value=p[id];
    $('v'+id).textContent=id==='progress'?Math.round(p.progress*100)+' %':id==='memory'&&!p.memory?'Infinita':$(id).value;
  }
  $('note').textContent=p.track?'La cámara sigue a la esfera. Comprueba cómo su centro permanece fijo en el sensor.':
    !p.radius||(!p.turns&&!p.advance)?'La imagen permanece en el mismo sitio. La exposición aumenta su brillo.':
    !p.turns?'Sin giro, la aproximación produce una estela recta.':
    !p.advance?'La distancia permanece constante. Cada vuelta vuelve a iluminar el mismo círculo.':
    'La cámara conserva su orientación. Al acercarse el observador, cada vuelta deja un arco más abierto.';
}
buttons.forEach((b,i)=>b.onclick=()=>{
  mode=i;p={...p,turns:i===3?0:4,radius:1.6,advance:i===3||i===1?0:20,track:i===2?1:0};
  draw();
});
$('play').onclick=()=>{if(p.progress>=1)p.progress=0;playing=!playing;draw()};
$('restart').onclick=()=>{p.progress=0;playing=true;draw()};
$('end').onclick=()=>{p.progress=1;p.memory=0;playing=false;draw()};
$('show').onchange=draw;
function capture(){renderHalo(false);const data=$('halo').toDataURL();draw();return data}
$('png').onclick=()=>{const a=document.createElement('a');a.href=capture();a.download='M026.png';a.click()};
$('send').onclick=()=>{
  try{sessionStorage.setItem('lab.M026',capture());location.href='../analysis/?source=M026'}
  catch{alert('Guarda el PNG para abrirlo manualmente en el analizador.')}
};
function frame(now){
  const delta=now-last;
  if(delta>=32){
    last=now;
    if(playing){
      p.progress=Math.min(1,p.progress+Math.min(delta,100)*p.speed/24000);
      if(p.progress===1)playing=false;
      draw();
    }
  }
  requestAnimationFrame(frame);
}
draw();requestAnimationFrame(frame);
