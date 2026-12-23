import {balance,planets,defaults,venusChange,signWindow,minimumOutsideForVenus,EARTH_FLUX} from '../lib/directional-balance.js';
const $=id=>document.getElementById(id);
const n=(x,d=1)=>x.toLocaleString('es-ES',{maximumFractionDigits:d});
const sci=x=>x===0?'0':x.toExponential(2).replace('.',',');
const sign=x=>x>0?'↺':x<0?'↻':'—';
const fields=Object.keys(defaults);
let detailed='venus';
const read=()=>Object.fromEntries(fields.map(k=>[k,Number($(k).value)]));
function graph(planet,m,k,p){
  const cx=160,cy=72,r=43,topY=cy-r/2,botY=cy+r/2;
  const max=m.solar+m.outside;
  const marker=(id,color)=>`<marker id="${id}-${k}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${color}"/></marker>`;
  const defs=`<defs>${marker('sun','#edba59')}${marker('ext','#70b8ff')}${marker('heat','#d6a5ff')}${marker('spin','#eff6ff')}</defs>`;
  const rays=m.channels.map(c=>{
    const y=c.dy>0?topY:botY, left=c.dx>0, x1=left?9:311, x2=left?cx-Math.sqrt(3)*r/2:cx+Math.sqrt(3)*r/2, color=left?'#edba59':'#70b8ff',mid=left?'sun':'ext';
    const line=c.power/max, w=1.2+8*line, opacity=c.power===0?.12:1, outgoing=c.returned>0?`<path d="M${x2} ${y+7} H${x1}" stroke="${color}" stroke-width="${1+6*c.returned/max}" stroke-dasharray="3 3" marker-end="url(#${mid}-${k})"/>`:'';
    const thermal=c.thermal>0?`<path d="M${x2} ${y} L${cx+(x2-cx)*1.48} ${cy+(y-cy)*1.48}" stroke="#d6a5ff" stroke-width="${.8+3*c.thermal/max}" stroke-dasharray="2 3" marker-end="url(#heat-${k})"/>`:'';
    return `<g fill="none" opacity="${opacity}"><path d="M${x1} ${y} H${x2}" stroke="${color}" stroke-width="${w}" marker-end="url(#${mid}-${k})"/>${outgoing}${thermal}</g><text x="${left?10:310}" y="${y-8}" text-anchor="${left?'start':'end'}" fill="${color}" font-size="12">${n(100*c.power/(c.source==='Sol'?m.solar:m.outside||1),0)}%</text>`;
  }).join('');
  const torqueArrow=m.spinEffect===0?'':`<path d="M${cx-22} ${cy+6} A23 23 0 1 ${m.torque>0?0:1} ${cx+17} ${cy+16}" fill="none" stroke="#eff6ff" stroke-width="2" marker-end="url(#spin-${k})"/>`;
  return `<svg viewBox="0 0 320 147" role="img" aria-label="${planet.name}: cuatro haces incidentes, retorno y emisión radial. Par ${sign(m.torque)}.">${defs}<text x="10" y="16" fill="#edba59" font-size="12">SOL →</text><text x="310" y="16" text-anchor="end" fill="#70b8ff" font-size="12">← EXTERIOR</text><circle cx="${cx}" cy="${cy}" r="${r}" fill="${k==='venus'?'#ad8146':'#827f7c'}" stroke="#f2f4ff" stroke-opacity=".5"/><path d="M${cx-r} ${cy} H${cx+r}" stroke="#f2f4ff" stroke-dasharray="3 4" opacity=".55"/>${rays}${torqueArrow}<text x="160" y="136" text-anchor="middle" fill="#e9eef8" font-size="11">Retorno discontinuo · calor violeta</text></svg>`;
}
function render(){
  const p=read();for(const k of fields)$(k+'Value').value=n(p[k],0)+'%';
  const results=Object.entries(planets).map(([k,planet])=>({k,planet,m:balance(planet,p)}));
  $('planetPair').innerHTML=results.map(({k,planet,m})=>`<article class="balance-card"><h3>${planet.name} · ${n(planet.au,3)} UA</h3><p>Giro observado: <b>${sign(planet.spin)} ${planet.spin>0?'directo':'retrógrado'}</b></p>${graph(planet,m,k,p)}<p>Exterior / solar local: <strong>${n(100*m.relativeOutside,2)}%</strong></p><p>Par neto: <strong>${m.spinEffect===0?'0':sign(m.torque)+' '+sci(Math.abs(m.torque))} N·m</strong></p><p class="${m.spinEffect>0?'sign-good':m.spinEffect<0?'sign-bad':''}">${m.spinEffect>0?'Acelera el giro actual':m.spinEffect<0?'Frena el giro actual':'Par equilibrado'}</p></article>`).join('');
  const {planet,m}=results.find(x=>x.k===detailed), total=m.solar+m.outside;
  const sum=(field)=>m.channels.reduce((a,c)=>a+c[field],0);
  $('detail').innerHTML=`<h3>${planet.name} · % de toda la energía incidente</h3><div class="balance-table-wrap"><table class="balance-table"><thead><tr><th>Origen / franja</th><th>Entra</th><th>Retorna</th><th>Calor radial</th><th>Par (N·m)</th></tr></thead><tbody>${m.channels.map(c=>`<tr><td>${c.source} / ${c.band}</td><td>${n(100*c.power/total,2)}%</td><td>${n(100*c.returned/total,2)}%</td><td>${n(100*c.thermal/total,2)}%</td><td>${sci(c.torque)}</td></tr>`).join('')}<tr><th>Total</th><th>100%</th><th>${n(100*sum('returned')/total,2)}%</th><th>${n(100*sum('thermal')/total,2)}%</th><th>${sci(m.torque)}</th></tr></tbody></table></div><p>Salida energética: <b>${n(100*(sum('returned')+sum('thermal'))/total,2)}%</b>. No se acumula energía; sí puede transferirse impulso.</p><p>Para <b>par cero</b> manteniendo los demás parámetros: ${m.zeroOutsideTop===null?'sin flujo exterior; solo es posible si el reparto solar es simétrico.':m.zeroOutsideTop<0||m.zeroOutsideTop>100?`haría falta ${n(m.zeroOutsideTop,2)}% en la franja exterior superior, fuera del rango físicamente posible.`:`${n(m.zeroOutsideTop,2)}% exterior superior y ${n(100-m.zeroOutsideTop,2)}% inferior. Equilibrio instantáneo, no estabilidad demostrada.`}</p>`;
  $('orbitalCheck').innerHTML=`<h3>Órbita: otra escala, otro problema</h3><p>Cota muy favorable de aceleración de fotones (retorno total, sin cancelación) frente a la aceleración centrípeta circular v²/r, usando a y T observados como referencia:</p>${results.map(({planet,m})=>`<p><b>${planet.name}</b>: máximo ${sci(m.maxAcceleration)} m/s² frente a ${sci(m.orbitalAcceleration)} m/s²; cociente ${sci(m.maxAcceleration/m.orbitalAcceleration)}.</p>`).join('')}<small>Es una cota para estos fotones y flujo supuesto, no para el plasma, atmósfera o gravedad. Sin compensación de las demás interacciones no explica la órbita principal. Mercurio es excéntrico; la aproximación circular es solo una escala.</small>`;
  conclusions(p,results);
  inverse();
}
function conclusions(p,results){
 const w=signWindow(p),a=results[0].m,b=results[1].m;
 const describe=m=>m.spinEffect===0?'par cero':m.spinEffect>0?'acelera':'frena';
 const signs=`Mercurio: ${describe(a)}; Venus: ${describe(b)} su giro actual.`;
 const window=w.opposing?`Entre ${n(w.thresholds.venus,2)}% y ${n(w.thresholds.mercury,2)}% de la irradiancia solar terrestre, los pares tienen sentidos opuestos (${w.matchingWindow?'coinciden con los giros observados':'se oponen a los giros observados'}). En los extremos uno de los pares se anula. ${w.thresholds.venus>=100?'La ventana queda fuera del control 0–100%.':w.thresholds.mercury>100?'Solo parte de la ventana está dentro del control 0–100%.':''}`:'Con estos repartos no hay una ventana de pares opuestos al variar el flujo exterior: las dos contribuciones no se contrarrestan.';
 $('quickConclusion').innerHTML=`<strong>Conclusión del escenario:</strong> ${signs} ${w.opposing?`Umbrales de inversión: Venus ${n(w.thresholds.venus,2)}%, Mercurio ${n(w.thresholds.mercury,2)}%.`:'No aparece inversión por flujo exterior.'} <button type="button" data-next-step="4">Ver conclusiones</button>`;
 $('conclusionResults').innerHTML=`<h3>1 · El signo sí puede diferenciarse</h3><p>${window} <b>El flujo elegido (${n(p.outside,0)}%) es hipotético.</b> El cambio de signo es del par, no un giro instantáneo del planeta.</p><h3>2 · La condición mínima de equilibrio cambia según la posición</h3><p>${w.simultaneousZero?'Con el reparto simétrico efectivo, los dos pares se anulan.':w.opposing?`Los dos umbrales son diferentes: Venus necesita ${n(w.thresholds.venus*EARTH_FLUX/100,2)} W/m² y Mercurio ${n(w.thresholds.mercury*EARTH_FLUX/100,2)} W/m² para anular su par con estos repartos. Un mismo flujo exterior no puede dar par cero a ambos al mismo tiempo.`:'Con estos repartos no se compensan ambos pares. Para anularlos simultáneamente en este modelo común deben anularse ambas asimetrías efectivas.'} Si se desean dos equilibrios asimétricos, se necesitan respuestas específicas por planeta/franja u otros pares medidos. El cálculo permite estimar qué flujos serían necesarios y orientar su búsqueda experimental.</p><h3>3 · La magnitud exige un mecanismo adicional</h3><p id="conclusionMin"></p><p>Incluso con toda la energía incidente y reflexión ideal, respecto a la aceleración orbital los dos cocientes máximos del escenario son ${sci(a.maxAcceleration/a.orbitalAcceleration)} (Mercurio) y ${sci(b.maxAcceleration/b.orbitalAcceleration)} (Venus). La presión directa de estos fotones no explica las órbitas principales. No se aplica esa cota a plasma, mareas o gravedad.</p>`;
}
function inverse(){
 const d=Number($('days').value),v=venusChange(d),m=balance(planets.venus,read());
 $('daysValue').value=n(d,0);
 const lower=minimumOutsideForVenus(d),optimistic=minimumOutsideForVenus(5114);
 $('conclusionMin').textContent=`Para una variación del día venusiano de 20 min en ${n(d,0)} días, incluso sumando toda la luz solar y un retorno exterior perfectamente dirigido al borde, el mínimo exterior hipotético sería ${sci(lower)} W/m² (${n(lower/EARTH_FLUX,0)} veces la irradiancia solar terrestre). Incluso en el intervalo máximo de casi 14 años serían ${sci(optimistic)} W/m². Son cotas favorables calculadas, no flujos detectados; la duración real del intercambio no está fijada por el dato de 20 min.`;
 $('inverseMetrics').innerHTML=[['I · Δω (kg·m²/s)',sci(v.deltaL)],['Par necesario (N·m)',sci(v.torque)],['Cota solar directa (N·m)',sci(v.solarMax)],['Par necesario / cota solar',n(v.ratio,0)+'×']].map(([label,val])=>`<div><small>${label}</small><output>${val}</output></div>`).join('');
 $('inverseMessage').textContent=`Incluso con toda la luz solar perfectamente devuelta en el borde, se necesitaría un mínimo de ${n(v.minimumDays/365.25,0)} años de par máximo continuo. Con los parámetros actuales, el par neto de las cuatro franjas equivale al ${n(100*Math.abs(m.torque)/v.torque,7)}% de la magnitud requerida en este intervalo. No implica que el entorno real aporte ese resto: las atmósferas pueden intercambiar el momento angular ya existente con la superficie.`;
}
for(const k of fields)$(k).addEventListener('input',render);
$('days').addEventListener('input',inverse);
$('reset').addEventListener('click',()=>{for(const k of fields)$(k).value=defaults[k];render()});
$('symmetry').addEventListener('click',()=>{$('solarTop').value=$('outsideTop').value=50;render()});
for(const k of Object.keys(planets))$(k+'Detail').addEventListener('click',()=>{detailed=k;for(const name of Object.keys(planets))$(name+'Detail').setAttribute('aria-pressed',String(name===k));render()});
render();
