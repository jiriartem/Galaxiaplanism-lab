import {normalizedRoot,inverseSteps,parityClasses,sieve,exactResidual} from '../lib/fermat-exploration.js';
const $=id=>document.getElementById(id);
const fmt=x=>typeof x==='bigint'?x.toLocaleString('es-ES'):x.toLocaleString('es-ES',{maximumSignificantDigits:9});
const path=points=>points.map(([x,y],i)=>(i?'L':'M')+x.toFixed(3)+' '+y.toFixed(3)).join(' ');
const colors=['#3484df','#ce9116','#a276d1'];
function surface(n,L,points=[]){
  const P=(x,y,z)=>[160+125*(x-y)/L,205+(42*(x+y)-150*z)/L];
  let h='';
  const line=(a,b,color='currentColor',opacity=.28)=>'<path d="'+path([a,b])+'" fill="none" stroke="'+color+'" opacity="'+opacity+'"/>';
  for(let i=0;i<=5;i++){
    const a=L*i/5;h+=line(P(a,0,0),P(a,L,0))+line(P(0,a,0),P(L,a,0));
  }
  const section=(t,a)=>P(t* Math.cos(a)**(2/n),t*Math.sin(a)**(2/n),t);
  for(let j=1;j<=6;j++)h+='<path d="'+path(Array.from({length:101},(_,i)=>section(L*j/6,i*Math.PI/200)))+'" fill="none" stroke="#159c88" stroke-width="1.6"/>';
  for(let i=0;i<=12;i++)h+=line(P(0,0,0),section(L,i*Math.PI/24),'#159c88',.55);
  h+=line(P(0,0,0),P(L,0,0),'currentColor',1)+line(P(0,0,0),P(0,L,0),'currentColor',1)+line(P(0,0,0),P(0,0,L),'currentColor',1);
  h+='<text x="290" y="252">x</text><text x="20" y="252">y</text><text x="166" y="50">z</text>';
  for(const p of points){
    const [cx,cy]=P(p.x,p.y,p.z);
    h+='<circle cx="'+cx+'" cy="'+cy+'" r="'+(p.exact?4:points.length>500?1.2:2.4)+'" fill="'+(p.exact?'#168f63':colors[2])+'" opacity="'+(points.length>500?.35:.85)+'"/>';
  }
  return {h,P};
}
function rootLine(x,y,z,L){
  const pos=v=>24+272*v/L;
  let h='<path d="M24 110H296" stroke="currentColor"/>';
  const step=Math.max(1,Math.ceil(L/12));
  for(let i=0;i<=L;i+=step)h+='<path d="M'+pos(i)+' 104v12" stroke="currentColor"/><text x="'+pos(i)+'" y="131" text-anchor="middle">'+i+'</text>';
  [x,y,z].forEach((v,i)=>{
    const end=[40,75,165][i],px=pos(v);
    h+='<path d="M'+px+' 110V'+end+'" stroke="'+colors[i]+'" stroke-dasharray="3 2"/><circle cx="'+px+'" cy="110" r="5" fill="'+colors[i]+'"/><text text-anchor="middle" x="'+Math.max(46,Math.min(274,px))+'" y="'+(end+(i===2?15:-8))+'" fill="'+colors[i]+'">'+['x','y','z'][i]+' = '+fmt(v)+'</text>';
  });
  return h;
}
export function initAdvanced(){
  let stages=[], seed='';
  function geometry(){
    const x=+$('advX').value,y=+$('advY').value,n=+$('advN').value;
    $('advValues').textContent='x = '+x+' · y = '+y+' · n = '+n;
    const {z}=normalizedRoot(x,y,n), L=x+y+1;
    const {h,P}=surface(n,L);
    const p=P(x,y,z);
    $('advSurface').innerHTML=h+'<path d="'+path([P(0,0,0),P(x,0,0),P(x,y,0),p])+'" stroke="currentColor" stroke-dasharray="3 3" fill="none"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="'+colors[2]+'"/>';
    const msg='x = '+x+', y = '+y+', z ≈ '+fmt(z);
    $('advSurface').setAttribute('aria-label','Superficie para n = '+n+'. '+msg);
    $('advLine').innerHTML=rootLine(x,y,z,L);
    $('advLine').setAttribute('aria-label','Una recta: '+msg);
    $('advResult').textContent=msg+' · distancia numérica al entero: '+fmt(Math.abs(z-Math.round(z)));
    if(Number.isInteger(n)){
      const q=inverseSteps(x,y,n);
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
