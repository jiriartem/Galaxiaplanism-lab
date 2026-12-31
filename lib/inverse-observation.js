// Observation sandbox v1.3: display rasters and deliberately idealized synthetic fields.
// The same image transform is applied to every hypothesis; no photometric calibration.
export const N=64;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function raster(data,n=N){
  if(data.length!==n*n || Array.from(data).some(v=>!Number.isFinite(v)||v<0)) throw new Error('Campo no válido');
  return Float64Array.from(data);
}
export function normalize(a){let max=0;for(const x of a)max=Math.max(max,x);return Float64Array.from(a,x=>max?x/max:0);}
export function rmse(a,b){
  if(a.length!==b.length||!a.length)throw new Error('Campos de distinto tamaño');
  return Math.sqrt(a.reduce((s,x,i)=>s+(x-b[i])**2,0)/a.length);
}
export function gaussian(a,sigma,n=N){
  if(sigma<=0)return Float64Array.from(a);
  const r=Math.ceil(3*sigma),w=Array.from({length:2*r+1},(_,i)=>Math.exp(-((i-r)**2)/(2*sigma*sigma)));
  const sum=w.reduce((x,y)=>x+y,0);const h=new Float64Array(n*n),out=new Float64Array(n*n);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let j=-r;j<=r;j++){
    if(x+j>=0&&x+j<n)h[y*n+x]+=a[y*n+x+j]*w[j+r]/sum;
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let j=-r;j<=r;j++){
    if(y+j>=0&&y+j<n)out[y*n+x]+=h[(y+j)*n+x]*w[j+r]/sum;
  }
  return out;
}
function sample(a,x,y,n){
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;let v=0;
  for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
    const u=ix+dx,t=iy+dy;
    if(u>=0&&u<n&&t>=0&&t<n)v+=a[t*n+u]*(dx?fx:1-fx)*(dy?fy:1-fy);
  }return v;
}
export function seeded(seed){let state=seed>>>0;return ()=>{state=(1664525*state+1013904223)>>>0;return state/4294967296;};}
export function observe(a,{distance=1,blur=0,rotation=0,noise=0,seed=1}={},n=N){
  if(![distance,blur,rotation,noise].every(Number.isFinite)||distance<=0||blur<0||noise<0)throw new Error('Parámetros no válidos');
  const c=(n-1)/2,rad=rotation*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad),out=new Float64Array(n*n);
  // Integrate a regular subpixel grid when a source becomes smaller than the detector sample.
  const sub=Math.min(12,Math.max(1,Math.ceil(distance)));
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    let sum=0;
    for(let j=0;j<sub;j++)for(let i=0;i<sub;i++){
      const u=(x-c+(i+.5)/sub-.5)*distance,v=(y-c+(j+.5)/sub-.5)*distance;
      sum+=sample(a,c+u*cs+v*sn,c-u*sn+v*cs,n);
    }out[y*n+x]=sum/(sub*sub);
  }
  const blurred=gaussian(out,blur/2.35482,n),rand=seeded(seed);
  return blurred.map(v=>Math.max(0,v+noise*(rand()-.5)));
}
export function describe(a,threshold=.5,n=N){
  const norm=normalize(a);let sum=0,sx=0,sy=0,count=0,edge=0;
  for(let i=0;i<a.length;i++){const x=i%n,y=Math.floor(i/n);sum+=a[i];sx+=a[i]*x;sy+=a[i]*y;if(norm[i]>=threshold&&norm[i]>0)count++;if(x)edge+=Math.abs(norm[i]-norm[i-1]);if(y)edge+=Math.abs(norm[i]-norm[i-n]);}
  return {sum,diameter:2*Math.sqrt(count/Math.PI),centroidX:sum?sx/sum:0,centroidY:sum?sy/sum:0,texture:edge/a.length};
}
export function commonFrame(a,pixels,diameter=40,n=N){
  if(!pixels||pixels<=0)throw new Error('Sin diámetro gráfico de referencia');
  return observe(a,{distance:pixels/diameter},n);
}
// Two projected luminous disks, with two hot spots tied to each component.
// The single disk uses exactly the same four projected spot positions, widths
// and pair intensities; only the underlying envelope and overlap differ.
export const pairDefaults=Object.freeze({separation:.8,angle:0,spotWidth:5,contrast:1,blur:4,mix:.5,balance:1});
export function pairScene(kind,parameters={},n=N){
  if(!['single','double'].includes(kind))throw new Error('Hipótesis desconocida');
  const {separation,angle,spotWidth,contrast,blur,mix,balance}={...pairDefaults,...parameters};
  if(![separation,angle,spotWidth,contrast,blur,mix,balance].every(Number.isFinite)||separation<0||separation>2||spotWidth<=0||contrast<0||blur<0||mix<0||mix>1||balance<=0)throw new Error('Parámetros de las esferas no válidos');
  const out=new Float64Array(n*n),centre=(n-1)/2,R=n*20/N,r=R/(1+separation/2),shift=r*separation/2;
  const rad=angle*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad),sigma=spotWidth*n/N/2.35482;
  const spots=[[-shift-.23*r,-.43*r],[-shift-.13*r,.43*r],[shift+.13*r,-.43*r],[shift+.23*r,.43*r]];
  const mask=(x,y,cx,radius)=>{
    const q=((x-cx)**2+y*y)/(radius*radius);
    return q>=1?0:Math.min(1,Math.sqrt(Math.max(0,1-q))/.22);
  };
  const surface=(x,y,cx,radius)=>{
    const q=((x-cx)**2+y*y)/(radius*radius);
    return q>=1?0:.32+.32*Math.sqrt(Math.max(0,1-q));
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=(x-centre)*cs+(y-centre)*sn,v=-(x-centre)*sn+(y-centre)*cs;
    const g=spots.map(([sx,sy])=>Math.exp(-((u-sx)**2+(v-sy)**2)/(2*sigma*sigma)));
    if(kind==='single'){
      const m=mask(u,v,0,R);
      // The balance changes the brightness of the same two pairs in both models.
      out[y*n+x]=m*(surface(u,v,0,R)*(1+balance)/2+contrast*(g[0]+g[1]+balance*(g[2]+g[3])));
    }else{
      const a=mask(u,v,-shift,r),b=mask(u,v,shift,r);
      const left=a*(surface(u,v,-shift,r)+contrast*(g[0]+g[1]));
      const right=balance*b*(surface(u,v,shift,r)+contrast*(g[2]+g[3]));
      // Interpolate between a moderated mixture and an additive projection.
      out[y*n+x]=(left+right)/(1+(1-mix)*Math.min(a,b));
    }
  }
  return gaussian(out,blur*n/N/2.35482,n);
}
export function comparePairScenes(reference,settings={}){
  const normalized=normalize(reference);
  return ['single','double'].map(kind=>{
    const params={...pairDefaults,...settings},field=pairScene(kind,params);
    return {kind,settings:params,field,error:rmse(normalize(field),normalized)};
  });
}
// Same finite search for both envelopes. Spot contrast, width, blending and
// resolution are held fixed; never search against a reserved epoch.
export function fitPairScenes(reference,settings={},grid={}){
  const separations=grid.separations??[0,.25,.5,.75,1,1.25,1.5,1.75];
  const angles=grid.angles??Array.from({length:12},(_,i)=>i*30);
  const normalized=normalize(reference),best={single:null,double:null};
  for(const separation of separations)for(const angle of angles){
    const params={...pairDefaults,...settings,separation,angle};
    for(const kind of ['single','double']){
      const field=pairScene(kind,params),error=rmse(normalize(field),normalized);
      if(!best[kind]||error<best[kind].error)best[kind]={kind,settings:params,field,error};
    }
  }
  return {models:[best.single,best.double],attempts:separations.length*angles.length};
}
export function evaluatePairEpochs(models,reference){
  const normalized=normalize(reference);
  return models.map(m=>({kind:m.kind,error:rmse(normalize(m.field),normalized)}));
}
export const bands=['visible','infrarrojo','radio'];
export const families=['disco','emisores','combinado','irregular'];
// Toy projections of a rotating sphere. Band response is defined here, not a stellar spectrum.
export function scene(family,{band='visible',angle=0,time=0}={},n=N){
  const out=new Float64Array(n*n),c=(n-1)/2,R=n*.36;
  const phase=(angle+time*18)*Math.PI/180;
  const centres=[[.6,.24,.76],[-.65,-.31,.69],[.1,.72,.69],[-.24,-.65,.72],[.8,-.25,-.54]];
  const weights=band==='radio'?[.75,.8,.55,.7,.8]:band==='infrarrojo'?[.25,.45,.6,.4,.35]:[.8,.4,-.48,.55,.4];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const X=(x-c)/R,Y=(y-c)/R,q=X*X+Y*Y;
    if(q>1)continue;
    const Z=Math.sqrt(1-q),u=X*Math.cos(phase)+Z*Math.sin(phase),v=Y,z=-X*Math.sin(phase)+Z*Math.cos(phase);
    if(family==='irregular'&&q>.76+.14*Math.cos(3*Math.atan2(Y,X)+phase))continue;
    let val=.43+.18*Z;
    if(family==='emisores'||family==='combinado')for(let i=0;i<centres.length;i++){
      const [a,b,d]=centres[i],dist=(u-a)**2+(v-b)**2+(z-d)**2;
      val+=weights[i]*Math.exp(-dist/.09);
    }
    if(family==='combinado')val+=.13*Math.sin(15*u+6*v)*Math.cos(11*z-5*v);
    if(family==='irregular')val+=.17*Math.sin(8*u+2*v)*Math.cos(5*z);
    if(band==='radio')val+=.12*(1-Z);
    out[y*n+x]=Math.max(0,val);
  }return out;
}
export function syntheticObservation(family,settings){
  return observe(scene(family,settings),settings);
}
export function rankHypotheses(records){
  return families.map(family=>{
    const residuals=records.map(record=>rmse(normalize(syntheticObservation(family,record.settings)),normalize(record.field)));
    return {family,residuals,error:residuals.length?Math.sqrt(residuals.reduce((s,e)=>s+e*e,0)/residuals.length):null};
  }).sort((a,b)=>(a.error??Infinity)-(b.error??Infinity));
}
// Humorous feedback has explicit, reproducible criteria in this synthetic experiment.
export const trophies=[
  {id:'bartolo',icon:'🎯',title:'La flauta de Bartolo',description:'Has acertado, aunque todavía no sabemos por qué.'},
  {id:'punteria',icon:'🧐',title:'Demasiada puntería',description:'Tu modelo explica los datos. Sospechosamente bien.'},
  {id:'pulpo',icon:'🦑',title:'Pulpo como animal de compañía',description:'El modelo ha necesitado demasiados parámetros.'},
  {id:'houston',icon:'💥',title:'Houston, tenemos una hipótesis',description:'La explicación funcionaba hasta que cambiamos de observador.'},
  {id:'metedura',icon:'🏅',title:'Metedura de pata reproducible',description:'Enhorabuena. Al menos sabemos cómo volver a equivocarnos.'},
  {id:'duda',icon:'🧠',title:'Doctor Honoris Duda',description:'Has sabido reconocer que faltaba información.'},
  {id:'empacho',icon:'📚',title:'Doctor Honoris Empacho',description:'Has sabido reconocer qué datos sobraban para esta pregunta. Hasta el disco duro ha respirado.'},
  {id:'sesgos',icon:'🪞',title:'Inspector de sesgos',description:'Has encontrado un sesgo. Resulta que el observador también necesitaba calibración.'},
  {id:'arqueologo',icon:'🏺',title:'Arqueólogo de fotones',description:'Has comparado épocas sin obligar al pasado a darte la razón. El archivo te saluda.'}
];
const position=s=>((s.angle??0)%360+360)%360;
const angleGap=(a,b)=>{const d=Math.abs(position(a)-position(b));return Math.min(d,360-d);};
// A comparison at a different viewing angle alone must keep these conditions fixed.
const sameSetup=(a,b)=>['band','time','distance','blur','noise'].every(k=>a[k]===b[k]);
const meanError=values=>{const v=values.filter(x=>x!=null);return v.length?Math.sqrt(v.reduce((sum,e)=>sum+e*e,0)/v.length):null;};
const sampleError=(a,b)=>rmse(normalize(a),normalize(b));

