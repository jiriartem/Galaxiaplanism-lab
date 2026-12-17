// M026. Esfera en el origen. Cámara en (x,y,d) con eje óptico paralelo a -Z.
export const defaults={turns:4,radius:1.6,advance:20,progress:1,memory:0,width:1,track:0};
export function sample(p,t){
  const angle=2*Math.PI*p.turns*t;
  const x=p.radius*Math.cos(angle), y=p.radius*Math.sin(angle);
  const d=24-p.advance*t;
  // El seguimiento centra la fuente. Sin seguimiento, la cámara conserva su orientación.
  return {x,y,d,u:p.track?0:-.9*x/d,v:p.track?0:-.9*y/d};
}
export function exposure(p,visit){
  const n=1200;
  for(let i=0;i<=Math.floor(p.progress*n);i++){
    const t=i/n;
    const weight=p.memory>0?Math.exp(-(p.progress-t)/p.memory):1;
    if(weight>.001)visit(sample(p,t),weight);
  }
}
export function simulate(w,h,params){
  const p={...defaults,...params},a=new Float32Array(w*h),b=new Float32Array(w*h);
  const size=Math.min(w,h),sigma=Math.max(.55,size*.005*p.width),r=Math.ceil(9*sigma);
  exposure(p,({u,v},weight)=>{
    const x=(w-1)/2+size*u,y=(h-1)/2-size*v;
    for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(h-1,y+r);j++)
      for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(w-1,x+r);i++){
        const q=((x-i)**2+(y-j)**2)/(2*sigma*sigma);
        a[j*w+i]+=weight*Math.exp(-q);
        b[j*w+i]+=weight*Math.exp(-q/9);
      }
  });
  return [a,b];
}