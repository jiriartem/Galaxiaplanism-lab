export function field(w,h,fn){return Float32Array.from({length:w*h},(_,i)=>fn((i%w-w/2)/w,(Math.floor(i/w)-h/2)/h))}
export function blur(a,w,h,s){const b=new Float32Array(a.length);const k=Math.ceil(3*s);if(s<=0)return a.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0,z=0;for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++){const q=Math.exp(-(i*i+j*j)/(2*s*s));z+=q;v+=q*a[Math.max(0,Math.min(h-1,y+j))*w+Math.max(0,Math.min(w-1,x+i))]}b[y*w+x]=v/z}return b}
export function gaussian(x,y,s){return Math.exp(-(x*x+y*y)/(2*s*s))}
