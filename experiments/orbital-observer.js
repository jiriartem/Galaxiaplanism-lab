import {apparentPosition,retrogradeTrack,haloParticles} from '../models/orbital-observer.js';
const $=id=>document.getElementById(id);
const known=[
{name:'Mercurio',distance:.387,diameter:4879,period:87.97,color:'#b7a99a',kind:'rocky'},
{name:'Venus',distance:.723,diameter:12104,period:224.70,color:'#e6bd77',kind:'rocky'},
{name:'Tierra',distance:1,diameter:12742,period:365.256,color:'#4b9de4',kind:'earth'},
{name:'Marte',distance:1.524,diameter:6779,period:686.98,color:'#d97655',kind:'rocky'},
{name:'Júpiter',distance:5.203,diameter:139820,period:4332.6,color:'#d6a77a',kind:'jupiter'},
{name:'Saturno',distance:9.537,diameter:116460,period:10759,color:'#d9c38b',kind:'saturn'},
{name:'Urano',distance:19.19,diameter:50724,period:30688,color:'#91c9ce',kind:'ice'},
{name:'Neptuno',distance:30.07,diameter:49244,period:60182,color:'#526fe0',kind:'ice'}
];
const imagined=[
{name:'Boreal-38',distance:38,diameter:52000,period:85500,color:'#88cbd2',kind:'ice',arms:3,planes:4,inclination:22},
{name:'Umbral-64',distance:64,diameter:78000,period:187000,color:'#b59ae0',kind:'ice',arms:5,planes:6,inclination:48},
{name:'Senda-120',distance:120,diameter:64000,period:480000,color:'#e2a883',kind:'ice',arms:2,planes:3,inclination:72}
];
let obj=known[5],p={distance:obj.distance,inclination:24,arms:3,planes:3,starSize:1.6,window:1,phase:0},clock=0;
const fields=[['distance','Distancia (UA)',.38,200,.1],['inclination','Inclinación compartida',0,180,1],['arms','Brazos',1,8,1],['planes','Planos',1,8,1],['starSize','Tamaño de partículas',.5,4,.1],['window','Ventana temporal',.1,3,.1]];
for(const [id,title,min,max,step] of fields){const label=document.createElement('label');label.textContent=title;const out=document.createElement('output'),input=document.createElement('input');Object.assign(input,{type:'range',id,min,max,step});label.append(out,input);$('controls').append(label);input.oninput=()=>{p[id]=+input.value;if(id==='distance')obj={...obj,distance:p.distance,name:'Objeto hipotético'};draw()};}
function select(o){$('note').textContent='';obj={...o};p.distance=o.distance;if(o.arms)p.arms=o.arms;if(o.planes)p.planes=o.planes;if(o.inclination)p.inclination=o.inclination;draw();}
for(const o of known){const b=document.createElement('button');b.textContent=o.name;b.onclick=()=>select(o);$('favorites').append(b);}
function random(){const o=imagined[Math.floor(Math.random()*imagined.length)];select(o);$('note').textContent=o.name+' · objeto inventado: sus parámetros son una propuesta de exploración, no un candidato observado.'}
$('random').onclick=random;
$('controlsToggle').onclick=()=>{const c=$('controls'),open=c.hidden;c.hidden=!open;$('controlsToggle').setAttribute('aria-expanded',String(open));$('controlsToggle').textContent=open?'Ocultar controles':'Mostrar controles'};
function clear(id){const c=$(id),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.fillStyle='#050b19';x.fillRect(0,0,c.width,c.height);return x}
function sphere(c,x,y,r,color,kind){
 const g=c.createRadialGradient(x-r*.35,y-r*.4,Math.max(1,r*.03),x,y,r);g.addColorStop(0,'#fff7dd');g.addColorStop(.24,color);g.addColorStop(1,'#111a35');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();if(kind==='jupiter'||kind==='saturn'){for(let i=-3;i<=3;i++){c.fillStyle=i%2?'rgba(246,222,184,.22)':'rgba(81,54,49,.20)';c.fillRect(x-r,y+i*r*.22,x+r*2,Math.max(1,r*.09));}}c.restore();
 if(kind==='saturn'){c.strokeStyle='rgba(232,208,156,.72)';c.lineWidth=Math.max(2,r*.18);c.beginPath();c.ellipse(x,y,r*1.72,r*.47,-.22,0,Math.PI*2);c.stroke();}
}
function drawSky(){
 const c=clear('ecliptic'),w=c.canvas.width,h=c.canvas.height;
 const count=750,days=365.256*Math.min(3,Math.max(1,p.window));
 const track=retrogradeTrack(Math.max(.39,obj.distance),days,count,p.phase);
 const angles=track.map(q=>q.longitude),unwrapped=[angles[0]];
 for(let i=1;i<angles.length;i++){let d=angles[i]-angles[i-1];while(d>Math.PI)d-=2*Math.PI;while(d< -Math.PI)d+=2*Math.PI;unwrapped.push(unwrapped[i-1]+d);}
 const low=Math.min(...unwrapped),high=Math.max(...unwrapped),span=Math.max(.00001,high-low);
 const baseline=h*.52,verticalScale=h*.64/span;
 const xAt=i=>30+i/count*(w-60), yAt=i=>baseline-(unwrapped[i]-(low+high)/2)*verticalScale;
 c.strokeStyle='#263a56';c.lineWidth=1;c.beginPath();c.moveTo(28,baseline);c.lineTo(w-24,baseline);c.stroke();
 c.fillStyle='#f0c55e';c.beginPath();c.arc(36,baseline,7,0,Math.PI*2);c.fill();
 c.fillStyle='#cbd8e9';c.font='15px system-ui';c.fillText('Eclíptica · tiempo →',52,baseline+24);
 c.strokeStyle='#60d8cb';c.lineWidth=3;c.beginPath();
 track.forEach((q,i)=>{const x=xAt(i),y=yAt(i);i?c.lineTo(x,y):c.moveTo(x,y)});c.stroke();
 const reversals=[];
 for(let i=2;i<count;i++){const before=unwrapped[i-1]-unwrapped[i-2],after=unwrapped[i]-unwrapped[i-1];if(before*after<0)reversals.push(i);}
 for(const i of reversals){
  const x=xAt(i),y=yAt(i);c.fillStyle='#ff8da8';c.beginPath();c.arc(x,y,6,0,Math.PI*2);c.fill();
  const after=unwrapped[i]-unwrapped[i-1],dir=after>0?1:-1;c.strokeStyle='#ff8da8';c.lineWidth=2;c.beginPath();c.moveTo(x-12,y-dir*11);c.lineTo(x+12,y+dir*11);c.stroke();
  c.fillStyle='#ffd2dd';c.font='12px system-ui';c.fillText('↶ cambio aparente',Math.min(w-155,x+8),Math.max(18,y-10));
 }
 const q=track[Math.floor(clock%count)],diamArcsec=206265*obj.diameter/(1.496e8*q.distance);
 c.fillStyle='#b9c9df';c.font='13px system-ui';c.fillText('Escala vertical ampliada ×'+Math.max(1,verticalScale/60).toFixed(1),w-220,24);
 $('read').textContent=obj.name+' · '+q.distance.toFixed(1)+' UA · '+diamArcsec.toFixed(2)+'″ · '+reversals.length+' inversiones';
}
function drawLens(){
 const c=clear('lens'),w=c.canvas.width,h=c.canvas.height,x=w*.5,y=h*.49,r=Math.min(w,h)*(obj.distance<2?.205:.145),glow=c.createRadialGradient(x,y,r*.2,x,y,r*2.7);glow.addColorStop(0,obj.color+'bb');glow.addColorStop(1,'transparent');c.fillStyle=glow;c.beginPath();c.arc(x,y,r*2.7,0,Math.PI*2);c.fill();sphere(c,x,y,r,obj.color,obj.kind);
 c.fillStyle='#b9c9df';c.font='15px system-ui';c.fillText(obj.name,18,h-46);c.fillText('diámetro angular ≈ '+(206265*obj.diameter/(1.496e8*Math.max(.2,obj.distance))).toFixed(2)+'″',18,h-22);
}
function drawHalo(){
 const c=clear('halo'),w=c.canvas.width,h=c.canvas.height,particles=haloParticles(p,3600,13);c.save();c.translate(w/2,h/2);const scale=Math.min(w,h)*.41,inc=p.inclination*Math.PI/180;
 const colors=['#73d3ed','#e6a3d8','#dfbd75','#9fe2b5','#b4a1f2','#f09778','#91b2f3','#e5e3a0'];
 c.globalCompositeOperation='lighter';for(const q of particles){const yy=q.y*Math.cos(inc)-q.z*Math.sin(inc),zz=q.y*Math.sin(inc)+q.z*Math.cos(inc),perspective=1+zz*.23,x=q.x*scale*perspective,y=yy*scale*perspective;c.globalAlpha=q.alpha*.62;c.fillStyle=colors[q.arm%colors.length];c.beginPath();c.arc(x,y,Math.max(.5,q.size),0,Math.PI*2);c.fill();}
 c.globalAlpha=1;const g=c.createRadialGradient(0,0,1,0,0,42);g.addColorStop(0,'#04050b');g.addColorStop(.65,'#111727');g.addColorStop(1,'rgba(100,125,170,.25)');c.fillStyle=g;c.beginPath();c.arc(0,0,42,0,Math.PI*2);c.fill();c.restore();
 c.fillStyle='#b9c9df';c.font='14px system-ui';c.fillText(p.arms+' brazos · '+p.planes+' planos · inclinación '+Math.round(p.inclination)+'°',18,h-20);
}
function draw(){for(const [id] of fields){const input=$(id);input.value=p[id];input.previousSibling.textContent=(id==='distance'?p[id].toFixed(1):id==='inclination'?Math.round(p[id])+'°':p[id])}drawSky();drawLens();drawHalo();if(!$('note').textContent)$('note').textContent=obj.distance>30?'Las flechas marcan inversiones del movimiento aparente; el trazado se amplía automáticamente para que el vaivén se distinga.':'Las órbitas interiores y exteriores se ven a la misma escala esquemática; activa un objeto lejano para observar la inversión aparente.';}
draw();setInterval(()=>{clock=(clock+2)%750;drawSky()},90);
