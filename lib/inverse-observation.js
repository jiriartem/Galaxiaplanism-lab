// Observation sandbox v1.0: display rasters and deliberately idealized synthetic fields.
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
// Same angular diameter, alternative geometry: D/d=theta, parallax and relative luminosity.
export function distanceHypothesis(ly,mas=59.8,reference=55*3.26156){
  if(!Number.isFinite(ly)||ly<=0||!Number.isFinite(mas)||mas<=0)throw new Error('Distancia inválida');
  const pc=ly/3.26156,au=mas*pc/1000;
  return {ly,diameterSolar:au/0.00930094,parallaxMas:1000/pc,luminosityRatio:(ly/reference)**2,cellAU:13.1*pc/1000};
}
