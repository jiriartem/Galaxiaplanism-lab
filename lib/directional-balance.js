// Modelo didáctico 2D: cuatro haces de fotones, no una simulación orbital.
export const C=299792458, EARTH_FLUX=1361, AU=149597870700;
export const planets=Object.freeze({
  mercury:{name:'Mercurio',radius:2439700,mass:3.3010e23,au:.387099,flux:9082.7,period:58.646,orbitDays:87.969,spin:1},
  venus:{name:'Venus',radius:6051800,mass:4.8673e24,au:.723332,flux:2601.3,period:243.0226,orbitDays:224.701,spin:-1,inertiaFactor:.337}
});
export const defaults=Object.freeze({outside:15,solarTop:49,outsideTop:25,reflection:25});
const fraction=x=>{if(!Number.isFinite(x)||x<0||x>100)throw new RangeError('Porcentaje fuera de rango');return x/100;};
// Radiación exterior común a ambos, una fracción de la irradiancia solar terrestre.
// Cada haz impacta a y=±R/2: el retorno colineal transfiere doble impulso,
// y la parte absorbida se reemite en dirección radial (momento angular nulo).
export function balance(planet,p=defaults){
  const r=planet.radius, area=Math.PI*r*r, b=r/2;
  const solar=area*planet.flux, outside=area*EARTH_FLUX*fraction(p.outside);
  const a=fraction(p.solarTop), e=fraction(p.outsideTop), f=fraction(p.reflection);
  const channels=[['Sol','Superior',solar*a,+1,+1],['Sol','Inferior',solar*(1-a),+1,-1],['Exterior','Superior',outside*e,-1,+1],['Exterior','Inferior',outside*(1-e),-1,-1]].map(([source,band,power,dx,dy])=>({source,band,power,dx,dy,returned:power*f,thermal:power*(1-f),torque:-dy*dx*b*power*(1+f)/C}));
  const torque=channels.reduce((sum,c)=>sum+c.torque,0), maxTorque=2*r*(solar+outside)/C;
  // El balance de fuerza radial exacto solo para emisión térmica local radial
  // no se presupone; mostramos en su lugar una cota general de fotones.
  const maxAcceleration=2*(solar+outside)/(C*planet.mass);
  const orbitalAcceleration=4*Math.PI*Math.PI*planet.au*AU/(planet.orbitDays*86400)**2;
  const zeroOutsideTop=outside>0?50*(1-solar*(1-2*a)/outside):null;
  return {solar,outside,channels,torque,maxTorque,maxAcceleration,orbitalAcceleration,zeroOutsideTop,relativeOutside:outside/solar,spinEffect:Math.abs(torque)<1e-10*maxTorque?0:Math.sign(torque)*planet.spin};
}
// Diferencia de duración del día basada en la amplitud publicada de ~20 min.
// La escala temporal es decisión del usuario, no una cadencia medida.
export function venusChange(days,minutes=20){
  if(!Number.isFinite(days)||days<=0||!Number.isFinite(minutes)||minutes<=0)throw new RangeError('Intervalo y diferencia positivos');
  const v=planets.venus,T=v.period*86400,I=v.inertiaFactor*v.mass*v.radius**2;
  const deltaL=I*2*Math.PI*minutes*60/(T*(T+minutes*60));
  const torque=deltaL/(days*86400), solarMax=2*v.radius*Math.PI*v.radius**2*v.flux/C;
  return {I,deltaL,torque,solarMax,ratio:torque/solarMax,minimumDays:deltaL/solarMax/86400};
}

// Umbrales de inversión del par (no del giro) variando el flujo exterior
// común. Los signos provienen de dos desequilibrios de dirección, no del
// porcentaje común de retorno. Con distinta irradiancia, sus ceros difieren.
export function signWindow(p=defaults){
  const solarBias=1-2*fraction(p.solarTop),outsideBias=2*fraction(p.outsideTop)-1;
  const opposing=solarBias*outsideBias<0;
  const thresholds=Object.fromEntries(Object.entries(planets).map(([k,planet])=>[k,opposing?-planet.flux*solarBias/outsideBias/EARTH_FLUX*100:null]));
  return {solarBias,outsideBias,opposing,thresholds,
    matchingWindow:opposing&&solarBias>0,
    simultaneousZero:solarBias===0&&(outsideBias===0||p.outside===0)};
}
// Mínimo extremadamente favorable de potencia por m² exterior para aportar
// la diferencia que ni todos los fotones solares en reflexión ideal cubrirían.
export function minimumOutsideForVenus(days){
  const v=venusChange(days);
  return Math.max(0,(v.ratio-1)*planets.venus.flux);
}
