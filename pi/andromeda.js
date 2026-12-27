import {bresenham} from '../lib/bresenham.js?v=2';
const $=id=>document.getElementById('mission'+id), val=id=>Number($(id).value), colors=['#69baff','#efbf5e','#f28bb9'], names=['Recta','Bresenham','Senos, cosenos y π'], jokes=['👽 Los extraterrestres tampoco saben dónde está Andrómeda.','🪨 No hay nadie a quien preguntar.','🛸 Hotel cerrado: la reserva era para otra galaxia.'];const titles=['Planeta habitado','Planeta deshabitado','Complejo turístico abandonado'],icons=['<circle cx="50" cy="60" r="30" fill="#659e87"/><ellipse cx="50" cy="43" rx="20" ry="23" fill="#b5e3a1"/><ellipse cx="40" cy="40" rx="7" ry="10" transform="rotate(-25 40 40)" fill="#142137"/><ellipse cx="60" cy="40" rx="7" ry="10" transform="rotate(25 60 40)" fill="#142137"/><path d="M44 56Q50 61 56 56" stroke="#142137" stroke-width="2" fill="none"/><path d="M50 20V10" stroke="#b5e3a1" stroke-width="3"/><circle cx="50" cy="8" r="4" fill="#b5e3a1"/>','<circle cx="50" cy="55" r="33" fill="#c6a37e"/><g fill="#a8886b"><circle cx="35" cy="41" r="10"/><circle cx="66" cy="65" r="12"/><circle cx="60" cy="34" r="5"/></g><path d="M45 75V35" stroke="#e9e9df" stroke-width="2"/><path d="M45 35H77V51H45Z" fill="#e8e4d7"/><text x="61" y="46" font-size="8" fill="#342b23" text-anchor="middle">NADIE</text>','<circle cx="50" cy="57" r="29" fill="#977da9"/><ellipse cx="50" cy="57" rx="45" ry="9" stroke="#dbb7df" stroke-width="5" fill="none" transform="rotate(-20 50 57)"/><rect x="28" y="29" width="44" height="25" rx="3" fill="#eee5cd"/><g font-size="8" fill="#342b23" text-anchor="middle"><text x="50" y="39">HOTEL</text><text x="50" y="49">CERRADO</text></g>'];let progress=1, animation=0;
function draw(){const n=val('Terms'),p=$('Leibniz').checked?4*Array.from({length:n},(_,i)=>(i%2?-1:1)/(2*i+1)).reduce((a,b)=>a+b,0):Number(Math.PI.toFixed(val('Digits'))),ep=p/Math.PI-1,ec=val('Error')/100,f=progress*val('Speed')/100*(1+ec),res=val('Resolution'),mode=$('Mode').value,angle=Math.atan2(3,4)+val('Heading')*Math.PI/180,base=angle-Math.PI/4,sweep=Math.PI/2+2*Math.PI*val('Loops'),rad=10/Math.sqrt(2),target=mode==='horizontal'?[10,0]:mode==='vertical'?[0,10]:[8,6],heading=Math.atan2(target[1],target[0])+val('Heading')*Math.PI/180;
const line=t=>[10*t*Math.cos(heading),10*t*Math.sin(heading)],arc=(t,g)=>mode==='compare'?[rad*(Math.sin(base+sweep*t*g)-Math.sin(base)),rad*(Math.cos(base)-Math.cos(base+sweep*t*g))]:line(t);
const verts=Array.from({length:Math.max(64,64*(val('Loops')+1))},(_,i)=>arc(f*i/(Math.max(64,64*(val('Loops')+1))-1),1).map(v=>Math.round(v*res)));const raster=verts.slice(1).flatMap((q,i)=>bresenham(...verts[i],...q)).map(q=>q.map(v=>v/res));const paths=[[[0,0],line(f)],raster,Array.from({length:801},(_,i)=>arc(f*i/800,p/Math.PI))],ends=paths.map(q=>q[q.length-1]),dist=q=>Math.hypot(q[0]-target[0],q[1]-target[1])*val('Distance')/10;
function plot(canvas,zoom){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.fillStyle='#101b2c';ctx.fillRect(0,0,w,h);
 ctx.strokeStyle='#263a50';
 for(let i=0;i<w;i+=20){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,h);ctx.stroke()}
 for(let i=0;i<h;i+=20){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(w,i);ctx.stroke()}
 if(!zoom){
  const origin={x:54,y:h*.56},end={x:w-172,y:h*.56},box={x:w-145,y:27,w:125,h:91};
  const angle=Math.atan2(end.y-origin.y,end.x-origin.x);
  ctx.strokeStyle='#91b6d4';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(end.x,end.y);ctx.stroke();
  function arrowHead(x,y,angle,color,size){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-size*Math.cos(angle-.48),y-size*Math.sin(angle-.48));ctx.lineTo(x-size*Math.cos(angle+.48),y-size*Math.sin(angle+.48));ctx.closePath();ctx.fill()}
  arrowHead(end.x,end.y,angle,'#91b6d4',9);
  ctx.fillStyle='#f2f6fb';ctx.beginPath();ctx.arc(origin.x,origin.y,5,0,Math.PI*2);ctx.fill();
  ctx.font='13px sans-serif';ctx.fillStyle='#e2e8f0';ctx.textAlign='left';ctx.fillText('Vía Láctea',origin.x,origin.y+23);
  ctx.strokeStyle='#b8d5fa';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(end.x,end.y,8,0,Math.PI*2);ctx.stroke();
  ctx.fillStyle='#b8d5fa';ctx.beginPath();ctx.arc(end.x,end.y,3,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#cbd5e1';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('destino lejano',end.x,end.y+22);
  const cx=box.x+box.w/2,cy=box.y+box.h/2,tipX=cx-35,tipY=cy+25,callAngle=Math.atan2(tipY-end.y,tipX-end.x);
  ctx.strokeStyle='#e5b866';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(end.x+7,end.y-3);ctx.lineTo(tipX,tipY);ctx.stroke();
  arrowHead(tipX,tipY,callAngle,'#e5b866',8);
  ctx.fillStyle='#142137';ctx.strokeStyle='#59748e';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(box.x,box.y,box.w,box.h,12);ctx.fill();ctx.stroke();
  ctx.save();ctx.beginPath();ctx.arc(cx,cy-7,29,0,Math.PI*2);ctx.clip();
  ctx.fillStyle='#182a42';ctx.fillRect(cx-30,cy-37,60,60);
  ctx.strokeStyle='#b9d4ef';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy-7,21-i*5,9-i*2,-.55,0,Math.PI*2);ctx.stroke()}
  ctx.fillStyle='#fff0c2';ctx.beginPath();ctx.arc(cx,cy-7,4,0,Math.PI*2);ctx.fill();
  ctx.restore();
  ctx.fillStyle='#e2e8f0';ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText('Andrómeda · zoom',cx,box.y+box.h-8);
  ctx.fillStyle='#9fb0c4';ctx.font='10px sans-serif';ctx.fillText('esquema, no a escala',w/2,h-14);
  return;
 }
 const scale=Math.min(val('Magnify')*20,Math.min(w,h)*.42/Math.max(.1,...ends.map(q=>Math.hypot(q[0]-target[0],q[1]-target[1])))),center=target,xy=q=>[w/2+(q[0]-center[0])*scale,h/2-(q[1]-center[1])*scale];
 function mark(q,col,label,r=6){const [x,y]=xy(q);ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.font='16px sans-serif';ctx.fillText(label,x+10,y-10)}
 mark(target,'#a9e4b7',$('Distance').selectedOptions[0].text);
 paths.forEach((path,i)=>{ctx.strokeStyle=colors[i];ctx.lineWidth=2;ctx.beginPath();[target,ends[i]].forEach((q,j)=>{const [x,y]=xy(q);j?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();mark(ends[i],colors[i],String.fromCharCode(65+i),5+i*2)});
}
plot($('Sky'),false);plot($('Zoom'),true);$('Results').replaceChildren(...ends.map((q,i)=>{const e=document.createElement('div');e.className='mission-result';const arrived=dist(q)<1;const art=arrived?'<ellipse cx="50" cy="50" rx="34" ry="13" fill="#b9d4ef" transform="rotate(-30 50 50)"/><path d="M35 50l12 12 22-27" stroke="#79df9e" stroke-width="5" fill="none"/>':icons[i];e.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="9" fill="#142137"/><g fill="white"><circle cx="17" cy="18" r="1"/><circle cx="82" cy="24" r="1.5"/><circle cx="66" cy="9" r="1"/></g>'+art+'</svg><div><strong style="color:'+colors[i]+'">'+String.fromCharCode(65+i)+' · '+names[i]+'</strong><strong>'+(progress<1?'En viaje…':arrived?'¡Destino alcanzado!':titles[i])+'</strong>'+(progress<1||arrived?'':jokes[i].replace(/^[^ ]+ /,''))+'<small>'+Math.round(dist(q)).toLocaleString('es-ES')+' años luz del destino</small></div>';return e}));$('Math').textContent='π = '+p+'\nεπ = '+ep.toExponential(6)+'\nεc = '+ec.toExponential(6)+'\nεθ = '+(ep+ec+ep*ec).toExponential(6)+'\nPosiciones: '+JSON.stringify(ends);}
document.querySelectorAll('#andromeda input,#andromeda select').forEach(e=>e.addEventListener('input',draw));$('Play').onclick=()=>{cancelAnimationFrame(animation);let start=performance.now();function tick(t){progress=Math.min(1,(t-start)/4500);draw();if(progress<1)animation=requestAnimationFrame(tick)}animation=requestAnimationFrame(tick)};$('Finish').onclick=()=>{cancelAnimationFrame(animation);progress=1;draw()};$('Control').onclick=()=>{cancelAnimationFrame(animation);$('Digits').value=15;$('Leibniz').checked=false;$('Error').value=0;$('Heading').value=0;$('Speed').value=100;$('Loops').value=0;progress=1;draw()};draw();
let page=0;const pages=[...document.querySelectorAll('[data-mission-page]')];function showPage(){pages.forEach((p,i)=>p.hidden=i!==page);$('Prev').disabled=page===0;$('Next').disabled=page===pages.length-1;$('PageNumber').textContent=(page+1)+' / '+pages.length;draw()}$('Prev').onclick=()=>{page=Math.max(0,page-1);showPage()};$('Next').onclick=()=>{page=Math.min(pages.length-1,page+1);showPage()};showPage();