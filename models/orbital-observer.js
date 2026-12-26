// M027 · Modelo exploratorio de órbitas aparentes y halos de partículas.
export const defaults={distance:38,inclination:24,arms:3,planes:3,starSize:1.6,window:1};
export function apparentPosition(distance,day,phase=0){
  const earth=2*Math.PI*day/365.256;
  const period=365.256*Math.pow(distance,1.5);
  const object=2*Math.PI*day/period+phase;
  const x=distance*Math.cos(object)-Math.cos(earth);
  const y=distance*Math.sin(object)-Math.sin(earth);
  return {x,y,longitude:Math.atan2(y,x),distance:Math.hypot(x,y),objectAngle:object,earthAngle:earth};
}
export function retrogradeTrack(distance,days=365.256*2,count=900,phase=0){
  return Array.from({length:count+1},(_,i)=>apparentPosition(distance,days*i/count,phase));
}
export function haloParticles(p,count=3800,seed=27){
  let s=seed>>>0;const rand=()=>((s=(1664525*s+1013904223)>>>0)/4294967296);
  const out=[], arms=Math.max(1,p.arms|0), planes=Math.max(1,p.planes|0);
  for(let i=0;i<count;i++){
    const r=.10+Math.sqrt(rand())*.88,plane=i%planes,arm=(i%arms),phase=2*Math.PI*rand();
    const target=2*Math.PI*arm/arms+2*Math.log(r+.08);
    const spread=.10+.12*r;
    const angle=target+(rand()-.5)*spread;
    const z=(rand()-.5)*(.08+.48*(plane+1)/planes)+Math.sin(angle*2+plane)*.055;
    const inc=(p.inclination||0)*Math.PI/180,turn=plane*Math.PI*(3-Math.sqrt(5));
    const x=r*Math.cos(angle),y=r*Math.sin(angle);
    const yy=y*Math.cos(inc)-z*Math.sin(inc),zz=y*Math.sin(inc)+z*Math.cos(inc);
    out.push({x:x*Math.cos(turn)-zz*Math.sin(turn),y:yy,z:x*Math.sin(turn)+zz*Math.cos(turn),arm,plane,alpha:.18+rand()*.65,size:(.45+rand()*1.25)*(p.starSize||1)});
  }
  return out;
}
export function simulate(w,h,p){
  const a=new Float32Array(w*h),b=new Float32Array(w*h),particles=haloParticles(p,2600),scale=Math.min(w,h)*.42;
  for(const q of particles){const x=Math.round(w/2+q.x*scale),y=Math.round(h/2-q.y*scale);if(x<1||y<1||x>=w-1||y>=h-1)continue;const i=y*w+x;a[i]+=q.alpha*q.size;b[i]+=q.alpha*.45;}
  return [a,b];
}
