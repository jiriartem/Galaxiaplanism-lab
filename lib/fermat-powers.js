/** Exact arithmetic and a bounded isometric diagram for positive integer powers. */
export function powerGrouping(base, exponent) {
  if (!Number.isSafeInteger(base) || base < 1 || !Number.isSafeInteger(exponent) || exponent < 2)
    throw new RangeError('Se requiere una base entera positiva y exponente entero >= 2.');
  const layers = [];
  if (exponent % 3) layers.push(exponent % 3);
  for (let i = 0; i < Math.floor(exponent / 3); i++) layers.push(3);
  const unitExponent = Math.min(3, exponent);
  const pow = n => BigInt(base) ** BigInt(n);
  return {
    base, exponent, layers, unitExponent, unitValue: pow(unitExponent),
    units: pow(exponent - unitExponent), total: pow(exponent),
    sample: Math.min(base, 5),
    outerDimension: layers[0],
    omitted: base > 5 || layers.length > 2
  };
}

const points = p => p.map(q => q.map(v => v.toFixed(2)).join(',')).join(' ');
const polygon = (p, opacity) => '<polygon points="' + points(p) +
  '" fill="currentColor" fill-opacity="' + opacity + '" stroke="currentColor" stroke-width=".75" stroke-linejoin="round"/>';
const line = (a,b,opacity=.55) => '<path d="M' + points([a]) + 'L' + points([b]) +
  '" fill="none" stroke="currentColor" stroke-width=".55" opacity="' + opacity + '"/>';

/**
 * The sample draws at most 5 units per axis. The labelled factorization,
 * not the number of pixels drawn, gives the exact cardinality.
 */
export function powerDiagram(info) {
  const {exponent, sample: m, outerDimension: d, layers} = info;
  if (exponent === 2) {
    const s = 69 / m, x = 35.5, y = 15;
    let out = '<rect x="'+x+'" y="'+y+'" width="69" height="69" rx="1" fill="currentColor" fill-opacity=".29" stroke="currentColor" stroke-width="1"/>';
    for(let i=1;i<m;i++)out+=line([x+i*s,y],[x+i*s,y+69])+line([x,y+i*s],[x+69,y+i*s]);
    return out;
  }
  // An ordinary cube for n=3; above it a row, sheet, or volume of cubes.
  // Never iterate base^n: the represented groups are a bounded sample.
  let nx=m,ny=d>=2?m:1,nz=d===3?m:1;
  if(exponent===3) nx=ny=nz=1;
  const spacing=exponent===3?1:1.13;
  const raw=([x,y,z])=>[(x-y)*.866,(x+y)*.5-z];
  const extent=[];
  for(const x of [0,(nx-1)*spacing+1])for(const y of [0,(ny-1)*spacing+1])for(const z of [0,(nz-1)*spacing+1])extent.push(raw([x,y,z]));
  const minX=Math.min(...extent.map(p=>p[0])),maxX=Math.max(...extent.map(p=>p[0]));
  const minY=Math.min(...extent.map(p=>p[1])),maxY=Math.max(...extent.map(p=>p[1]));
  const scale=Math.min(116/(maxX-minX),83/(maxY-minY)), ox=70-scale*(minX+maxX)/2,oy=49-scale*(minY+maxY)/2;
  const project=p=>{const [x,y]=raw(p);return [ox+x*scale,oy+y*scale]};
  const cubes=[];
  for(let z=0;z<nz;z++)for(let x=0;x<nx;x++)for(let y=0;y<ny;y++){
    if(exponent>3 && d===3 && x<nx-1 && y<ny-1 && z<nz-1)continue;
    cubes.push([x*spacing,y*spacing,z*spacing]);
  }
  // Far to near painter order: the elevated viewpoint looks down the positive x/y axes.
  cubes.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2]));
  let out='';
  const subdiv=exponent===3?m:layers.length>2?Math.min(m,2):1;
  for(const [x,y,z] of cubes){
    const P=(u,v,w)=>project([x+u,y+v,z+w]);
    const faces=[
      {a:P(0,0,1),b:P(1,0,1),c:P(1,1,1),d:P(0,1,1),opacity:.40},
      {a:P(1,0,0),b:P(1,1,0),c:P(1,1,1),d:P(1,0,1),opacity:.21},
      {a:P(0,1,0),b:P(1,1,0),c:P(1,1,1),d:P(0,1,1),opacity:.13},
    ];
    const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    for(const f of faces){
      out+=polygon([f.a,f.b,f.c,f.d],f.opacity);
      for(let j=1;j<subdiv;j++){
        const s=j/subdiv;
        out+=line(mix(f.a,f.b,s),mix(f.d,f.c,s),.43)+line(mix(f.a,f.d,s),mix(f.b,f.c,s),.43);
      }
    }
  }
  return out;
}

/** Compare powers against the integer square-based reference z. */
export function powerComparison(x, y, exponent) {
  const valid = v => Number.isSafeInteger(v) && v > 0;
  if (!valid(x) || !valid(y) || !Number.isSafeInteger(x*x+y*y) ||
      !Number.isInteger(exponent) || exponent < 2 || exponent > 20)
    throw new RangeError('Lados enteros positivos y exponente entre 2 y 20.');
  const z = Math.ceil(Math.sqrt(x*x+y*y));
  const power = v => BigInt(v) ** BigInt(exponent);
  const a = power(x), b = power(y), capacity = power(z);
  const gap = capacity - a - b;
  // Exact integer counts above; only the displayed areas use floating-point ratios.
  const fraction = v => Number(v)/Number(capacity);
  const parts = [a,b,gap].map(fraction);
  return {x,y,z,exponent,a,b,capacity,gap,parts,
    blueEdge:Math.sqrt(parts[0]), filledEdge:Math.sqrt(Math.min(1,fraction(a+b)))};
}
