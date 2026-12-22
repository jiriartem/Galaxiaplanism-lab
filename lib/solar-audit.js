// Calculadoras conceptuales. No son un ajuste de efemérides ni de mapas de Planck.
export const C=299792458;
export const AU=149597870700;
export const GM_SUN=1.32712440018e20;
export const LAMBDA=1.1e-52; // m^-2; valor cosmológico ilustrativo
export const SOLAR_LINE=Object.freeze({observed:639,uncertainty:14,predicted:633.1}); // González Hernández et al. 2020, m/s equivalentes
export function solarResidual(correction=0){
  const corrected=SOLAR_LINE.observed-correction;
  return {corrected,z:corrected/C,residual:corrected-SOLAR_LINE.predicted,sigma:(corrected-SOLAR_LINE.predicted)/SOLAR_LINE.uncertainty};
}
export function annualDipole(phaseDeg,speed=29.78){
  const projection=speed*1000*Math.cos(phaseDeg*Math.PI/180);
  return {radial:projection/1000,mK:2.725*projection/C*1000};
}
export function rangeAudit(distanceAU,delayUs,angleArcsec){
  const d=distanceAU*AU, dr=C*delayUs*1e-6/2, a=35*Math.PI/180,b=25*Math.PI/180;
  const da=angleArcsec*Math.PI/(180*3600);
  const position=(r,alpha)=>[r*Math.cos(b)*Math.cos(alpha),r*Math.cos(b)*Math.sin(alpha),r*Math.sin(b)];
  const p=position(d,a),q=position(d+dr,a+da);
  const delta=q.map((v,i)=>(v-p[i])/1000);
  return {delta,spatial:Math.hypot(...delta),radialKm:dr/1000,lookbackDeltaUs:-delayUs/2,flightSeconds:d/C};
}
export function lambdaScale(distanceAU){
  const r=AU*distanceAU;
  const sun=GM_SUN/r**2,lambda=LAMBDA*C**2*r/3;
  return {sun,lambda,ratio:lambda/sun};
}
