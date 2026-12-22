// Reanalysis of published, reduced observational products; no raw-spectrum fitting.
export const C=299792458;
export const SOLAR_REF=633.1;
export const mean=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
export const rms=xs=>Math.sqrt(mean(xs.map(x=>x*x)));
export const sem=xs=>Math.sqrt(xs.reduce((a,x)=>a+(x-mean(xs))**2,0)/(xs.length-1)/xs.length);
export function parseTSV(text) {
  const lines=text.split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith('#'));
  const keys=lines[0].split('\t').map(s=>s.trim());
  if(!keys.includes('lambda-lab')||!keys.includes('EW'))throw Error('Formato VizieR no reconocido');
  return lines.slice(3).map(line=>{
    const values=line.split('\t').map(s=>s.trim());
    if(values.length!==keys.length)throw Error('Fila VizieR incompleta');
    return Object.fromEntries(keys.map((k,i)=>[k,values[i]===''?null:Number.isFinite(Number(values[i]))?Number(values[i]):values[i]]));
  });
}
export function solarStrong(rows) {
  return rows.filter(r=>r.Ion===1&&r.EW>150&&r.EW<550).map(r=>{
    const {['lambda-lab']:lab,['lambda-nist']:nist,['v-core-obs']:raw}=r;
    return {nm:nist/10,ew:r.EW,raw,corrected:raw+C*(lab-nist)/nist};
  });
}
export function solarWeak(rows) {
  return rows.map(r=>({nm:r['lambda-nist']/10,ew:r.EW,core:r['v-core-obs-n'],fit:r['v-fit-3D-n'],unc:r['e_v-fit-3D-n']}));
}
export function parseFiras(text) {
  return text.split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith('#')).map(l=>{
    const [wn,intensity,residual,sigma,galaxy,...extra]=l.trim().split(/\s+/).map(Number);
    if(extra.length||![wn,intensity,residual,sigma,galaxy].every(Number.isFinite)||sigma<=0)throw Error('Fila FIRAS inválida');
    return {wn,ghz:wn*C/1e7,intensity,residual,sigma,galaxy};
  });
}
// Alternating wavelengths/frequencies in source order; a didactic split, not independent observations.
export const split=rows=>({train:rows.filter((_,i)=>i%2===0),holdout:rows.filter((_,i)=>i%2===1)});
export function solarOffset(rows) {
  return mean(split(rows).train.map(r=>r.fit-SOLAR_REF));
}
export function solarScore(rows,offset=0) {
  const {train,holdout}=split(rows);
  const score=rs=>rms(rs.map(r=>r.fit-SOLAR_REF-offset));
  return {train:score(train),holdout:score(holdout)};
}
// Hypothetical residual fraction of the published Galactic spectral template.
// Diagonal weights only: the full frequency covariance is not included in this file.
export function firasFraction(rows) {
  const {train}=split(rows);
  return train.reduce((s,r)=>s+r.residual*r.galaxy/r.sigma**2,0)/
    train.reduce((s,r)=>s+(r.galaxy/r.sigma)**2,0);
}
export function firasScore(rows,fraction=0) {
  const {train,holdout}=split(rows);
  const score=rs=>rms(rs.map(r=>(r.residual-fraction*r.galaxy)/r.sigma));
  return {train:score(train),holdout:score(holdout)};
}
