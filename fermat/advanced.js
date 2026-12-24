import {normalizedRoot,inverseSteps,parityClasses,sieve,exactResidual,geometryLattice,lineProjection} from '../lib/fermat-exploration.js';
const $=id=>document.getElementById(id);
const fmt=x=>typeof x==='bigint'?x.toLocaleString('es-ES'):x.toLocaleString('es-ES',{maximumSignificantDigits:9});
const path=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(3)+' '+y.toFixed(3)).join(' ');
const colors=['#3484df','#ce9116','#a276d1'];
function surface(n,L,points=[],grid=null){
  const P=(x,y,z)=>[160+125*(x-y)/L,180+(34*(x+y)-138*z)/L];
  let h='';
  const line=(a,b,color='currentColor',opacity=.28)=>'<path d="'+path([a,b])+'" fill="none" stroke="'+color+'" opacity="'+opacity+'"/>';
  for(let i=0;i<=5;i++){
    const a=L*i/5;h+=line(P(a,0,0),P(a,L,0))+line(P(0,a,0),P(L,a,0));
  }
  const section=(t,a)=>P(t* Math.cos(a)**(2/n),t*Math.sin(a)**(2/n),t);
  const levels=grid?grid.axis:Array.from({length:6},(_,i)=>L*(i+1)/6);
  for(const z of levels)h+='<path d="'+path(Array.from({length:101},(_,i)=>section(z,i*Math.PI/200)))+'" fill="none" stroke="#159c88" stroke-width="1.3"/>';
  if(grid)h+='<path d="'+path(Array.from({length:101},(_,i)=>section(grid.selectedZ,i*Math.PI/200)))+'" fill="none" stroke="'+colors[2]+'" stroke-width="2.1"/>';
  for(let i=0;i<=12;i++)h+=line(P(0,0,0),section(L,i*Math.PI/24),'#159c88',.55);
  h+=line(P(0,0,0),P(L,0,0),'currentColor',1)+line(P(0,0,0),P(0,L,0),'currentColor',1)+line(P(0,0,0),P(0,0,L),'currentColor',1);
  h+='<text x="290" y="228">x</text><text x="20" y="228">y</text><text x="166" y="39">z</text>';
  if(grid){
    for(const t of grid.axis){
      for(const [a,b,c,dx,dy] of [[t,0,0,4,10],[0,t,0,-12,10],[0,0,t,5,0]]){
        const [px,py]=P(a,b,c);
        h+='<path d="M'+(px-2)+' '+py+'h4" stroke="currentColor"/>';
        if(t===grid.axis.at(-1)||t===grid.step||t%(2*grid.step)===0)h+='<text x="'+(px+dx)+'" y="'+(py+dy)+'" style="font-size:9px">'+t+'</text>';
      }
    }
    for(const p of grid.points.filter(p=>!p.exact)){
      const [cx,cy]=P(p.x,p.y,p.z);
      h+='<circle class="lattice-point" cx="'+cx+'" cy="'+cy+'" r="1.25" fill="currentColor" opacity=".27"/>';
    }
    for(const p of grid.exact){
      const [cx,cy]=P(p.x,p.y,p.z);
      h+='<circle class="lattice-hit" data-triple="'+p.x+','+p.y+','+p.z+'" cx="'+cx+'" cy="'+cy+'" r="4.3" fill="#168f63" stroke="Canvas" stroke-width="1.2"><title>('+p.x+', '+p.y+', '+p.z+') · exacto</title></circle>';
    }
  }
  for(const p of points){
    const [cx,cy]=P(p.x,p.y,p.z);
    h+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(p.exact?4:points.length>500?1.2:2.4)+'" fill="'+(p.exact?'#168f63':colors[2])+'" opacity="'+(points.length>500?.35:.85)+'"/>';
  }
  return {h,P};
}
function rootLine(x,y,z,L,q){
  const pos=v=>lineProjection(v,0,L);
  let h='<path d="M24 96H296" stroke="currentColor" stroke-width="1.5"/>';
  // Every integer receives a tick at small scales; at large scales use a readable stride.
  const step=Math.max(1,Math.ceil(L/48)), major=Math.max(1,Math.ceil(L/8/step))*step;
  for(let i=0;i<=L;i+=step){
    const labelled=i%major===0;
    h+='<path d="M'+pos(i)+' '+(labelled?89:92)+'v'+(labelled?14:8)+'" stroke="currentColor" opacity="'+(labelled?.85:.45)+'"/>';
    if(labelled)h+='<text x="'+pos(i)+'" y="119" text-anchor="middle" style="font-size:10px">'+i+'</text>';
  }
  if(L%major!==0)h+='<text x="296" y="119" text-anchor="end" style="font-size:10px">'+L+'</text>';
  const labels=[['x',x,48,20],['y',y,160,20],['z',z,272,20]];
  labels.forEach(([name,v,tx,ty],i)=>{
    const px=pos(v);
    h+='<path d="M'+px+' 96V'+(54+i*9)+'L'+tx+' 35" stroke="'+colors[i]+'" stroke-dasharray="3 2" fill="none"/>';
    h+='<text text-anchor="middle" x="'+tx+'" y="'+ty+'" style="fill:'+colors[i]+';font-weight:600">'+name+'</text><text text-anchor="middle" x="'+tx+'" y="'+(ty+13)+'" style="fill:'+colors[i]+';font-size:11px">'+fmt(v)+'</text>';
  });
  labels.forEach(([name,v],i)=>{
    h+='<circle class="line-marker" data-name="'+name+'" data-value="'+v+'" cx="'+pos(v)+'" cy="96" r="4.5" fill="'+colors[i]+'" stroke="Canvas" stroke-width=".8"/>';
  });
  const sum=x+y;
  h+='<path d="M'+pos(sum)+' 104v21" stroke="currentColor" stroke-dasharray="2 2"/><text x="'+Math.min(280,Math.max(46,pos(sum)))+'" y="139" text-anchor="middle" style="font-size:10px">x+y = '+sum+'</text>';
  const floor=q?Number(q.lo):Math.floor(z), min=q?.exact?Math.max(0,floor-1):floor, max=floor+1;
  const zoom=v=>lineProjection(v,min,max,45,275);
  h+='<text x="160" y="173" text-anchor="middle" style="font-size:11px;font-weight:600">Ampliación de la misma recta</text><path d="M45 211H275" stroke="currentColor" stroke-width="1.5"/>';
  for(let t=min;t<=max;t++)h+='<path d="M'+zoom(t)+' 203v16" stroke="currentColor"/><text x="'+zoom(t)+'" y="235" text-anchor="middle">'+t+'</text>';
  h+='<circle class="zoom-z" cx="'+zoom(z)+'" cy="211" r="4.5" fill="'+colors[2]+'" stroke="Canvas" stroke-width=".8"/><text x="'+Math.min(250,Math.max(70,zoom(z)))+'" y="198" text-anchor="middle" style="fill:'+colors[2]+';font-size:11px">z</text>';
  return h;
}
export function initAdvanced(){
  let stages=[], seed='';
  function geometry(){
    const x=+$('advX').value,y=+$('advY').value,n=+$('advN').value;
    $('advValues').textContent='x = '+x+' · y = '+y+' · n = '+n;
    const root=normalizedRoot(x,y,n), q=Number.isInteger(n)?inverseSteps(x,y,n):null;
    const z=q?.exact?Number(q.lo):root.z, L=Math.max(8,x+y+1);
    const lattice=geometryLattice(n,L);
    const {h,P}=surface(n,L,[],{...lattice,selectedZ:z});
    const p=P(x,y,z);
    const ring=q?.exact?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="8" fill="none" stroke="#168f63" stroke-width="2"/>':'';
    $('advSurface').innerHTML=h+'<path d="'+path([P(0,0,0),P(x,0,0),P(x,y,0),p])+'" stroke="currentColor" stroke-dasharray="3 3" fill="none"/>'+ring+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.5" fill="'+colors[2]+'" stroke="Canvas" stroke-width=".8"/>';
    const msg='x = '+x+', y = '+y+', z '+(q?.exact?'= ':'≈ ')+fmt(z);
    const sampled=lattice.step===1?'Retícula entera de 1 a '+L:'Retícula muestreada: múltiplos de '+lattice.step+' hasta '+L;
    $('advGridInfo').textContent=sampled+' · '+lattice.points.length+' ternas con x,y < z. '+(q?lattice.exact.length+' encajes exactos en la retícula.':'Exponente no entero; encajes no clasificados.');
    $('advGridHits').textContent=q&&lattice.exact.length?lattice.exact.slice(0,6).map(p=>'('+p.x+', '+p.y+', '+p.z+')').join(' · ')+(lattice.exact.length>6?' · …':''):'';
    $('advSurface').setAttribute('aria-label','Superficie para n = '+n+'. '+msg+'. '+$('advGridInfo').textContent);
    $('advLine').innerHTML=rootLine(x,y,z,L,q);
    $('advLine').setAttribute('aria-label','Una recta: '+msg+'. Escala común desde 0 hasta '+L);
    const distance=Math.abs(z-Math.round(z));
    const distanceText=q&&!q.exact&&distance===0?'inferior a la resolución decimal; la igualdad es falsa':fmt(distance);
    $('advResult').textContent=msg+' · distancia al entero: '+distanceText;
    if(q){
      $('advExact').textContent=q.exact?'Encaje entero exacto: z = '+q.lo:'Sin encaje entero: '+q.lo+' < z < '+q.hi+' (comprobación exacta BigInt).';
      $('inverseRows').innerHTML=q.steps.map(s=>'<tr><th scope="row">'+s.k+'</th><td>'+fmt(s.forward)+'</td><td>'+(typeof s.back==='number'?'≈ ':'')+fmt(s.back)+'</td></tr>').join('');
    }else{
      $('advExact').textContent='Exponente no entero: fuera del dominio de Fermat.';
      $('inverseRows').innerHTML='<tr><td colspan="3">Selecciona un exponente entero para registrar las dimensiones intermedias.</td></tr>';
    }
    $('inverseExact').textContent=$('advExact').textContent;
    const scale=10**Number($('normScale').value), a=x*scale, b=y*scale;
    const norm=normalizedRoot(a,b,n);
    const displayPower=v=>Number.isFinite(v)?fmt(v):'desbordamiento';
    $('normScaleValue').textContent='p = '+$('normScale').value;
    $('normValues').textContent='M = '+fmt(norm.max)+' · m/M = '+fmt(norm.ratio)+' · (m/M)^n = '+norm.power.toExponential(6);
    $('normOriginal').textContent=displayPower(a**n)+' + '+displayPower(b**n);
    $('normResult').textContent='z ≈ '+fmt(norm.z)+' · incremento sobre M ≈ '+norm.increment.toExponential(6);
  }
  function residues(){
    const n=+$('modN').value,L=+$('modLimit').value,k=+$('modK').value;
    if(seed!==n+':'+L){stages=sieve(n,L);seed=n+':'+L}
    const current=stages[k], previous=k?stages[k-1].length:current.length;
    const points=current.map(p=>({...p,exact:exactResidual(p.x,p.y,p.z,n)===0n}));
    const exact=points.filter(p=>p.exact);
    $('modValues').textContent='n = '+n+' · k = '+k+' · módulo '+fmt(2**k);
    $('modSurface').innerHTML=surface(n,L,points).h;
    $('modSurface').setAttribute('aria-label','Retícula: '+current.length+' supervivientes y '+exact.length+' soluciones exactas.');
    $('modSummary').textContent=stages[0].length+' iniciales · '+current.length+' supervivientes · '+(previous-current.length)+' eliminados en este paso · '+exact.length+' exactos.';
    $('modEfficiency').textContent='Eficiencia del paso: '+(previous?fmt(100*(previous-current.length)/previous)+' %':'no definida (sin candidatos anteriores)');
    $('modRows').innerHTML=stages.map((s,i)=>'<tr'+(i===k?' aria-current="step"':'')+'><th scope="row">'+i+'</th><td>'+fmt(2**i)+'</td><td>'+s.length+'</td><td>'+(i?stages[i-1].length-s.length:0)+'</td></tr>').join('');
    $('modPoints').textContent=current.length<=12?points.map(p=>'('+p.x+', '+p.y+', '+p.z+') '+(p.exact?'exacta':'solo modular')).join(' · ')||'Sin candidatos.':'Se muestran coordenadas cuando quedan 12 o menos.';
    $('parityRows').innerHTML=parityClasses(2).map(p=>'<tr><td>'+[p.x,p.y,p.z].map(v=>v?'I':'P').join(' / ')+'</td><td>'+(p.mod2?'Sí':'No')+'</td><td>'+(p.mod2&&p.mod4&&p.primitive?'Compatible':'Descartada')+'</td><td>'+(p.mod2&&p.primitive?'Compatible':'Descartada')+'</td></tr>').join('');
    $('modPrev').disabled=k===0;$('modNext').disabled=k===16;
  }
  ['advX','advY','advN','normScale'].forEach(id=>$(id).addEventListener('input',geometry));
  $('advPresets').addEventListener('click',e=>{if(e.target.dataset.n){$('advN').value=e.target.dataset.n;geometry()}});
  ['modN','modLimit','modK'].forEach(id=>$(id).addEventListener('input',residues));
  $('modPrev').onclick=()=>{$('modK').stepDown();residues()};
  $('modNext').onclick=()=>{$('modK').stepUp();residues()};
  geometry();residues();
  return {geometry,residues};
}
