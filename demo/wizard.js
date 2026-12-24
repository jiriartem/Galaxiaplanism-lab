import {runModel,downloadJSON} from '../lib/runtime.js';
import {models,phenomena} from './models.js';
import {render,paintChannels,stellarDetail} from '../lib/filters.js';

const $=id=>document.getElementById(id);
const previewModel='M025';
const titles=['Del prisma a la mirada','Una imagen, varias historias','¿Qué fenómeno quieres reproducir?','Elige un modelo','Observa cómo cambia la imagen','Experimenta libremente'];
const descriptions=['','¿Una galaxia o un efecto de representación? Antes de ponerle nombre, mira qué puede producir un modelo.','Elige una apariencia, sin asumir su origen.','Distintos mecanismos pueden generar apariencias semejantes.','La demostración cambia un parámetro cada vez.','Modifica los controles, compara y guarda tus resultados.'];
let step=0,phenomenon=phenomena.findIndex(([name])=>name==='Movimiento del observador');
let selectedId=previewModel,id=previewModel,p={},timer=null,frame=0;

function resolution(){return id==='M025'?320:128}
function initial(){
  // Demo framing only; the M025 model, catalog and standalone defaults remain intact.
  return {...models[id].params,...(id==='M025'?{zoom:1.5,grain:.65,gain:4}:{gain:2}),palette:1};
}
function stop(){
  if(timer!==null)clearInterval(timer);
  timer=null;$('stop').disabled=true;
}
function draw(){
  const size=resolution();
  const fields=runModel(models[id],size,size,p);
  const [a,b]=id==='M025'?stellarDetail(...fields,size,size,p.grain):fields;
  for(const canvas of [$('raw'),$('color')]){
    if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size;
  }
  render($('raw'),a,'gray',p.gain);
  const ctx=$('color').getContext('2d'),im=ctx.createImageData(size,size);
  paintChannels(im,a,b,p.gain,p.palette===0,1,'nebula');
  ctx.putImageData(im,0,0);
  $('colorCaption').textContent=p.palette===0?'Representación posterior · gris':'Representación posterior · falso color';
  $('rawCaption').textContent=id==='M025'&&p.grain>0?'Registro en gris · detalle realzado':'Registro sin color';
  $('modelName').textContent=id+' · '+models[id].name;
}
function reset(){p=initial()}
function controls(){
  const root=$('controls');root.replaceChildren();
  const visualControls=[
    ...(id==='M025'?[['grain','Granularidad visual',0,1,.05]]:[]),
    ['gain','Ganancia visual',.1,10,.1],['palette','Color (0 gris / 1 nebulosa)',0,1,1]
  ];
  for(const [key,label,min,max,inc] of [...visualControls,...models[id].controls]){
    const l=document.createElement('label'),s=document.createElement('span'),o=document.createElement('output'),i=document.createElement('input');
    s.textContent=label;o.textContent=Number(p[key]).toFixed(2);
    Object.assign(i,{type:'range',min,max,step:inc,value:p[key],id:'param-'+key});
    o.id='value-'+key;
    i.oninput=()=>{
      stop();p[key]=Number(i.value);o.textContent=p[key].toFixed(2);
      $('narration').textContent='Control manual: '+label+(key==='grain'?' · Realce local, sin añadir fuentes.':'');
      draw();
    };
    l.append(s,o,i);root.append(l);
  }
}
function demo(){
  stop();reset();controls();draw();frame=0;
  const list=[...models[id].controls,['palette','Color posterior',0,1,1]];
  function tick(){
    if(frame>=list.length*5){
      stop();$('narration').textContent='Demostración terminada. Puedes avanzar o experimentar ya.';return;
    }
    const [key,label,min,max,inc]=list[Math.floor(frame/5)],j=frame%5;
    const v=j===4?initial()[key]:Math.min(max,Math.max(min,min+Math.round((max-min)*j/3/inc)*inc));
    p[key]=v;$('param-'+key).value=v;$('value-'+key).textContent=v.toFixed(2);
    $('narration').textContent=label+': '+v.toFixed(2)+(key==='palette'?' — solo cambia la representación.':' — observa el efecto sobre el registro.');
    draw();frame++;
  }
  tick();timer=setInterval(tick,850);$('stop').disabled=false;
}
function choice(label,selected,fn){
  const b=document.createElement('button');b.type='button';b.textContent=label;
  b.setAttribute('aria-pressed',String(selected));b.onclick=fn;$('choices').append(b);
}
function show(){
  stop();$('title').textContent=titles[step];$('description').textContent=descriptions[step];$('description').hidden=step===0;
  $('progress').textContent=(step+1)+' / '+titles.length;$('choices').replaceChildren();
  $('demo-intro').hidden=step!==0;$('choices').hidden=step!==2&&step!==3;$('visual').hidden=step===0||step===2||step===3;
  $('back').disabled=step===0;$('next').disabled=false;
  $('next').textContent=step===5?'Elegir otro fenómeno →':step===4?'Experimentar / saltar →':'Siguiente →';
  if(step===1){
    id=previewModel;reset();controls();draw();
    $('narration').textContent='Primera pista: una misma galaxia proyectada, en gris y falso color. La granularidad realza el detalle existente, no añade estrellas.';
  }
  if(step===2)phenomena.forEach(([name,ids],i)=>choice(name,i===phenomenon,()=>{
    phenomenon=i;if(!ids.includes(selectedId))selectedId=ids[0];show();
  }));
  if(step===3)phenomena[phenomenon][1].forEach(m=>choice(m+' · '+models[m].name+' — '+models[m].description,m===selectedId,()=>{
    selectedId=m;show();
  }));
  if(step===4){id=selectedId;demo()}
  if(step===5){controls();draw();$('narration').textContent='Modo libre. Los parámetros actuales se conservan.'}
}
function focusTitle(){const title=$('title');title.tabIndex=-1;title.focus({preventScroll:true})}
$('back').onclick=()=>{step=Math.max(0,step-1);show();focusTitle()};
$('next').onclick=()=>{step=step===titles.length-1?2:step+1;show();focusTitle()};
$('replay').onclick=demo;
$('stop').onclick=()=>{stop();$('narration').textContent='Demo detenida. Puedes modificar los controles.'};
$('export').onclick=()=>{
  const {grain,gain,palette,...modelParameters}=p;
  downloadJSON({
    model:id,reference:models[id].ref,version:globalThis.labVersions[id],
    parameters:{...modelParameters,gain,palette},
    presentation:{palette:palette===0?'gray':'nebula-v1',grain:grain??0,resolution:[resolution(),resolution()]},
    assessment:'pending'
  },id+'-demo.json');
};
show();
