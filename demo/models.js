import {simulate as M027,defaults as orbitalDefaults} from '../models/orbital-observer.js';
import {simulate as M026, defaults as haloDefaults} from '../models/observer-halo.js';
import {simulate as M025, defaults as cameraDefaults} from '../models/moving-observer.js';
import {simulate as M018} from '../models/wave-superposition.js';
import {simulate as M019} from '../models/instrument-response.js';
import {simulate as M020} from '../models/fourier-reconstruction.js';
import {simulate as M021} from '../models/noise-resolution.js';
import {simulate as M022} from '../models/grid-geometry.js';
import {simulate as M023} from '../models/multiple-sources.js';
import {simulate as M024} from '../models/composite-mechanisms.js';
import {simulate as observer} from '../models/observer-motion.js';import {simulate as optical} from '../models/optical-screen.js';
import {background} from '../lib/background.js';import {simulate as sphere} from '../models/moving-sphere.js';import {simulateMemory} from '../models/medium-memory.js';import {simulate as absorption} from '../models/selective-absorption.js';import {simulate as rotation} from '../models/differential-rotation.js';import {simulate as depth} from '../models/depth-projection.js';
export const models={
M001:{name:'Esfera móvil',ref:'REF-0001',description:'Ocultación durante la exposición.',params:{radius:22,amplitude:30,opacity:1,cycles:1,samples:40,mode:'orbit'},controls:[['amplitude','Amplitud',0,50,1],['opacity','Opacidad',0,1,.05],['radius','Radio',5,45,1]],run:(w,h,p)=>{const a=sphere(background(w,h,42),w,h,p).raw;return [a,a]}},
M007:{name:'Memoria del medio',ref:'REF-0002',description:'Transporte, difusión y persistencia.',params:{radius:9,speed:.7,wind:-.4,diffusion:.18,tau:60,fastTau:9,steps:50,source:.05},controls:[['speed','Velocidad',-1,1,.1],['tau','Persistencia',1,100,1],['diffusion','Difusión',0,.24,.01]],run:(w,h,p)=>{const a=simulateMemory(w,h,p);return [a.slow,a.fast]}},
M008:{name:'Proyección y profundidad',ref:'REF-0003',description:'Emisión anisótropa integrada en profundidad.',params:{radius:28,angle:65,anisotropy:30,tau:2},controls:[['angle','Inclinación',0,90,1],['anisotropy','Anisotropía',0,60,1],['tau','Absorción',0,8,.1]],run:(w,h,p)=>depth(w,h,p).slice(1)},
M009:{name:'Absorción selectiva',ref:'REF-0004',description:'Ausencia de emisores frente a absorción.',params:{radius:34,tau:8,ratio:.25,amplitude:0,hole:0},controls:[['tau','Opacidad óptica',0,20,.1],['ratio','Absorción relativa',0,2,.05],['hole','Máscara de ausencia (0/1)',0,1,1]],run:(w,h,p)=>absorption(w,h,p).slice(1)},
M010:{name:'Rotación diferencial',ref:'REF-0005',description:'Propagación radial de una fuente bilateral.',params:{radius:25,rotation:.7,radial:2,duration:35,tau:30},controls:[['rotation','Rotación',0,3,.05],['radial','Propagación radial',.1,4,.1],['tau','Persistencia',1,80,1]],run:(w,h,p)=>rotation(w,h,p).slice(1)}};
Object.assign(models,{M011:{name:'Observador dinámico',ref:null,description:'Exposición de una fuente con movimiento aparente armónico.',params:{radius:5,amplitude:35,fx:3,fy:2,phase:.8,parallax:1},controls:[['amplitude','Amplitud',0,50,1],['fx','Frecuencia X',1,7,1],['fy','Frecuencia Y',1,7,1],['phase','Desfase',0,6.28,.05],['parallax','Paralaje relativa',0,2,.05]],run:(w,h,p)=>observer(w,h,p).slice(1)},M017:{name:'Pantalla óptica',ref:null,description:'Distorsión y absorción de un fondo.',params:{radius:25,strength:30,dispersion:.6,tau:.4},controls:[['strength','Desviación',-50,50,1],['dispersion','Desviación relativa',0,2,.05],['tau','Absorción',0,5,.1]],run:(w,h,p)=>optical(w,h,p).slice(1)}});
Object.assign(models,{M018:{...{"name":"Superposición de ondas","description":"Interferencia de dos fuentes coherentes","params":{"separation":0.15,"frequency":65,"phase":0},"controls":[["separation","Separación",0,0.4,0.01],["frequency","Frecuencia espacial",5,150,1],["phase","Fase",0,6.28,0.05]],"ref":null},run:M018},
M019:{...{"name":"Respuesta instrumental","description":"Desenfoque gaussiano y patrón sinc² ilustrativo","params":{"offset":0.15,"blur":1.5,"frequency":35},"controls":[["offset","Separación",0,0.4,0.01],["blur","Desenfoque (px)",0.2,3,0.1],["frequency","Frecuencia",5,100,1]],"ref":null},run:M019},
M020:{...{"name":"Síntesis armónica","description":"Reconstrucción sintética por armónicos, no FFT inversa de una imagen","params":{"harmonics":8,"angle":0.5,"phase":0},"controls":[["harmonics","Armónicos",1,32,1],["angle","Orientación",0,6.28,0.05],["phase","Fase",0,6.28,0.05]],"ref":null},run:M020},
M021:{...{"name":"Ruido y resolución","description":"Fuentes con desenfoque y ruido reproducible","params":{"blur":1.5,"noise":0.15},"controls":[["blur","Desenfoque (px)",0.2,3,0.1],["noise","Ruido",0,1,0.05]],"ref":null},run:M021},
M022:{...{"name":"Geometría cuadriculada","description":"Comparación de un anillo con dos discretizaciones","params":{"grid":12,"radius":0.25,"width":0.025},"controls":[["grid","Divisiones",4,64,1],["radius","Radio relativo",0.05,0.4,0.01],["width","Grosor relativo",0.01,0.1,0.005]],"ref":null},run:M022},
M023:{...{"name":"Fuentes múltiples","description":"Superposición de emisores gaussianos","params":{"count":5,"radius":0.25,"width":0.05,"phase":0},"controls":[["count","Fuentes",1,16,1],["radius","Radio relativo",0.05,0.4,0.01],["width","Anchura",0.01,0.2,0.01],["phase","Orientación",0,6.28,0.05]],"ref":null},run:M023},
M024:{...{"name":"Mecanismos combinados","description":"Interferencia modulada por emisores y desenfoque","params":{"radius":0.2,"frequency":65,"phase":0,"blur":1},"controls":[["radius","Radio relativo",0.05,0.4,0.01],["frequency","Frecuencia",5,150,1],["phase","Fase",0,6.28,0.05],["blur","Desenfoque (px)",0.2,3,0.1]],"ref":null},run:M024}});
models.M025={
  name:'El observador en movimiento',description:'Proyección de un disco espiral desde una órbita con oscilación vertical',ref:null,
  params:{...cameraDefaults},
  controls:[['orbit','Fase orbital',0,6.28,.01],['spin','Giro del disco',0,6.28,.01],
    ['height','Amplitud vertical',0,8,.5],['radius','Radio orbital',8,30,.5],
    ['arms','Brazos',1,8,1],['zoom','Zoom',.5,2,.1]],
  run:M025
};
models.M026={
  name:'La estela de una esfera fija',description:'Proyección de una esfera inmóvil desde una cámara móvil con exposición acumulada.',ref:null,
  params:{...haloDefaults},controls:[['turns','Vueltas',0,8,.25],['radius','Radio orbital',0,1.9,.05],
  ['advance','Avance',0,20,.5],['progress','Exposición',.01,1,.01],['memory','Memoria (0 = infinita)',0,1,.01],
  ['width','Anchura del halo',.5,2,.1],['track','Seguimiento',0,1,1]],run:M026
};
models.M027={name:'Órbitas aparentes y halos',description:'Movimiento aparente desde la Tierra y representación conceptual de partículas distribuidas en varios planos.',ref:null,params:{...orbitalDefaults},controls:[['distance','Distancia (UA)',.38,200,.1],['inclination','Inclinación',0,180,1],['arms','Brazos',1,8,1],['planes','Planos',1,8,1],['starSize','Tamaño de partículas',.5,4,.1]],run:M027};
export const phenomena=[['Ocultación y ausencia de luz',['M001','M009']],['Halos y estelas',['M007','M026','M008','M001']],['Espirales y rotación',['M010','M026','M025','M007']],['Estructuras superpuestas',['M008','M009']],['Movimiento del observador',['M026','M011','M025','M001']],['Transformación óptica',['M017','M009','M008']],['Ondas y óptica',['M018','M019','M020']],['Ruido y geometría',['M021','M022']],['Fuentes y composición',['M023','M024']],['Todos los fenómenos',Object.keys(models)]];