// Repetitions add noise realizations, but not new coverage in this experiment.
const sameCapture=(a,b)=>sameSetup(a.settings,b.settings)&&angleGap(a.settings,b.settings)===0;
export function repeatedCaptureIndices(records){
  const first=[],repeated=[];
  records.forEach((r,i)=>{
    if(r.reserved||r.archived)return;
    if(first.some(a=>sameCapture(a,r)))repeated.push(i);
    else first.push(r);
  });
  return repeated;
}

export function biasEvidence(kind,train,hold,archived=[]){
  if(!train.length)return null;
  if(kind==='seleccion'){
    const known=new Set(train.map(r=>r.settings.band)),outside=[...new Set(hold.map(r=>r.settings.band))].filter(b=>!known.has(b));
    if(known.size===1&&outside.length)return 'La comparación solo contiene '+[...known].join(', ')+'; la reserva aporta '+outside.join(', ')+'. Detectaste un riesgo de selección por banda.';
  }
  if(kind==='ponderacion'){
    const n=repeatedCaptureIndices([...train,...archived.map(r=>({...r,archived:false}))]).length;
    if(n)return n+' captura(s) repiten la misma configuración. Contarlas con igual peso puede sobrerrepresentar esa posición, banda y época.';
  }
  if(kind==='circularidad')return 'Las familias candidatas y las observaciones sintéticas usan el mismo generador y las mismas semillas. Detectaste el riesgo de confundir una comprobación interna con evidencia independiente.';
  return null;
}

