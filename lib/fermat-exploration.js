// Numeric visualization and exact, bounded arithmetic are deliberately separate.
export function normalizedRoot(x,y,n) {
  const max=Math.max(x,y), ratio=Math.min(x,y)/max;
  const power=Math.exp(n*Math.log(ratio)), log=Math.log1p(power)/n;
  return {max,ratio,power,z:max*Math.exp(log),increment:max*Math.expm1(log)};
}
export function exactResidual(x,y,z,n) {
  return BigInt(x)**BigInt(n)+BigInt(y)**BigInt(n)-BigInt(z)**BigInt(n);
}
export function inverseSteps(x,y,n) {
  const sum=BigInt(x)**BigInt(n)+BigInt(y)**BigInt(n);
  const {z}=normalizedRoot(x,y,n);
  let lo=BigInt(Math.max(x,y)), hi=BigInt(x+y)+1n;
  while(hi-lo>1n){
    const mid=(hi+lo)/2n;
    if(mid**BigInt(n)<=sum)lo=mid;else hi=mid;
  }
  const exact=lo**BigInt(n)===sum;
  return {sum,z,lo,hi,exact,steps:Array.from({length:n},(_,i)=>{
    const k=n-i;
    return {k,forward:BigInt(x)**BigInt(k)+BigInt(y)**BigInt(k),back:k===n||exact?sumIf(k):z**k};
  })};
  function sumIf(k){return k===n?sum:lo**BigInt(k)}
}
export function parityClasses(n) {
  return Array.from({length:8},(_,i)=>{
    const x=i>>2, y=(i>>1)&1, z=i&1;
    return {x,y,z,mod2:(x+y)%2===z,mod4:n%2!==0||(x+y)%4===z,primitive:!!(x||y||z)};
  });
}
function gcd(a,b){return b?gcd(b,a%b):a}
export function modPow(a,n,m){
  let r=1;
  while(n){if(n%2)r=r*a%m;a=a*a%m;n=Math.floor(n/2)}
  return r;
}
export function sieve(n,limit,depth=16){
  if(!Number.isInteger(n)||n<1||n>20||!Number.isInteger(limit)||limit<2||limit>32||!Number.isInteger(depth)||depth<0||depth>16)throw new RangeError('Parámetros fuera de la retícula.');
  let points=[];
  for(let z=2;z<=limit;z++)for(let y=1;y<z;y++)for(let x=1;x<=y;x++)if(gcd(gcd(x,y),z)===1)points.push({x,y,z});
  const stages=[points];
  for(let k=1;k<=depth;k++){
    const m=2**k, powers=Array.from({length:limit+1},(_,a)=>modPow(a,n,m));
    points=points.filter(({x,y,z})=>(powers[x]+powers[y]-powers[z])%m===0);
    stages.push(points);
  }
  return stages;
}
