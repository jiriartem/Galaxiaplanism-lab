import {DEFAULTS,traceError} from '../lib/vector-error.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=3)=>Math.abs(n)<.5*10**(-d)?'0':n.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d});
const signed=n=>Math.abs(n)<5e-10?'0':(n>0?'+':'−')+(Math.abs(n)<.0005?Math.abs(n).toExponential(2):fmt(Math.abs(n)));
const labels=['A','B','C'],colors=['#8bc5ff','#ffcb78','#f99bab'];
const norm=v=>Math.hypot(...v.slice(0,3));
function sEl(name,attrs={},text){
  const el=document.createElementNS('http://www.w3.org/2000/svg',name);
  Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
  if(text!==undefined)el.textContent=text;
  return el;
}
function drawSpace(vectors){
  const svg=$('space');svg.replaceChildren();
  const max=Math.max(...vectors.map(norm),.001),scale=108/max;
  // Isometric-style orthographic display, not a metric-preserving projection.
  const project=([x,y,z])=>[195+scale*(.8*x+.6*y),145+scale*(-.3*x+.4*y-.866*z)];
  const line=(a,b,color,width=1,dash='')=>svg.append(sEl('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:color,'stroke-width':width,'stroke-dasharray':dash}));
  const text=(x,y,t,fill='#bdcbdc',size=11,anchor='start')=>svg.append(sEl('text',{x,y,fill,'font-size':size,'text-anchor':anchor},t));
  text(8,15,'ESPACIO · proyección 3D','#dce8f8',12);
  const amax=max*1.03, o=project([0,0,0]);
  for(let i=-2;i<=2;i++){
    const f=i*amax/2;
    line(project([-amax,f,0]),project([amax,f,0]),'#29394d');
    line(project([f,-amax,0]),project([f,amax,0]),'#29394d');
  }
  for(let j=0;j<3;j++){
    const v=[0,0,0];v[j]=amax;
    const end=project(v);
    line(o,end,'#9bacc2',1.2);
    text(end[0]+7,end[1]+(j===2?-3:10),['X','Y','Z'][j],'#e1e9f4',12);
  }
  svg.append(sEl('circle',{cx:o[0],cy:o[1],r:3,fill:'#fff'}));
  text(o[0]+5,o[1]+15,'Observador','#dce8f8',10);
  const points=vectors.map(project);
  vectors.forEach((v,i)=>{
    const p=points[i],ground=project([v[0],v[1],0]);
    line(o,p,colors[i],1.2,'3 4');line(p,ground,colors[i],.8,'2 5');
  });
  const arrow=(a,b,color)=>{
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length<5)return;
    line(a,b,color,2.1);
    const ux=dx/length,uy=dy/length;
    svg.append(sEl('path',{d:'M '+b.join(' ')+' L '+[b[0]-8*ux+4*uy,b[1]-8*uy-4*ux].join(' ')+' L '+[b[0]-8*ux-4*uy,b[1]-8*uy+4*ux].join(' ')+' Z',fill:color}));
  };
  arrow(points[0],points[1],colors[1]);arrow(points[1],points[2],colors[2]);
  const groups=[];
  points.forEach((p,i)=>{
    // Ring sizes differ so coincident markers remain visible.
    svg.append(sEl('circle',{cx:p[0],cy:p[1],r:7+i*2.7,fill:'none',stroke:colors[i],'stroke-width':2.1}));
    const near=groups.find(g=>Math.hypot(g.p[0]-p[0],g.p[1]-p[1])<18);
    if(near)near.names.push(labels[i]);else groups.push({p,names:[labels[i]],i});
  });
  groups.forEach(g=>text(Math.min(378,Math.max(12,g.p[0]+13)),Math.max(27,g.p[1]-13),g.names.join(' · '),colors[g.i],13));
  // Local magnification preserves the projected direction, with an explicit scale.
  const dx=points[2][0]-points[1][0],dy=points[2][1]-points[1][1],gap=Math.hypot(dx,dy);
  const factor=gap>1e-8?Math.min(1e6,31/gap):1;
  svg.append(sEl('rect',{x:7,y:25,width:130,height:98,rx:7,fill:'#142237',stroke:'#45566f','stroke-width':.8}));
  text(14,39,'DETALLE B → C','#dce8f8',10);
  const mb=[72,79],mc=[72+dx*factor,79+dy*factor];
  line([32,79],[112,79],'#44556c',.7,'2 3');line([72,48],[72,110],'#44556c',.7,'2 3');
  arrow(mb,mc,colors[2]);
  svg.append(sEl('circle',{cx:mb[0],cy:mb[1],r:5,fill:'none',stroke:colors[1],'stroke-width':2}));
  svg.append(sEl('circle',{cx:mc[0],cy:mc[1],r:3,fill:colors[2]}));
  text(14,117,gap<=1e-8?'Coinciden en proyección':'Escala local ×'+fmt(factor,1),'#a6b8cf',10);
  text(8,252,'Escala de los ejes: '+fmt(amax,2)+' Gpc · proyección no métrica','#9aafc9',10);
}
function drawTime(vectors){
  const svg=$('timeline');svg.replaceChildren();
  const max=Math.max(...vectors.map(v=>-v[3]),.001)*1.08;
  const x=t=>32+326*(1+t/max);
  const add=(name,attrs,text)=>svg.append(sEl(name,attrs,text));
  add('text',{x:8,y:13,fill:'#dce8f8','font-size':12},'TIEMPO · emisión inferida');
  for(let i=0;i<3;i++){
    const y=30+20*i,px=x(vectors[i][3]);
    add('line',{x1:32,y1:y,x2:358,y2:y,stroke:'#394b65'});
    add('text',{x:12,y:y+4,fill:colors[i],'font-size':12},labels[i]);
    add('circle',{cx:px,cy:y,r:5,fill:colors[i]});
    const right=px<240;
    add('text',{x:px+(right?9:-9),y:y+4,fill:colors[i],'font-size':11,'text-anchor':right?'start':'end'},fmt(vectors[i][3],2)+' Gyr');
  }
  add('line',{x1:358,y1:23,x2:358,y2:81,stroke:'#dce8f8','stroke-dasharray':'3 3'});
  add('text',{x:32,y:100,fill:'#9aafc9','font-size':11},'Pasado');
  add('text',{x:358,y:100,fill:'#dce8f8','font-size':11,'text-anchor':'end'},'Hoy (0)');
}
function row(parent, name, vector, delta=false){
  const tr=document.createElement('tr');const th=document.createElement('th');th.scope='row';th.textContent=name;tr.append(th);
  vector.forEach(n=>{const td=document.createElement('td');td.textContent=delta?signed(n):fmt(n);tr.append(td);});parent.append(tr);
}
function render(){
  const p=Object.fromEntries(Object.keys(DEFAULTS).map(key=>[key,key==='model'?$(key).value:+$(key).value]));
  const r=traceError(p),vectors=[r.baseline,r.model,r.computed];
  $('obs').textContent='z = '+fmt(p.redshift,1);
  $('redshiftVal').value=fmt(p.redshift,1);$('extraVal').value=p.extra+'%';
  $('digitsVal').value=p.digits===9?'Doble precisión':p.digits+' · '+r.pi;
  $('resolutionVal').value=r.intervals||'No se utiliza';
  $('resolution').disabled=p.model==='static';
  ['xTurns','yTurns','zTurns'].forEach(k=>$(k+'Val').value=p[k]);
  $('decomposition').textContent='z modelo = '+fmt(r.modelZ,3)+' · z adicional = '+fmt(r.extraZ,3)+'; producto de factores = '+fmt((1+r.modelZ)*(1+r.extraZ),3)+'.';
  $('modelNote').textContent=({standard:'Mismo historial de expansión que A; solo cambia el reparto del redshift.',coasting:'Historial de expansión cinemático alternativo, no ajustado a los datos en esta demostración.',static:'Juguete sin expansión: no explica el origen físico del redshift ni la historia térmica. No es una refutación del Big Bang.'})[p.model];
  $('operations').textContent=r.counts.pi+' usos de π · '+r.counts.sin+' senos · '+r.counts.cos+' cosenos (rama C). Vueltas de prueba, no trayectorias reales.';
  $('positions').replaceChildren();vectors.forEach((v,i)=>row($('positions'),labels[i]+' · '+['Ref.','Modelo','Cálculo'][i],v));
  $('modelGap').textContent=fmt(norm(r.modelDelta))+' Gpc';
  $('numericGap').textContent=fmt(norm(r.numericDelta))+' Gpc';
  $('modelTime').textContent='Δt '+signed(r.modelDelta[3])+' Gyr';
  $('numericTime').textContent='Δt '+signed(r.numericDelta[3])+' Gyr';
  $('answer').textContent='Residuo total C − A: '+fmt(norm(r.totalDelta))+' Gpc en el mapa comparado y Δt '+signed(r.totalDelta[3])+' Gyr. La señal observada no ha cambiado.';
  $('steps').replaceChildren();row($('steps'),'Supuesto A → B',r.modelDelta,true);
  r.steps.forEach(step=>row($('steps'),step.label,step.delta,true));
  row($('steps'),'Total B → C',r.numericDelta,true);row($('steps'),'Total A → C',r.totalDelta,true);
  drawSpace(vectors);drawTime(vectors);
}
Object.keys(DEFAULTS).forEach(k=>$(k).addEventListener('input',render));
$('correct').onclick=()=>{$('digits').value=9;$('resolution').value=12;render();};
$('restoreModel').onclick=()=>{$('model').value='standard';$('extra').value=0;render();};
$('reset').onclick=()=>{Object.entries(DEFAULTS).forEach(([k,v])=>$(k).value=v);render();};
$('audit').previousElementSibling.querySelector('a').addEventListener('click',()=>$('audit').open=true);
render();