const knownText=v=>typeof v==='string'&&v.trim().length>0&&!/^(no indicad[oa]|procedencia no indicada|objeto sin identificar|sin dato)$/i.test(v.trim());
export function historicalComparison(source,target){
  const sameObject=knownText(source?.object)&&knownText(target?.object)&&source.object.trim().toLowerCase()===target.object.trim().toLowerCase();
  const differentRecords=!!source?.id&&!!target?.id&&source.id!==target.id;
  const dated=knownText(source?.epoch)&&knownText(target?.epoch)&&source.epoch.trim()!==target.epoch.trim();
  const credited=knownText(source?.credit)&&knownText(target?.credit);
  const knownBands=knownText(source?.band)&&knownText(target?.band);
  const eligible=Boolean(sameObject&&differentRecords&&dated&&credited&&knownBands);
  return {eligible,sameObject:Boolean(sameObject),differentRecords,dated,credited,knownBands,
    sameBand:knownBands?source.band.trim().toLowerCase()===target.band.trim().toLowerCase():null,
    publicationDate:[source?.epoch,target?.epoch].some(v=>typeof v==='string'&&/publicación/i.test(v)),
    morphometry:source?.diskPixels>0&&target?.diskPixels>0,
    reason:eligible?'Dos registros del mismo objeto con fechas distintas, bandas y créditos identificados.':!sameObject?'Selecciona dos registros del mismo objeto identificado.':!differentRecords||!dated?'Selecciona imágenes distintas con fechas o épocas registradas diferentes.':!knownBands?'Identifica las bandas de ambos registros.':'Identifica la procedencia o crédito de ambas imágenes.'};
}
export function historyTrophy(source,target,notes){
  const c=historicalComparison(source,target);
  if(!c.eligible||!['permanence','change','provenance'].every(k=>typeof notes?.[k]==='string'&&notes[k].trim().length>0))return null;
  return {id:'arqueologo',reason:'Comparaste '+source.object+': '+source.epoch+' ↔ '+target.epoch+'. '+(c.sameBand?'Banda indicada coincidente.':'Bandas distintas.')+' '+(c.publicationDate?'Una fecha es de publicación; no se presupone que sea la de captura. ':'')+(!c.morphometry?'Comparación cualitativa; falta diámetro gráfico utilizable. ':'')+'Quedaron registradas semejanzas, diferencias y la revisión de procedencia. Las notas son una interpretación del participante.'};
}

