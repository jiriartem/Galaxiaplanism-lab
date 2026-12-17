// M025 · Geometría compartida por el laboratorio y la vista interactiva.
import {seededRandom} from '../lib/runtime.js';

const {sin,cos,PI,log,sqrt,hypot}=Math;
export const defaults={orbit:.52,spin:0,height:6,radius:15,arms:3,zoom:1};
// Una sola realización reproducible. Columnas: x, y, z, luz cálida y luz azul.
let lastArms,points;
export function disk(arms){
  arms=Math.max(1,Math.min(8,Math.round(arms)));
  if(lastArms===arms)return points;
  lastArms=arms;
  const rand=seededRandom(42), normal=()=>sqrt(-2*log(1-rand()))*cos(2*PI*rand());
  const spiral=(r,i)=>2*PI*(i%arms)/arms+3.65*log(1+r)+.06*sin(4*r+i%arms);
  points=[];
  function add(x,y,z,w,b){
    const light=.25+rand()**5*3;
    points.push([x,y,z,w*light,b*light]);
  }
  // Bulbo central y disco de fondo con caída radial suave.
  for(let i=0;i<5000;i++){
    const s=.075+.68*rand()**2;
    add(s*normal(),s*normal(),.63*s*normal(),1.65,.18);
  }
  for(let i=0;i<8500;i++){
    const r=6*rand()**.76,a=2*PI*rand(),f=(1-r/6)**.65;
    add(r*cos(a),r*sin(a),normal()*.14,f*.76,f*.52);
  }
  // Brazos con espesor variable y un borde exterior que se desvanece.
  for(let i=0;i<13500;i++){
    const r=.45+5.55*rand(),a=spiral(r,i)+normal()*(.084+.13/r);
    const f=Math.min(1,(6-r)/1.5,r/1.7)*(.82+.18*sin(8*r+i%arms)+.14*cos(16*r));
    add(r*cos(a),r*sin(a),normal()*.085,.28*f,1.04*f);
  }
  // Asociaciones compactas repartidas a lo largo de los brazos.
  for(let i=0;i<150;i++){
    const r=1+4.4*rand(),a=spiral(r,i)+normal()*.09,s=.028+.09*rand();
    const warm=rand()<.16;
    for(let j=0;j<20;j++)add(r*cos(a)+s*normal(),r*sin(a)+s*normal(),s*normal(),warm?1.3:.24,warm ? .64 : 1.55);
  }
  return points;
}

export function eye(p,t=p.orbit){
  return [p.radius*cos(t),p.radius*sin(t),3+p.height*sin(3*t)];
}

// Coordenadas de cámara con eje vertical Z y objetivo en el origen.
export function project(p,visit){
  const zEye=eye(p)[2], d=hypot(p.radius,zEye);
  const c=cos(p.orbit),s=sin(p.orbit),a=cos(p.spin),b=sin(p.spin);
  let i=0;
  for(const [x,y,z,warm,blue] of disk(p.arms)){
    const X=x*a-y*b,Y=x*b+y*a, radial=c*X+s*Y;
    const depth=d-(radial*p.radius+z*zEye)/d;
    if(depth>.01)visit((c*Y-s*X)*p.zoom/depth,
      (z*p.radius-radial*zEye)*p.zoom/(d*depth),X,Y,z,i,warm,blue);
    i++;
  }
}

// Suavizado separable en dos pasadas para la componente difusa.
function smooth(src,w,h,r){
  const tmp=new Float32Array(src.length),out=new Float32Array(src.length);
  const n=2*r+1;
  for(let j=0;j<h;j++){
    const row=j*w;
    let sum=0;
    for(let i=-r;i<w;i++){
      if(i+r<w)sum+=src[row+i+r];
      if(i>r)sum-=src[row+i-r-1];
      if(i>=0)tmp[row+i]=sum/n;
    }
  }
  for(let i=0;i<w;i++){
    let sum=0;
    for(let j=-r;j<h;j++){
      if(j+r<h)sum+=tmp[(j+r)*w+i];
      if(j>r)sum-=tmp[(j-r-1)*w+i];
      if(j>=0)out[j*w+i]=Math.max(0,sum/n);
    }
  }
  return out;
}

export function simulate(w,h,params,reference){
  const p={...defaults,...params};
  const channels=[new Float32Array(w*h),new Float32Array(w*h)];
  project(p,(u,v,X,Y,z,i,warm,blue)=>{
    if(reference&&i%5===0)reference(X,Y,z);
    const x=(w-1)/2+u*w,y=(h-1)/2-v*w;
    const left=Math.floor(x),top=Math.floor(y);
    for(let j=top;j<=top+1;j++)for(let k=left;k<=left+1;k++){
      if(k>=0&&k<w&&j>=0&&j<h){
        const weight=(1-Math.abs(x-k))*(1-Math.abs(y-j));
        channels[0][j*w+k]+=warm*weight;
        channels[1][j*w+k]+=blue*weight;
      }
    }
  });
  const r=Math.max(1,Math.round(w*.007)),scale=(w/400)**2;
  for(const field of channels){
    const haze=smooth(smooth(field,w,h,r),w,h,r);
    for(let i=0;i<field.length;i++){
      const light=scale*(.24*field[i]+.76*haze[i]);
      field[i]=Math.asinh(4*light)/7;
    }
  }
  return channels;
}

// Paleta ilustrativa compartida por el comparador y la cámara.
const response=Float32Array.from({length:4097},(_,i)=>1-Math.exp(-i/512));
function tone(x){return response[Math.min(4096,Math.round(512*x))]}
export function paintGalaxy(image,warm,blue,gain=1){
  for(let i=0;i<warm.length;i++){
    const a=warm[i]*gain,b=blue[i]*gain,j=i*4;
    image.data[j]=4+255*tone(2.55*a+.53*b);
    image.data[j+1]=8+247*tone(1.52*a+1.42*b);
    image.data[j+2]=19+236*tone(.56*a+3.1*b);
    image.data[j+3]=255;
  }
}