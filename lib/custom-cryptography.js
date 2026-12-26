// Adaptación didáctica de CustomCryptography v1.2: bytes UTF-8 y límites corregidos.
import {seededRandom} from './runtime.js';
const prime=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
export function makeRecipe(seed){
 const rand=seededRandom(seed),odd=5+Math.floor(rand()*21),even=10+Math.floor(rand()*26),nonPrime=15+Math.floor(rand()*31);
 return {odd,even,nonPrime,seed};
}
function hazeOrder(length,rand){
 const order=Array.from({length},(_,i)=>i);
 // FillHaze: n intercambios aleatorios de dos posiciones.
 for(let i=0;i<length;i++){const a=Math.floor(rand()*length),b=Math.floor(rand()*length);[order[a],order[b]]=[order[b],order[a]];}
 return order;
}
export function encrypt(bytes,k,blockLength=bytes.length,target=null){
 // El alias dirigido es un ajuste posterior a la regla original, no una clave secreta.
 if(target!==null&&(target.length!==bytes.length||Array.from(target).some(v=>!Number.isInteger(v)||v<65||v>122)))throw new RangeError('El alias debe tener la misma longitud y valores entre 65 y 122');
 const rand=seededRandom(k.seed),cipher=[],rows=[],values=new Uint8Array(bytes.length);
 if(bytes.length===0)return {cipher:new Uint8Array(),values,rows};
 if(!Number.isSafeInteger(blockLength)||blockLength<1)throw new RangeError("Longitud de bloque incorrecta");
 for(let start=0;start<bytes.length;start+=blockLength){
   const length=Math.min(blockLength,bytes.length-start),haze=hazeOrder(length,rand);
   for(let j=0;j<length;j++){
     const i=start+j,x=bytes[i],odd=x%2!==0,isPrime=prime(x);
     const base=isPrime?(odd?k.odd:k.even):k.nonPrime,amount=base+j;
     const noiseCount=haze[j]===0?0:haze[j]+4;
     const startCipher=cipher.length;
     for(let q=0;q<noiseCount;q++)cipher.push(1+Math.floor(rand()*254));
     let value,choice;
     if(x+amount>=65&&x+amount<=122){value=x+amount;choice='suma';}
     else if(x-amount>=65&&x-amount<=122){value=x-amount;choice='resta';}
     else {value=65+Math.floor(rand()*58);choice='alternativa aleatoria';}
     const beforeFit=value,correction=target===null?0:target[i]-beforeFit;
     value+=correction;
     const delta=value-x; // key y directions, juntos en un entero con signo.
     values[i]=value;cipher.push(value);
     rows.push({i,j,x,odd,isPrime,base,amount,value,delta,choice,beforeFit,correction,h:haze[j],noiseCount,startCipher});
   }
 }
 return {cipher:Uint8Array.from(cipher),values,rows};
}
export function decrypt(packet){
 const picked=new Uint8Array(packet.rows.length),plain=new Uint8Array(packet.rows.length);let cursor=0;
 for(const r of packet.rows){
  cursor+=r.noiseCount;picked[r.i]=packet.cipher[cursor++];plain[r.i]=picked[r.i]-r.delta;
 }
 return {picked,plain};
}
