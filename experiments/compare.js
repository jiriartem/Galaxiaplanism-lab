import {paintGalaxy} from '../models/moving-observer.js?v=2';
import {models} from '../demo/models.js?v=25b';
import {runModel,downloadJSON} from '../lib/runtime.js';
import {render} from '../lib/filters.js';
import {simulate as depth} from '../models/depth-projection.js';
import {simulate as absorption} from '../models/selective-absorption.js';
import {simulate as rotation} from '../models/differential-rotation.js';

const $=id=>document.getElementById(id);
const ids=Object.keys(models).sort();
const live={M001:'moving-sphere',M007:'medium-memory',M025:'moving-observer',M026:'observer-halo'};
const themes={
  'Movimiento y perspectiva':['M001','M011','M025','M026'],
  'Propagación y absorción':['M007','M008','M009','M010'],
  'Óptica y ondas':['M017','M018','M019','M020'],
  'Geometría y formación de imágenes':['M021','M022','M023','M024']
};
const extra=ids.filter(id=>!Object.values(themes).flat().includes(id));
if(extra.length)themes['Otros modelos']=extra;
const text=(tag,value)=>Object.assign(document.createElement(tag),{textContent:value});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
for(const name of Object.keys(themes))$('group').add(new Option(name,name));
function catalog(){
  $('list').replaceChildren();
  const q=norm($('query').value).replace(/^m(\d{1,2})$/,(_,n)=>'m'+n.padStart(3,'0'));
  let count=0;
  for(const [name,items] of Object.entries(themes)){
    if($('group').value&&$('group').value!==name)continue;
    const grid=document.createElement('div');grid.className='grid';
    for(const id of items){
      const m=models[id];
      if(!m||!norm([id,name,m.name,m.description].join(' ')).includes(q))continue;
      count++;
      const card=document.createElement('article'),title=text('h3',m.name);
      title.prepend(text('code',id));
      const bar=document.createElement('div');bar.className='bar';
      for(const side of ['A','B']){
        const b=text('button','Elegir para '+side);
        b.onclick=()=>{panels[side].choose(id);location.hash='comparar'};
        bar.append(b);
      }
      if(live[id]){
        const a=text('a','Abrir simulador →');a.href=live[id]+'.html';bar.append(a);
      }
      card.append(title,text('p',m.description),bar);grid.append(card);
    }
    if(grid.childElementCount)$('list').append(text('h2',name),grid);
  }
  $('count').textContent=count?count+' de '+ids.length+' modelos':'Sin resultados. Prueba otro término o limpia los filtros.';
}
$('query').oninput=$('group').onchange=catalog;
$('clear').onclick=()=>{$('query').value=$('group').value='';catalog()};
$('ref').onchange=()=>{
  const img=$('preview'),file=$('ref').files[0];
  img.hidden=true;
  if(file){
    const url=URL.createObjectURL(file);
    img.onload=()=>{img.hidden=false;URL.revokeObjectURL(url)};
    img.onerror=()=>URL.revokeObjectURL(url);
    img.src=url;
  }
};

// Mantener los parámetros adicionales y el campo de control del comparador original.
const legacy={M008:depth,M009:absorption,M010:rotation};
const more={M008:[['radius','Radio',5,65,1]],M009:[['radius','Radio',5,70,1],['amplitude','Amplitud',0,60,1]],
  M010:[['radius','Radio',5,80,1],['duration','Duración',1,80,1]]};
const limits={M008:{anisotropy:100,tau:10},M010:{radial:5}};
function panel(side,initial){
  const root=$('panel').content.firstElementChild.cloneNode(true);
  document.querySelector('.twins').append(root);
  const el=s=>root.querySelector(s),select=el('select'),form=el('form'),result=el('.result');
  const label='Modelo '+side;
  el('header').textContent=label;select.setAttribute('aria-label',label);
  root.setAttribute('aria-label',label);
  for(const id of ids)select.add(new Option(id+' · '+models[id].name,id));
  let record;
  function invalidate(message){
    el('.status').textContent=message;
    el('.save').disabled=el('.png').disabled=true;
  }
  function simulate(){
    const id=select.value,m=models[id],params={...m.params};
    for(const input of form.querySelectorAll('input'))params[input.name]=input.valueAsNumber;
    const gain=params.gain;delete params.gain;
    try{
      const data=legacy[id]?.(160,160,params);
      const [a,b]=runModel(data?{run:()=>data.slice(1)}:m,160,160,params);
      const peak=Math.max(1,Math.max(...a),Math.max(...b));
      const ctx=result.getContext('2d'),image=ctx.createImageData(160,160);
      if(id==='M025')paintGalaxy(image,a,b,gain/peak);
      else for(let i=0;i<a.length;i++){
        const x=Math.min(1,a[i]*gain/peak),y=Math.min(1,b[i]*gain/peak);
        image.data.set([255*x,180*y,255*y,255],4*i);
      }
      ctx.putImageData(image,0,0);
      const channels=el('.channels');channels.replaceChildren();
      const fields=[['Campo A',a],['Campo B',b]];
      if(data)fields.unshift(['Control',data[0]]);
      for(const [name,values] of fields){
        const figure=document.createElement('figure'),canvas=document.createElement('canvas');
        canvas.width=canvas.height=160;
        render(canvas,values,'gray',name==='Control'?1:gain/peak);
        figure.append(canvas,text('figcaption',name));channels.append(figure);
      }
      record={model:id,reference:m.ref,version:id==='M025'?'0.2.0':'0.1.0',parameters:{...params,gain},scale:peak,assessment:'pending'};
      el('.status').textContent=[id,m.ref,'Simulación lista'].filter(Boolean).join(' · ');
      el('.save').disabled=el('.png').disabled=false;
    }catch(error){invalidate('Error en '+id+' · '+error.message)}
  }
  function choose(id){
    select.value=id;
    const m=models[id];el('.desc').textContent=m.description;
    el('.live').hidden=!live[id];
    if(live[id])el('.live').href=live[id]+'.html';
    el('.fields').replaceChildren();
    for(const [key,name,min,max,step] of [...m.controls,...(more[id]||[]),['gain','Ganancia',.1,30,.1]]){
      const value=key==='gain'?(legacy[id]?3:1):m.params[key];
      const field=text('label',name),input=document.createElement('input');
      Object.assign(input,{type:'number',name:key,min,max:limits[id]?.[key]??max,step:Math.abs((value-min)/step-Math.round((value-min)/step))<1e-6?step:'any',value,required:true});
      field.append(input);el('.fields').append(field);
    }
    simulate();
  }
  form.oninput=()=>invalidate('Cambios pendientes. Pulsa Simular.');
  form.onsubmit=e=>{e.preventDefault();simulate()};
  select.onchange=el('.reset').onclick=()=>choose(select.value);
  el('.save').onclick=()=>downloadJSON(record,record.model+'-'+side+'.json');
  el('.png').onclick=()=>{
    const a=document.createElement('a');a.href=result.toDataURL();a.download=record.model+'-'+side+'.png';a.click();
  };
  choose(initial);return {choose};
}
const panels={A:panel('A','M025'),B:panel('B','M026')};
function route(){
  const compare=location.hash==='#comparar';
  $('catalogo').hidden=compare;$('comparar').hidden=!compare;
  $('browse').setAttribute('aria-current',compare?'false':'page');
  $('compare').setAttribute('aria-current',compare?'page':'false');
  window.scrollTo(0,0);
}
$('loading').hidden=true;
catalog();route();window.addEventListener('hashchange',route);
