// Demostración conceptual: misma señal observada, distintas inferencias y errores numéricos.
// Distancia radial comóvil (modelos en expansión), o distancia estática (juguete).
export const H0 = 70; // km/s/Mpc
export const C = 299792.458; // km/s
export const HUBBLE_GYR = 3.0856775814913673e19 / H0 / 3.15576e16;
export const HUBBLE_GPC = C / H0 / 1000;
export const DEFAULTS = Object.freeze({redshift:1, extra:15, model:'coasting', digits:2, resolution:2, xTurns:9, yTurns:15, zTurns:24});
export function distanceTime(z, model, intervals=4096) {
  if(model==='static') return [HUBBLE_GPC*Math.log1p(z), -HUBBLE_GYR*Math.log1p(z)];
  let d=0,t=0;
  const h=z/intervals;
  for(let i=0;i<intervals;i++){
    const u=(i+.5)*h;
    const e=model==='coasting'?1+u:Math.sqrt(.3*(1+u)**3+.7);
    d+=1/e; t+=1/((1+u)*e);
  }
  return [HUBBLE_GPC*h*d, -HUBBLE_GYR*h*t];
}
const position=(d,t,pi)=> {
  const a=35*pi/180,b=25*pi/180;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  return [d*cb*ca,d*cb*sa,d*sb,t];
};
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
function rotate(v,axis,s,c){
  const [x,y,z,t]=v;
  if(axis===0)return [x,c*y-s*z,s*y+c*z,t];
  if(axis===1)return [c*x+s*z,y,-s*x+c*z,t];
  return [c*x-s*y,s*x+c*y,z,t];
}
export function traceError(p=DEFAULTS){
  const modelZ=Math.expm1((1-p.extra/100)*Math.log1p(p.redshift));
  const extraZ=Math.expm1(p.extra/100*Math.log1p(p.redshift));
  const baseline=position(...distanceTime(p.redshift,'standard'),Math.PI);
  const model=position(...distanceTime(modelZ,p.model),Math.PI);
  const estimatedDT=distanceTime(modelZ,p.model,2**p.resolution);
  const integrated=position(...estimatedDT,Math.PI);
  const pi=p.digits===9?Math.PI:Number(Math.PI.toFixed(p.digits));
  let v=position(...estimatedDT,pi);
  const steps=[{label:'Integración de distancia y tiempo',delta:diff(integrated,model)},{label:'Conversión de los ángulos',delta:diff(v,integrated)}];
  const turns=[p.xTurns,p.yTurns,p.zTurns];
  for(let axis=0;axis<3;axis++){
    const before=v;
    // Se ejecutan cuartos de vuelta consecutivos; la composición exacta es identidad.
    for(let i=0;i<4*turns[axis];i++){
      const a=pi/2;
      v=rotate(v,axis,Math.sin(a),Math.cos(a));
    }
    steps.push({label:'Vueltas sobre '+['X','Y','Z'][axis],delta:diff(v,before)});
  }
  const ops=4*turns.reduce((a,b)=>a+b,0);
  return {baseline,model,computed:v,modelDelta:diff(model,baseline),numericDelta:diff(v,model),totalDelta:diff(v,baseline),steps,modelZ,extraZ,pi,counts:{pi:2+ops,sin:2+ops,cos:2+ops},intervals:p.model==='static'?0:2**p.resolution};
}
