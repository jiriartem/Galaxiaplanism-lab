(()=>{

  // Shared bounded numeric controls; preserve exact-entry fields with very wide ranges.
  const exact=new Set(['syntheticSeed','seed','seconds','turns','n','auditN','auditK','lightYears','transitN']);
  const tracked=new Map();
  const style=document.createElement('style');
  style.textContent='.lab-range-values{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.78rem;line-height:1.2;font-variant-numeric:tabular-nums;margin:2px 0 8px;opacity:.9}.lab-range-values strong{font-size:.9rem}.lab-bounded-range{width:100%;max-width:100%;accent-color:#478ac1;min-height:28px;display:block;box-sizing:border-box}';
  document.head.append(style);
  function enhance(input){
    if(tracked.has(input)||!['number','range'].includes(input.type))return;
    if(!input.hasAttribute('min')||!input.hasAttribute('max'))return;
    const min=Number(input.min),max=Number(input.max);
    if(!Number.isFinite(min)||!Number.isFinite(max)||max<=min)return;
    if(input.type==='number'&&(exact.has(input.id)||exact.has(input.name)||max-min>10000))return;
    if(input.type==='number')input.type='range';
    input.classList.add('lab-bounded-range');
    const info=document.createElement('span');info.className='lab-range-values';info.setAttribute('aria-hidden','true');
    const lo=document.createElement('span'),value=document.createElement('strong'),hi=document.createElement('span');
    info.append(lo,value,hi);input.after(info);
    const fmt=v=>Number(v).toLocaleString('es-ES',{maximumSignificantDigits:15});
    const sync=()=>{const a=fmt(input.min),b=fmt(input.max),c=fmt(input.value);if(lo.textContent!==a)lo.textContent=a;if(hi.textContent!==b)hi.textContent=b;if(value.textContent!==c)value.textContent=c;};
    tracked.set(input,{info,sync});input.addEventListener('input',sync);input.addEventListener('change',sync);sync();
  }
  function scan(){document.querySelectorAll('input[type="number"],input[type="range"]').forEach(enhance);for(const [input,item] of tracked){if(!input.isConnected){item.info.remove();tracked.delete(input)}else item.sync();}}
  scan();
  const observer=new MutationObserver(records=>{if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('input')||n.querySelector('input')))))scan();});
  observer.observe(document.body,{childList:true,subtree:true});
  // Also reflect programmatic slider changes during existing animations.
  setInterval(()=>{if(!document.hidden)for(const [input,item] of tracked){if(input.isConnected)item.sync();else tracked.delete(input)}},150);

  const root=new URL('../',document.currentScript.src);
  const icons={
    home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',
    catalog:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    compare:'M3 5h7v14H3z M14 5h7v14h-7z M12 2v20',
    search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6M6 13l3-4 3 2 2-3',
    play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4z',
    pi:'M3 7q2-3 5-2h13M9 5Q9 17 5 20M16 5v12q1 4 5 1',
    prism:'M1 12h8M5 19 12 4l7 15zM16 11l6-3M17 13h6M18 15l5 2',
    cube:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
    ruler:'M3 21 3 3l18 18zM7 17v-5l5 5zM7 21v-1m4 1v-1m4 1v-1',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    eye:'M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    network:'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M21 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M14 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 5h10M6 7l5 10M18 7l-5 10',
    comet:'M12 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0M5 11l9-8M12 16l9-9M11 11l9-9',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    arrow:'M4 12h16m-6-6 6 6-6 6',external:'M5 19 19 5M6 5h13v13'
  };
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','lab-icon');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[key]);svg.append(path);return svg;
  }
  const shortcuts=[
    ['home','Inicio','index.html'],['catalog','Catálogo','experiments/compare.html#catalogo'],
    ['compare','Comparar','experiments/compare.html#comparar'],['search','Analizar','analysis/'],['play','Guía','demo/']
  ];
  const menu=document.querySelector('.home-menu');
  if(menu){
    const keys={'analysis/':'search','demo/':'play','pi/':'pi','experiments/shadow.html':'prism','dimensions/':'cube','euclid/':'ruler','time/':'clock','bias/':'eye','players/':'network','cases/':'comet'};
    for(const a of menu.querySelectorAll('a.card')){
      const key=keys[a.getAttribute('href').split('?')[0]]||(a.hash==='#catalogo'?'catalog':a.hash==='#comparar'?'compare':'book');
      const customIcon=a.querySelector('.card-body h2 svg');
      const badge=document.createElement('span');badge.className='lab-badge';badge.append(customIcon || icon(key));
      a.prepend(badge);a.append(icon(a.origin===location.origin?'arrow':'external'));
    }
  
    return;
  }
  const bar=document.createElement('nav');
  bar.className='lab-links';bar.setAttribute('aria-label','Navegación del laboratorio');
  for(const [key,label,dest] of shortcuts){
    const link=document.createElement('a');link.href=new URL(dest,root);
    link.append(icon(key),label);bar.append(link);
  }
  document.querySelectorAll('body > nav[aria-label="Navegación del laboratorio"]').forEach(n=>n.remove());
  const home=document.querySelector('a[href="../index.html"],a[href="../"]');
  if(home){
    const container=home.closest('nav');
    if(container){
      const tag=container.querySelector('small');
      if(tag)container.before(tag);
      container.remove();
    }else home.remove();
  }
  document.body.prepend(bar);
  function current(){
    const clean=s=>s.replace(/index\.html$/,'');
    for(const a of bar.children){
      if(clean(a.pathname)===clean(location.pathname)&&(!a.hash||a.hash===(location.hash||'#catalogo')))
        a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
  }
  current();window.addEventListener('hashchange',current);
})();