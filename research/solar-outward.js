import {solarResidual,SOLAR_LINE,annualDipole,rangeAudit,lambdaScale} from '../lib/solar-audit.js';
const $=id=>document.getElementById(id);
const fmt=(n,d=2)=>Math.abs(n)<.5*10**(-d)?'0':n.toLocaleString('es-ES',{maximumFractionDigits:d});
const sign=(n,d=2)=>n>0?'+'+fmt(n,d):fmt(n,d);
const exp=n=>n.toExponential(2).replace('.',',');
const svgNS='http://www.w3.org/2000/svg';
function el(svg,tag,attrs,content){const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(content!=null)e.textContent=content;svg.append(e);return e}
function line(svg,x1,y1,x2,y2,stroke='#6d84a2',width=1,dash=''){return el(svg,'line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash})}
function label(svg,x,y,t,fill='#dce8f8',size=11,anchor='start'){return el(svg,'text',{x,y,fill,'font-size':size,'text-anchor':anchor},t)}
function dot(svg,x,y,r,fill){return el(svg,'circle',{cx:x,cy:y,r,fill})}
function output(id,v){$(id).value=v}
function solar(){
  const p=solarResidual(+$('solarCorrection').value);
  output('solarValue',fmt(p.corrected,1)+' m/s');output('solarDelta',sign(p.residual,1)+' m/s');output('solarSigma',sign(p.sigma)+' σ');output('solarZ',exp(p.z));
  const svg=$('solarPlot');svg.replaceChildren();
  const x=v=>30+280*(v-575)/115;
  line(svg,30,74,310,74);for(const v of [580,600,620,640,660,680]){line(svg,x(v),74,x(v),78);label(svg,x(v),89,''+v,'#a8b7cc',9,'middle')}
  line(svg,x(SOLAR_LINE.predicted),10,x(SOLAR_LINE.predicted),74,'#8bc5ff',1.8,'3 3');
  label(svg,8,16,'Predicción 633,1','#8bc5ff',10);dot(svg,x(SOLAR_LINE.predicted),18,4,'#8bc5ff');
  line(svg,x(SOLAR_LINE.observed-SOLAR_LINE.uncertainty),37,x(SOLAR_LINE.observed+SOLAR_LINE.uncertainty),37,'#e5bf74',3);dot(svg,x(SOLAR_LINE.observed),37,5,'#e5bf74');
  label(svg,8,34,'Publicado','#e5bf74',10);
  line(svg,x(p.corrected-SOLAR_LINE.uncertainty),58,x(p.corrected+SOLAR_LINE.uncertainty),58,'#fc9eae',2);dot(svg,x(p.corrected),58,5,'#fc9eae');
  label(svg,8,54,'Hipotético','#fc9eae',10);
}
function cmb(){
  const phase=+$('phase').value,p=annualDipole(phase);
  output('cmbVelocity',sign(p.radial,2)+' km/s');output('cmbTemperature',sign(p.mK,3)+' mK');
  const svg=$('cmbPlot');svg.replaceChildren();
  const x=d=>32+286*d/360,y=m=>91-55*m/.3;
  label(svg,10,16,'ΔT orbital · dirección fija','#dce8f8',12);
  for(const a of [-.3,0,.3]){line(svg,32,y(a),318,y(a),'#445773',1,a===0?'':'3 4');label(svg,27,y(a)+4,fmt(a,1),'#a8b7cc',10,'end')}
  let path='';for(let d=0;d<=360;d+=3){path+=(d?' L':'M')+x(d)+' '+y(annualDipole(d).mK)}
  el(svg,'path',{d:path,stroke:'#78bdf5','stroke-width':2.5,fill:'none'});
  line(svg,x(phase),25,x(phase),148,'#e5bf74',1.2,'3 3');dot(svg,x(phase),y(p.mK),5,'#e5bf74');
  [0,90,180,270,360].forEach(t=>label(svg,x(t),165,t+'°','#a8b7cc',10,'middle'));
}
function range(){
  const p=rangeAudit(+$('distance').value,+$('delay').value,+$('angle').value);
  ['dx','dy','dz'].forEach((k,i)=>output(k,sign(p.delta[i],2)));output('dt',sign(p.lookbackDeltaUs,1));
  $('rangeSummary').textContent='Error en el rango: '+sign(p.radialKm)+' km · separación espacial: '+fmt(p.spatial)+' km · tiempo de vuelo ideal: '+fmt(p.flightSeconds,1)+' s.';
  const svg=$('rangePlot');svg.replaceChildren();
  label(svg,8,15,'Residuo XYZ · ampliación local','#dce8f8',12);
  const o=[170,93],proj=([x,y,z])=>[.8*x+.6*y,-.3*x+.4*y-.866*z];
  const axes=[[1,0,0],[0,1,0],[0,0,1]];
  for(let i=0;i<3;i++){const [x,y]=proj(axes[i]);line(svg,o[0]-x*45,o[1]-y*45,o[0]+x*75,o[1]+y*75,'#617895',1);label(svg,o[0]+x*80,o[1]+y*80+4,['X','Y','Z'][i],'#dce8f8',11)}
  const [dx,dy]=proj(p.delta),n=Math.hypot(dx,dy),s=n>1e-8?Math.min(1e6,60/n):0;
  const px=o[0]+dx*s,py=o[1]+dy*s;
  dot(svg,...o,7,'#8bc5ff');line(svg,...o,px,py,'#f5a4ac',2);dot(svg,px,py,4,'#f5a4ac');
  label(svg,10,150,'Azul: referencia · rosa: cálculo','#b1c2d7',10);
  label(svg,10,163,n>1e-8?'Escala local: '+fmt(s,5)+' px/km proyectado':'Coincidencia en proyección','#a8b7cc',10);
}
function lambda(){
  const p=lambdaScale(+$('lambdaDistance').value);
  output('solarGravity',exp(p.sun));output('lambdaGravity',exp(p.lambda));output('lambdaRatio',exp(p.ratio));
  const svg=$('lambdaPlot');svg.replaceChildren();
  const x=v=>31+280*(Math.log10(v)+27)/27;
  line(svg,31,76,311,76);for(const tick of [-25,-20,-15,-10,-5,0]){const xx=x(10**tick);line(svg,xx,76,xx,80);label(svg,xx,94,'10^'+tick,'#a8b7cc',9,'middle')}
  line(svg,31,26,x(p.sun),26,'#84baf1',5);dot(svg,x(p.sun),26,5,'#84baf1');label(svg,8,15,'Sol','#84baf1',11);
  line(svg,31,57,x(p.lambda),57,'#e5bf74',5);dot(svg,x(p.lambda),57,5,'#e5bf74');label(svg,8,45,'Λ','#e5bf74',11);
  label(svg,330,66,'m/s²','#a8b7cc',9,'end');
}
$('solarCorrection').addEventListener('input',solar);$('phase').addEventListener('input',cmb);
['distance','delay','angle'].forEach(id=>$(id).addEventListener('input',range));
$('clearRange').onclick=()=>{$('delay').value=0;$('angle').value=0;range()};
$('lambdaDistance').addEventListener('input',lambdaDistanceChange);
function lambdaDistanceChange(){lambda()}
solar();cmb();range();lambda();
