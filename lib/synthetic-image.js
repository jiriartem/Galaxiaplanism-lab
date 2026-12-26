import {runModel,seededRandom} from './runtime.js';
import {models} from '../demo/models.js';
import {normalize} from './image-metrics.js';

// Generador compartido por el analizador y la demostración de criptología.
export function createSyntheticImage(seed,{size:N=64,modelId,contrast='asinh',color=true}={}){
  const rand=seededRandom(seed),ids=Object.keys(models),randomId=ids[Math.floor(rand()*ids.length)];
  const id=modelId??randomId,m=models[id],p={...m.params};
  for(const [key,label,min,max,step] of m.controls)p[key]=Math.min(max,min+Math.round(rand()*(max-min)/step)*step);
  for(const key of ['radius','amplitude','radial','speed','wind'])if(key in p)p[key]*=.5;
  const [a,b]=runModel(m,N,N,p),base=normalize(a.map((v,i)=>(v+b[i])/2)),channel=normalize(b),sources=base.slice();
  const count=1+Math.floor(rand()*5);
  for(let j=0;j<count;j++){
    const cx=rand()*N,cy=rand()*N,r=1+rand()*5,amp=rand()*.35;
    for(let i=0;i<sources.length;i++)sources[i]+=amp*Math.exp(-((i%N-cx)**2+(Math.floor(i/N)-cy)**2)/(2*r*r));
  }
  const blur=arr=>Float32Array.from(arr,(v,i)=>{
    const x=i%N,y=Math.floor(i/N);
    return (4*v+arr[x?i-1:i]+arr[x<N-1?i+1:i]+arr[y?i-N:i]+arr[y<N-1?i+N:i])/8;
  });
  const observed=blur(sources).map(v=>Math.max(0,v+(rand()-.5)*.12)),clean=blur(observed);
  const stretch=v=>{v=Math.max(0,v);return Math.min(1,contrast==='log'?Math.log1p(9*v)/Math.log(10):contrast==='asinh'?Math.asinh(9*v)/Math.asinh(9):v)};
  const adjusted=clean.map(stretch);
  const stages=[['Modelo '+id,base],['Fuentes superpuestas',sources],['Óptica y ruido',observed],['Suavizado',clean],['Contraste',adjusted],['Composición final',adjusted]].map(([label,arr],j)=>{
    const rgba=new Uint8ClampedArray(4*arr.length);
    for(let i=0;i<arr.length;i++){
      const v=255*Math.min(1,Math.max(0,arr[i])),w=255*stretch(channel[i]);
      rgba.set(j===5&&color?[v,.7*v+.3*w,.45*v+.55*w,255]:[v,v,v,255],i*4);
    }
    return {label,rgba};
  });
  return {id,seed,size:N,parameters:p,stages,rgba:stages.at(-1).rgba};
}
