import {createSyntheticImage} from '../lib/synthetic-image.js';
import {encrypt,decrypt,makeRecipe} from '../lib/custom-cryptography.js';
const root=document.getElementById('galaxia-incognito'),$=key=>root.querySelector('[data-el="'+key+'"]'),N=64;
function buildSynthetic(seed){
 const {rgba}=createSyntheticImage(seed,{size:N,modelId:'M025'});
 return Uint8Array.from({length:N*N*3},(_,i)=>rgba[Math.floor(i/3)*4+i%3]);
}
// Ilustración sintética dirigida: planeta y anillos, sin utilizar fotografías.
function saturnTarget(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#10152e';ctx.fillRect(0,0,N,N);
 ctx.save();ctx.translate(32,32);ctx.rotate(-.27);
 ctx.strokeStyle='#b9a784';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,29,9,0,0,Math.PI*2);ctx.stroke();
 const g=ctx.createRadialGradient(-5,-6,1,0,0,17);g.addColorStop(0,'#f8e4ae');g.addColorStop(1,'#a8784f');
 ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='#d5bc8d';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(0,0,29,9,0,0,Math.PI);ctx.stroke();ctx.restore();
 const rgba=ctx.getImageData(0,0,N,N).data;
 return Uint8Array.from({length:N*N*3},(_,i)=>rgba[Math.floor(i/3)*4+i%3]);
}
const encoder=new TextEncoder(),decoder=new TextDecoder();
let imageSeed=17263,image=buildSynthetic(imageSeed),recipe={odd:10,even:20,nonPrime:30,seed:2026},active=null,recovered=null,step=0;
let planetMode=true;
const planetAlias=encoder.encode('Planeta');
function setPlanetMode(enabled){
 planetMode=enabled;
 $('planet').setAttribute('aria-pressed',String(enabled));
 $('planet').classList.toggle('btn-primary',enabled);
 document.getElementById('planet-mode').hidden=!enabled;
}
const freshSeed=()=>Math.floor(Math.random()*4294967296)>>>0;
const hex=b=>b.toString(16).padStart(2,'0').toUpperCase();
const hx=arr=>Array.from(arr,hex).join(' ');
const ascii=b=>b>=32&&b<=126?String.fromCharCode(b):'·';
const plusSigned=n=>(n<0?' − ':' + ')+Math.abs(n);
const fmt=n=>n.toLocaleString('es-ES');
function draw(canvas,bytes,packed=false){
 let size=packed?Math.max(1,Math.ceil(Math.sqrt(bytes.length/3))):N;
 canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(size,size);
 for(let i=0;i<size*size;i++){im.data[4*i]=bytes[3*i]??0;im.data[4*i+1]=bytes[3*i+1]??0;im.data[4*i+2]=bytes[3*i+2]??0;im.data[4*i+3]=255;}
 ctx.putImageData(im,0,0);canvas.classList.remove('empty');
 return size;
}
function sunglasses(canvas){
 const ctx=canvas.getContext('2d');
 ctx.save();ctx.translate(32,32);ctx.rotate(-.08);
 ctx.lineWidth=2;ctx.strokeStyle='#e7e9f5';ctx.fillStyle='#111727';
 for(const x of [-16,2]){ctx.beginPath();ctx.roundRect(x,-5,14,10,3);ctx.fill();ctx.stroke();}
 ctx.beginPath();ctx.moveTo(-2,-2);ctx.lineTo(2,-2);ctx.moveTo(-16,-3);ctx.lineTo(-20,-6);ctx.moveTo(16,-3);ctx.lineTo(20,-6);ctx.stroke();
 ctx.strokeStyle='#9cdfff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-13,-3);ctx.lineTo(-9,-3);ctx.moveTo(5,-3);ctx.lineTo(9,-3);ctx.stroke();ctx.restore();
}
function blank(c){c.width=c.height=N;c.getContext('2d').clearRect(0,0,N,N);c.classList.add('empty');}
function diff(a,b){let n=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n;}
function makeActive(){
 const bytes=encoder.encode($('word').value);
 return {bytes,word:encrypt(bytes,recipe,bytes.length,planetMode?planetAlias:null),image:encrypt(image,recipe,7,planetMode?saturnTarget():null),planetMode};
}
function updateRecipe(){
 const name=$('word').value,enabled=!!name;
 if(planetMode&&name!=='GALAXIA')setPlanetMode(false);
 $('original').textContent=name||'—';
 $('enc').disabled=!enabled;
 $('imageInfo').textContent='M025 · semilla '+imageSeed+' · 64 × 64 px';
 draw($('sourceImg'),image);sunglasses($('sourceImg'));
 if(enabled)runEncrypt();else{
  active=null;recovered=null;step=0;$('changed').textContent=$('recovered').textContent='—';$('cipher').textContent='—';$('cipherInfo').textContent='';$('sizeImg').textContent='';
  blank($('encryptedImg'));blank($('recoveredImg'));$('dec').disabled=true;$('status').textContent='¡Falta la invitada de honor! Escribe una palabra.';renderStep();
 }
}
function runEncrypt(){
 active=makeActive();recovered=null;step=0;
 $('changed').textContent=String.fromCharCode(...active.word.values);
 $('recovered').textContent='—';
 const bytes=active.word.cipher;$('cipher').textContent=hx(bytes.slice(0,90))+(bytes.length>90?' …':'');
 $('cipherInfo').textContent=fmt(bytes.length)+' bytes = '+active.bytes.length+' de información modificada + '+(bytes.length-active.bytes.length)+' de ruido'+(bytes.length>90?' · primeros 90 visibles':'');
 const s=active.planetMode?draw($('encryptedImg'),active.image.values):draw($('encryptedImg'),active.image.cipher,true);
 $('sizeImg').textContent=(active.planetMode?'Saturno sintético · ':'')+'('+s+' × '+s+')';
 blank($('recoveredImg'));
 $('status').textContent='🪩 ¡Que empiece la fiesta! Receta: impar '+recipe.odd+' · par '+recipe.even+' · no primo '+recipe.nonPrime;
 if(active.planetMode)$('status').textContent='🪐 Operación Planeta: ¡una galaxia con carnet de planeta! Alias dirigidos de la palabra y la imagen; Purple Haze sigue activo.';
 $('dec').disabled=false;
 renderStep();
}
function runDecrypt(){
 if(!active)return;
 recovered={word:decrypt(active.word),image:decrypt(active.image)};
 $('recovered').textContent=decoder.decode(recovered.word.plain);
 draw($('recoveredImg'),recovered.image.plain);sunglasses($('recoveredImg'));
 const textErrors=diff(active.bytes,recovered.word.plain),imageErrors=diff(image,recovered.image.plain);
 $('status').textContent=(textErrors===0&&imageErrors===0?'🏆 ¡Reencuentro galáctico! ':'🔎 ¿Quién se ha quedado en la fiesta? ')+textErrors+' bytes de texto y '+imageErrors+' valores RGB distintos del original.';
 step=5;renderStep();
}
function node(tag,txt='',cls=''){let el=document.createElement(tag);el.className=cls;el.textContent=txt;return el;}
function tokenGrid(items){
 const box=node('div','','tokens');
 for(let [top,bottom] of items){
  const cell=node('div','','token');cell.append(node('span',String(top)),node('small',String(bottom),'text-small'));box.append(cell);
 }
 return box;
}
function table(headers,rows){
 const t=node('table','','ops-table tabular-nums'),head=node('thead'),hr=node('tr');
 for(let h of headers){let th=node('th',h);th.scope='col';hr.append(th);}
 head.append(hr);t.append(head);const body=node('tbody');
 for(let arr of rows){let tr=node('tr');for(let v of arr)tr.append(node('td',String(v)));body.append(tr);}t.append(body);
 return t;
}
function chunkGrid(packet,noise=true){
 const box=node('div','','chunks tabular-nums');
 for(const r of packet.rows.slice(0,7)){
  const c=node('div','','chunk'),nums=node('div','','vals');c.append(node('small','Pos. '+(r.i+1),'text-small text-muted'));
  if(noise)for(let i=0;i<Math.min(r.noiseCount,12);i++)nums.append(node('span',hex(packet.cipher[r.startCipher+i]),'noise text-small'));
  if(noise&&r.noiseCount>12)nums.append(node('span','+'+(r.noiseCount-12),'noise text-small'));
  nums.append(node('span',hex(r.value),'real text-small'));c.append(nums);box.append(c);
 }
 return box;
}
function renderStep(){
 const count=8;step=Math.max(0,Math.min(step,count-1));
 $('stepCounter').textContent=(step+1)+' de '+count;
 $('prev').disabled=step<=0;$('next').disabled=step>=count-1||!active;
 const box=$('stepText');box.replaceChildren();const f=$('formula');f.hidden=true;f.textContent='';
 if(!active){$('stepTitle').textContent='Letras → números';$('explain').textContent='Introduce el texto de partida.';draw($('stepImg'),image);$('pixel').textContent='RGB original';return;}
 const w=active.word,im=active.image,rw=decrypt(w),ri=decrypt(im),r=w.rows.slice(0,7);
 const center=3*(Math.floor(N/2)*N+Math.floor(N/2));
 let title,explain,formula='',img=image,packed=false,detail='',visual;
 switch(step){
 case 0:
  title='El DNI de los invitados · Letras a números';
  explain='Cada letra de GALAXIA equivale a un valor numérico en UTF-8 (ASCII para estas letras). Una imagen se divide en los valores RGB de cada píxel.';
  if($('word').value!=='GALAXIA')explain='El texto se codifica en bytes UTF-8. Cada píxel de la imagen se divide en tres valores RGB de 0 a 255.';
  visual=tokenGrid(r.map(x=>[ascii(x.x),x.x]));detail='RGB centro: '+Array.from(image.slice(center,center+3)).join(', ');break;
 case 1:
  title='¿Vienes en pareja o eres primo? · Paridad y primalidad';
  explain='La regla original investiga cada número: ¿es par o impar? ¿es primo? Si no es primo prevalece el tercer desplazamiento.';
  formula='Impar: '+recipe.odd+' · Par: '+recipe.even+' · No primo: '+recipe.nonPrime;
  visual=table(['Dato','Número','Paridad','¿Primo?'],r.map(x=>[ascii(x.x),x.x,x.odd?'Impar':'Par',x.isPrime?'Sí':'No']));detail='Cada canal RGB se clasifica igual.';break;
 case 2:
  title='Cada cual en su sitio · Añadir la posición';
  explain='A la cantidad elegida por la regla se le suma la posición, empezando en cero, como hacía CustomCryptography.';
  formula='Desplazamiento propuesto = cantidad base + posición';
  visual=table(['Dato','Base','Posición','Total'],r.map(x=>[ascii(x.x),x.base,x.j,x.amount]));detail='En la imagen: grupos de 7 bytes.';break;
 case 3:
  title='¡Cambio de look! · Sumar o restar';
  explain='Primero intentamos sumar. Si el resultado queda fuera de 65–122, intentamos restar. Cuando tampoco cabe, elegimos un valor aleatorio dentro del rango y guardamos la diferencia exacta.';
  visual=table(['Dato','Operación real','Resultado'],r.map(x=>[ascii(x.x),x.choice==='alternativa aleatoria'?x.x+' → '+x.value+' (azar)':x.x+plusSigned(x.delta)+' = '+x.value,ascii(x.value)]));
  if(active.planetMode){
   explain='Aplicamos primero la regla original. Como queremos que el alias diga Planeta, calculamos una corrección por posición hasta obtener la letra deseada. Guardamos el desplazamiento total para poder invertirlo; la imagen aplica una corrección equivalente para formar Saturno.';
   formula='Corrección = objetivo − propuesta; desplazamiento total = propuesta − original + corrección';
   visual=table(['Dato','Propuesta original','Ajuste dirigido','Alias'],r.map(x=>[ascii(x.x),x.x+plusSigned(x.beforeFit-x.x)+' = '+x.beforeFit,x.beforeFit+plusSigned(x.correction)+' = '+x.value,ascii(x.value)]));
  }
  img=im.values;detail=(active.planetMode?'Saturno sintético · RGB transformado: ':'RGB transformado: ')+Array.from(img.slice(center,center+3)).join(', ');break;
 case 4:
  title='🪩 Purple Haze · Se llena la pista';
  explain='Se barajan las cantidades de ruido por posición. Si h es mayor que cero, se añaden h + 4 bytes aleatorios antes del dato transformado. El dato útil aparece al final de cada grupo.';
  formula='Ruido: 01–FE (hex.) · Cantidad h: '+r.map(x=>x.h).join(', ');
  visual=chunkGrid(w);
  img=im.cipher;packed=true;detail='Secuencia cifrada empaquetada como imagen; los últimos píxeles pueden incluir relleno de visualización.';break;
 case 5:
  title='¿Quién está en la lista? · Retirar el ruido';
  explain='La clave conserva cuántos bytes de ruido preceden a cada dato. Avanzamos ese número de posiciones y leemos el siguiente byte de la secuencia cifrada.';
  visual=table(['Posición','Saltar','Dato leído'],r.map(x=>[x.i+1,x.noiseCount,w.cipher[x.startCipher+x.noiseCount]+' ('+ascii(rw.picked[x.i])+')']));
  img=ri.picked;detail='Volvemos a '+fmt(ri.picked.length)+' valores RGB transformados.';break;
 case 6:
  title='Fuera disfraces · Revertir la operación';
  explain='Si sumamos un desplazamiento, lo restamos; si restamos, lo sumamos. El proyecto guardaba la clave y la dirección por carácter.';
  visual=table(['Cifrado','Operación inversa','Original'],r.map(x=>[ascii(rw.picked[x.i]),rw.picked[x.i]+plusSigned(-x.delta)+' = '+rw.plain[x.i],ascii(rw.plain[x.i])]));
  img=ri.plain;detail='RGB recuperado: '+Array.from(img.slice(center,center+3)).join(', ');break;
 default:
  title='💘 ¡Eras tú, galaxia! · Volver a leer';
  explain='Los valores originales se decodifican como texto, o se colocan otra vez en los píxeles de la imagen.';
  visual=tokenGrid(r.map(x=>[rw.plain[x.i],ascii(rw.plain[x.i])]));
  img=ri.plain;detail='Diferencias respecto al original: '+diff(image,ri.plain);break;
 }
 $('stepTitle').textContent=title;$('explain').textContent=explain;
 f.hidden=!formula;f.textContent=formula;box.append(visual);
 if(step===4)box.append(node('div','Gris = invitados de relleno (ruido) · destacado = dato','text-small text-muted'));
 draw($('stepImg'),img,packed);$('pixel').textContent=detail;
}
$('word').addEventListener('input',updateRecipe);
$('enc').addEventListener('click',runEncrypt);$('dec').addEventListener('click',runDecrypt);
$('random').addEventListener('click',()=>{setPlanetMode(false);recipe=makeRecipe(freshSeed());updateRecipe();});
$('planet').addEventListener('click',()=>{
 setPlanetMode(!planetMode);
 if(planetMode)$('word').value='GALAXIA';
 updateRecipe();
});
$('newImage').addEventListener('click',()=>{imageSeed=freshSeed();image=buildSynthetic(imageSeed);updateRecipe();});
$('toggle').addEventListener('click',()=>{const show=$('steps').hidden;$('steps').hidden=!show;$('toggle').setAttribute('aria-expanded',String(show));$('toggle').textContent=show?'Mostrar pasos':'Ocultar pasos';});
$('prev').addEventListener('click',()=>{step--;renderStep();});$('next').addEventListener('click',()=>{step++;renderStep();});
setPlanetMode(true);
updateRecipe();
