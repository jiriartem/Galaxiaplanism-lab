// Script clásico: instalar el mapa antes de importar el primer módulo.
// Cada navegación obtiene una sola clave compartida por todo el grafo.
(async () => {
  const script=document.currentScript;
  const root=new URL('../',script.src);
  const entry=script.dataset.entry;
  const revision=Date.now().toString(36);
  const url=path=>new URL(path,root).href;
  const fresh=path=>url(path)+'?lab='+revision;
  const response=await fetch(fresh('catalog/models.json'),{cache:'no-store'});
  if(!response.ok)throw Error('Catálogo HTTP '+response.status);
  const catalog=await response.json();
  globalThis.labVersions=Object.freeze(Object.fromEntries(catalog.map(m=>[m.id,m.version])));
  const files=[
    'demo/models.js','lib/runtime.js','lib/filters.js','lib/state-machine.js',
    'lib/background.js','lib/geometry.js','lib/exposure.js','lib/motion.js',
    'lib/medium.js','lib/diffusion.js','lib/advection.js','lib/persistence.js',
    'lib/lissajous.js','lib/absorption.js','lib/wave-field.js','lib/image-metrics.js','lib/synthetic-image.js','lib/custom-cryptography.js',
    'lib/inverse-observation.js','lib/inverse-observation-data.js','lib/comparison.js','lib/inverse-geometry.js','lib/vector-error.js','lib/solar-audit.js','lib/directional-balance.js','lib/observed-audit.js','lib/fermat-powers.js','lib/fermat-exploration.js','fermat/advanced.js',...catalog.map(m=>m.module)
  ];
  if(!HTMLScriptElement.supports?.('importmap'))throw Error('Este navegador necesita compatibilidad con mapas de importación.');
  const map=document.createElement('script');
  map.type='importmap';
  map.textContent=JSON.stringify({imports:Object.fromEntries(files.map(path=>[url(path),fresh(path)]))});
  document.head.append(map);
  await import(fresh(entry));
  if(entry==='analysis/search.js'&&!new URLSearchParams(location.search).has('source')){
    document.getElementById('status').textContent='Motor listo. Selecciona una imagen.';
  }
})().catch(error=>{
  const alert=document.createElement('p');
  alert.setAttribute('role','alert');
  alert.textContent='No se pudo iniciar el laboratorio. '+error.message+' Recarga la página para volver a intentarlo.';
  document.body.prepend(alert);
});