// Deliberately naive competitors, not extra astrophysical families.
// The fixed photograph only predicts the same band/time/instrument settings.
// A pixel-memory model fits one field per distinct setup and angle, then
// uses the nearest stored angle at the same setup, without fitting the reserve.
export function memoryHypotheses(train,hold=[]){
  if(!train.length)return [];
  const first=train[0],groups=[];
  for(const record of train){
    let group=groups.find(g=>sameSetup(g.settings,record.settings)&&angleGap(g.settings,record.settings)===0);
    if(!group){group={settings:record.settings,sum:new Float64Array(record.field.length),count:0};groups.push(group);}
    for(let i=0;i<group.sum.length;i++)group.sum[i]+=record.field[i];
    group.count++;
  }
  for(const group of groups)group.field=group.sum.map(v=>v/group.count);
  const fixed=record=>sameSetup(first.settings,record.settings)?first.field:null;
  const memory=record=>{
    let best=null,delta=Infinity;
    for(const group of groups)if(sameSetup(group.settings,record.settings)){
      const gap=angleGap(group.settings,record.settings);
      if(gap<delta){best=group;delta=gap;}
    }
    return best?.field??null;
  };
  return [
    {family:'foto',parameters:0,storedValues:first.field.length,predict:fixed},
    {family:'pulpo',parameters:groups.reduce((sum,g)=>sum+g.field.length,0),storedValues:0,predict:memory}
  ].map(({predict,...model})=>{
    const errors=rows=>rows.map(r=>{const field=predict(r);return field?sampleError(field,r.field):null;});
    const residuals=errors(train),reserveResiduals=errors(hold);
    return {...model,residuals,error:meanError(residuals),reserveResiduals,reserveError:meanError(reserveResiduals)};
  });
}
export function gameTrophies({guess,truth,train,hold,ranking,reserve,strategies,archived=[],bias=''}){
  const found=[];
  const grant=(id,reason)=>{if(!found.some(t=>t.id===id))found.push({id,reason});};
  const redundant=archived.filter(r=>train.some(t=>sameCapture(t,r))).length;
  if(redundant)grant('empacho','Apartaste '+redundant+' repetición(es) de configuraciones ya cubiertas. Conservas las condiciones y semillas en el cuaderno para reproducirlas; pueden servir para estudiar el ruido.');
  const detected=biasEvidence(bias,train,hold,archived);
  if(detected)grant('sesgos',detected);
  if(!guess){
    grant('duda','Has dejado abierta la identificación en lugar de elegir una familia.');
    return found;
  }
  const family=families.includes(guess),strategy=strategies.find(m=>m.family===guess);
  const fit=family?ranking.find(m=>m.family===guess):strategy;
  const validation=family?reserve.find(m=>m.family===guess)?.residuals:strategy?.reserveResiduals;
  const num=v=>v.toLocaleString('es-ES',{maximumFractionDigits:5});
  // These thresholds are illustrative game rules, not statistical significance.
  const tight=.005,good=.015,breakdown=.025;
  if(family&&guess===truth)grant('bartolo','La familia elegida coincide con la oculta; acertar aquí no identifica un mecanismo físico.');
  if(fit?.error!=null&&fit.error<=tight&&fit.residuals.every(e=>e!=null)){
    grant('punteria','RMSE de comparación: '+num(fit.error)+'. '+(family?'La familia comparte el generador y la semilla del ruido con los datos del juego.':'La estrategia reutiliza los tonos de las propias imágenes de comparación.'));
  }
  if(guess==='pulpo'&&strategy?.parameters>0)grant('pulpo',strategy.parameters.toLocaleString('es-ES')+' coeficientes de píxel ajustados; '+train.length+(train.length===1?' observación':' observaciones')+' de comparación. Memorizar no equivale a predecir.');
  // Only award the observer failure if a reserved view changes angle alone
  // relative to a well reproduced capture, and the residual actually increases.
  let failure=null;
  if(fit&&validation){
    for(let j=0;j<hold.length&&!failure;j++){
      const after=validation[j];
      if(after==null)continue;
      for(let i=0;i<train.length;i++){
        const before=fit.residuals[i],a=train[i].settings,b=hold[j].settings;
        if(before!=null&&before<=good&&after>=Math.max(breakdown,3*before)&&sameSetup(a,b)&&angleGap(a,b)>0){
          failure={i,j,before,after,from:position(a),to:position(b)};break;
        }
      }
    }
  }
  if(failure){
    grant('houston','De '+failure.from+'° a '+failure.to+'°: RMSE '+num(failure.before)+' → '+num(failure.after)+'. Misma banda, tiempo, distancia, resolución y nivel de ruido; nueva semilla.');
  }
  if(family&&guess!==truth)grant('metedura','La familia elegida era distinta de la oculta. Las posiciones, semillas y parámetros quedan anotados.');
  else if(failure)grant('metedura','La predicción fallida queda registrada con las condiciones del ensayo y la reserva.');
  return found;
}
// Same angular diameter, alternative geometry: D/d=theta, parallax and relative luminosity.
export function distanceHypothesis(ly,mas=59.8,reference=55*3.26156){
  if(!Number.isFinite(ly)||ly<=0||!Number.isFinite(mas)||mas<=0)throw new Error('Distancia inválida');
  const pc=ly/3.26156,au=mas*pc/1000;
  return {ly,diameterSolar:au/0.00930094,parallaxMas:1000/pc,luminosityRatio:(ly/reference)**2,cellAU:13.1*pc/1000};
}
