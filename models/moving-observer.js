// M025 · Geometría compartida por el laboratorio y la vista interactiva.
import {seededRandom} from '../lib/runtime.js';

const {sin,cos,PI,log,sqrt,hypot}=Math;
export const defaults={orbit:0,spin:0,height:4,radius:15,arms:3,zoom:1};
const cache=new Map();
export function disk(arms){
  arms=Math.max(1,Math.min(8,Math.round(arms)));
  if(!cache.has(arms)){
    const random=seededRandom(42);
    cache.set(arms,Array.from({length:4500},(_,i)=>{
      const r=6*sqrt(random());
      const a=i%arms*2*PI/arms+2*log(1+r)+(random()-.5)*.55;
      return [r*cos(a),r*sin(a),(random()-.5)*.32];
    }));
  }
  return cache.get(arms);
}

export function eye(p,t=p.orbit){
  return [p.radius*cos(t),p.radius*sin(t),3+p.height*sin(3*t)];
}

// Coordenadas de cámara con eje vertical Z y objetivo en el origen.
export function project(p,visit){
  const zEye=eye(p)[2], d=hypot(p.radius,zEye);
  const c=cos(p.orbit),s=sin(p.orbit),a=cos(p.spin),b=sin(p.spin);
  let i=0;
  for(const [x,y,z] of disk(p.arms)){
    const X=x*a-y*b,Y=x*b+y*a, radial=c*X+s*Y;
    const depth=d-(radial*p.radius+z*zEye)/d;
    if(depth>.01)visit((c*Y-s*X)*p.zoom/depth,
      (z*p.radius-radial*zEye)*p.zoom/(d*depth),X,Y,z,i);
    i++;
  }
}

// Dos mapas de densidad sintética, con interpolación bilineal.
export function simulate(w,h,params){
  const channels=[new Float32Array(w*h),new Float32Array(w*h)];
  project({...defaults,...params},(u,v,X,Y,z,i)=>{
    const x=(w-1)/2+u*w,y=(h-1)/2-v*w;
    const left=Math.floor(x),top=Math.floor(y);
    for(let j=top;j<=top+1;j++)for(let k=left;k<=left+1;k++){
      if(k>=0&&k<w&&j>=0&&j<h)
        channels[i%9===0?1:0][j*w+k]+=(1-Math.abs(x-k))*(1-Math.abs(y-j));
    }
  });
  return channels;
}