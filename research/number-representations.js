// Demostración educativa del criterio decimal/racional; no es un modelo físico.
// Los tiempos publicados provienen del programa Python, no del navegador.
function gcd(n,d){n=n<0n?-n:n; while(d!==0n){[n,d]=[d,n%d];}return n;}
export function normalize(n,d){
  n=BigInt(n); d=BigInt(d);
  if(d===0n)throw new RangeError('Denominador cero');
  if(d<0n){n=-n;d=-d;}
  const g=gcd(n,d);
  return [n/g,d/g];
}
export function decimalPlaces(d){
  d=BigInt(d); if(d<=0n)throw new RangeError('Denominador positivo');
  let a=0,b=0;
  while(d%2n===0n){d/=2n;a++;}
  while(d%5n===0n){d/=5n;b++;}
  return d===1n?Math.max(a,b):null;
}
export function finiteDecimal(n,d){
  [n,d]=normalize(n,d);
  const p=decimalPlaces(d);
  if(p===null)return null;
  const negative=n<0n;
  const digits=String((negative?-n:n)*(10n**BigInt(p)/d)).padStart(p+1,'0');
  return (negative?'-':'')+(p?digits.slice(0,-p)+','+digits.slice(-p):digits);
}
// 1/2 + count/denom, manteniendo el denominador de las sumas periódicas.
export function routeExample(denom,count){
  const [a,b]=normalize(1n,BigInt(denom));
  const k=BigInt(count);
  const inputDecimal=finiteDecimal(a,b);
  const base=[1n,2n];
  let decimal=base,periodic=[0n,1n];
  if(inputDecimal!==null)decimal=normalize(b+2n*k*a,2n*b);
  else periodic=normalize(k*a,b);
  const total=normalize(decimal[0]*periodic[1]+periodic[0]*decimal[1],decimal[1]*periodic[1]);
  return {input:[a,b],inputDecimal,decimal,periodic,total,outputDecimal:finiteDecimal(...total)};
}
const fraction=([n,d])=>d===1n?String(n):n+'/'+d;
if(typeof document!=='undefined'){
  const byId=id=>document.getElementById(id);
  const d=byId('route-denominator'), k=byId('route-repetitions');
  function render(){
    const a=routeExample(Number(d.value),Number(k.value));
    byId('route-denominator-value').textContent=d.value;
    byId('route-repetitions-value').textContent=k.value;
    byId('route-expression').textContent='1/2 + '+k.value+' × 1/'+d.value;
    byId('route-input').textContent=a.inputDecimal===null?'Racional exacta · '+fraction(a.input):'Decimal exacta · '+a.inputDecimal;
    byId('route-decimal').textContent=finiteDecimal(...a.decimal);
    byId('route-periodic').textContent=fraction(a.periodic);
    byId('route-final').textContent=fraction(a.total)+(a.outputDecimal===null?' · conservar fracción':' = '+a.outputDecimal);
    byId('route-explanation').textContent=a.outputDecimal===null?'El resultado sigue siendo periódico en base diez. No redondeamos.':'Tras combinar los acumuladores, el denominador permite una representación decimal exacta.';
    byId('route-periodic-card').dataset.active=String(a.inputDecimal===null);
    byId('route-decimal-card').dataset.active=String(a.inputDecimal!==null);
  }
  if(d&&k){d.addEventListener('input',render);k.addEventListener('input',render);render();}
}
