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
  if (!document.body.classList.contains('lab-immersive')) scan();
  const observer=new MutationObserver(records=>{if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1&&(n.matches('input')||n.querySelector('input')))))scan();});
  if (!document.body.classList.contains('lab-immersive')) observer.observe(document.body,{childList:true,subtree:true});
  // Also reflect programmatic slider changes during existing animations.
  setInterval(()=>{if(!document.hidden)for(const [input,item] of tracked){if(input.isConnected)item.sync();else tracked.delete(input)}},150);

  const root=new URL('../',document.currentScript.src);
  const icons={
    equal:'M5 8h14M5 16h14',
    flask:'M9 3h6M10 3v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-10V3M7 15h10',
    telescope:'M3 10l15-7 3 6-15 7zM12 13v8M12 15l-5 6M12 15l5 6',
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
    guitar:'M12 2v10',
    arrow:'M4 12h16m-6-6 6 6-6 6',external:'M5 19 19 5M6 5h13v13'
  };
  function icon(key){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','lab-icon');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[key]);svg.append(path);return svg;
  }
  // Match the static home categories and preserve the original section artwork.
  const groups = [
  {
    "id": "observacion",
    "icon": "eye",
    "title": "Observación",
    "items": [
      {
        "url": "experiments/shadow.html",
        "label": "Sombra que tanto me asombra",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M1 12h8M5 19 12 4l7 15z\"/><path d=\"M16 11l6-3\" stroke=\"#dc5353\"/><path d=\"M17 13h6\" stroke=\"#e5a33d\"/><path d=\"M18 15l5 2\" stroke=\"#49a879\"/></svg>"
      },
      {
        "url": "analysis/",
        "label": "Analizador de imágenes",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6\"/><path d=\"M10 10c-4-4 6-5 5 0s-8 6-9 0 5-7 7-5\" stroke=\"#5689d8\"/></svg>"
      },
      {
        "url": "research/inverse-observation.html",
        "label": "Lo que permanece y lo que se pierde",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><circle cx=\"8\" cy=\"12\" r=\"5\" stroke=\"#5689d8\"/><circle cx=\"18\" cy=\"12\" r=\"2.5\" stroke=\"#d8995d\"/><path d=\"M12 5h8m-3-3 3 3-3 3M12 19h8m-3-3 3 3-3 3\"/></svg>"
      },
      {
        "url": "demo/",
        "label": "Demostración guiada",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M3 19 11 3l8 16zM7 11 2 7m13 4 5-4m-2 2 5-8M8 19v3m6-3v3\"/><path d=\"M9 13h4\" stroke=\"#5689d8\"/></svg>"
      },
      {
        "url": "ladridos/",
        "label": "Los ladridos del universo",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><g fill=\"#cc8243\" stroke=\"none\"><circle cx=\"4\" cy=\"10\" r=\"2.4\"/><circle cx=\"9\" cy=\"5\" r=\"2.4\"/><circle cx=\"15\" cy=\"5\" r=\"2.4\"/><circle cx=\"20\" cy=\"10\" r=\"2.4\"/><path d=\"M5 18Q12 4 19 18Q20 23 12 20Q4 23 5 18\"/></g></svg>"
      },
      {
        "url": "experiments/orbital-observer.html",
        "label": "La órbita que parece dar marcha atrás",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><circle cx=\"12\" cy=\"12\" r=\"2\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"4\" transform=\"rotate(-25 12 12)\"/><path d=\"M19 4v5m-2.5-2.5h5\"/></svg>"
      }
    ]
  },
  {
    "id": "fundamentos",
    "icon": "equal",
    "title": "Fundamentos",
    "items": [
      {
        "url": "euclid/",
        "label": "De Euclides al espacio matemático",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M3 21 3 3l18 18zM7 17v-5l5 5zM7 21v-1m4 1v-1m4 1v-1\"/></svg>"
      },
      {
        "url": "dimensions/",
        "label": "Más allá del espacio-tiempo",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10\"/></svg>"
      },
      {
        "url": "fermat/",
        "label": "Fermat y los cuadrados de colores",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path fill=\"#3484df\" stroke=\"none\" d=\"M1 15h7v7H1z\"/><path fill=\"#efb42c\" stroke=\"none\" d=\"M10 9h13v13H10z\"/></svg>"
      },
      {
        "url": "calculo-adimensional/",
        "label": "Más dimensiones, una sola recta",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M2 12h20M2 7v10M22 7v10M9 9v6M15 9v6\"/><path stroke=\"#3686dc\" stroke-width=\"3\" d=\"M3 12h5\"/><path stroke=\"#19a08c\" stroke-width=\"3\" d=\"M10 12h4\"/></svg>"
      },
      {
        "url": "cryptography/",
        "label": "Galaxia de incógnito",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><rect x=\"4\" y=\"11\" width=\"15\" height=\"10\" rx=\"2\"/><path d=\"M7 11V7a4.5 4.5 0 0 1 9 0v4M11.5 15v2\"/><path stroke=\"#3686dc\" d=\"M21 2v4m-2-2h4\"/></svg>"
      }
    ]
  },
  {
    "id": "experimentacion",
    "icon": "flask",
    "title": "Experimentación",
    "items": [
      {
        "url": "pi/",
        "label": "De la derivada a la deriva",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><g transform=\"translate(-1 0) scale(.85)\"><path d=\"M3 7q2-3 5-2h13M9 5Q9 17 5 20M16 5v12q1 4 5 1\"/></g><g fill=\"#e5a33d\" stroke=\"none\"><circle cx=\"18\" cy=\"14\" r=\".9\"/><circle cx=\"20\" cy=\"18\" r=\"1\"/><circle cx=\"22\" cy=\"22\" r=\"1\"/></g></svg>"
      },
      {
        "url": "experiments/compare.html#catalogo",
        "label": "Catálogo de modelos",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M2 2h10v4q5-3 5 2t-5 2v2h10v10H2zM12 2h10v10M2 12h4q-3 5 2 5t2-5h2v10\"/><path d=\"M7 4v5M4.5 6.5h5M17 6q4-3 3 2t-4 0M3 19q2-4 4 0M15 20l3-5 3 5z\" stroke=\"#5689d8\" stroke-width=\"1.2\"/></svg>"
      },
      {
        "url": "experiments/compare.html#comparar",
        "label": "Modelos comparativos",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M12 2v20M7 22h10M3 7h18M5 7 1 17h8zM19 7l-4 10h8z\"/><path d=\"M2 14q1.5-4 3 0t3 0\" stroke=\"#5689d8\" stroke-width=\"1.2\"/><path d=\"M19 13q-4-3-3 1t6 0-3-3\" stroke=\"#e5a33d\" stroke-width=\"1.2\"/></svg>"
      },
      {
        "url": "players/?v=3",
        "label": "Interacciones interiores y exteriores",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><rect x=\"2\" y=\"2\" width=\"20\" height=\"20\"/><path d=\"M2 12h20M12 2v20\"/><path d=\"M2 2h10v10H2zM12 12h10v10H12z\" fill=\"currentColor\" opacity=\".12\"/><circle cx=\"7\" cy=\"7\" r=\"3\" fill=\"#e5a33d\" stroke=\"none\"/><circle cx=\"17\" cy=\"17\" r=\"2.7\" fill=\"#5689d8\" stroke=\"none\"/><ellipse cx=\"17\" cy=\"17\" rx=\"4\" ry=\"1.2\" transform=\"rotate(-30 17 17)\"/></svg>"
      },
      {
        "url": "https://github.com/jiriartem/BigDoubtSkyMap",
        "label": "BigDoubtSkyMap · repositorio",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4\" ry=\"9\"/><path d=\"M3 12h18\"/><circle cx=\"15\" cy=\"7\" r=\"1.7\" fill=\"#e5a33d\" stroke=\"none\"/><circle cx=\"7\" cy=\"15\" r=\"1.5\" fill=\"#5689d8\" stroke=\"none\"/></svg>"
      },
      {
        "url": "multiescala/",
        "label": "Dinámica multiescala, ondas y órbitas",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><circle cx=\"12\" cy=\"12\" r=\"2\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"4\" transform=\"rotate(-30 12 12)\"/><ellipse cx=\"12\" cy=\"12\" rx=\"10\" ry=\"4\" transform=\"rotate(50 12 12)\"/><path d=\"M3 19h18\" stroke=\"#e5a33d\"/><path d=\"M6 17v4m4-4v4m4-4v4m4-4v4\" stroke=\"#5689d8\"/></svg>"
      }
    ]
  },
  {
    "id": "investigacion",
    "icon": "telescope",
    "title": "Investigación",
    "items": [
      {
        "url": "laniakea/",
        "label": "Un giro de copérnico a las galaxias y Laniakea",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><circle cx=\"6\" cy=\"12\" r=\"5\"/><circle cx=\"6\" cy=\"12\" r=\"2.7\"/><circle cx=\"6\" cy=\"12\" r=\"1\" fill=\"#e5a33d\" stroke=\"none\"/><ellipse cx=\"18\" cy=\"11\" rx=\"5\" ry=\"9\"/><path d=\"M18 20v2m-4 0h8\"/><path d=\"M18 11q-5-5 2-5t1 8-7-3 5-6\" stroke=\"#5689d8\" stroke-width=\"1.2\"/></svg>"
      },
      {
        "url": "research/interfaces-opticas.html",
        "label": "El cielo visto a través de interfaces",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 4v16m6-16q4 8 0 16m8-16q-4 8 0 16\" stroke=\"#5689d8\"/><path d=\"M3 8l6 2 8-3 4 5m-18 4 6-2 8 3 4-5\" stroke=\"#e5a33d\"/><circle cx=\"21\" cy=\"12\" r=\"1\"/></svg>"
      },
      {
        "url": "research/solar-outward.html",
        "label": "Del sistema solar hacia fuera",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"7\" cy=\"12\" r=\"2.5\" fill=\"#e5a33d\" stroke=\"none\"/><ellipse cx=\"7\" cy=\"12\" rx=\"6\" ry=\"4\" transform=\"rotate(-35 7 12)\"/><circle cx=\"11\" cy=\"9\" r=\"1.1\" fill=\"#5689d8\" stroke=\"none\"/><path d=\"M14 12h8m-3-3 3 3-3 3\"/></svg>"
      },
      {
        "url": "cases/",
        "label": "3I/ATLAS: ¿cola, rastro o apariencia óptica?",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M12 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0M5 11l9-8M12 16l9-9M11 11l9-9\"/></svg>"
      },
      {
        "url": "time/",
        "label": "Del cielo al reloj atómico",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><g transform=\"scale(.8)\"><path d=\"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2\"/></g><path d=\"M15 16q5 5 6 0v-3m-2 0h4v-3h-4zm1-3V8m2 2V8\" stroke=\"#5689d8\" stroke-width=\"1.4\"/></svg>"
      }
    ]
  },
  {
    "id": "documentacion",
    "icon": "book",
    "title": "Archivo y documentación",
    "items": [
      {
        "url": "bias/hossenfelderometro.html",
        "label": "Sabine Hossenfelderómetro",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M3 17a9 9 0 0 1 4-9\" stroke=\"#dc5353\"/><path d=\"M7 8a9 9 0 0 1 10 0\" stroke=\"#e5a33d\"/><path d=\"M17 8a9 9 0 0 1 4 9\" stroke=\"#49a879\"/><path d=\"m12 16 4-6M5 19h14\"/><circle cx=\"12\" cy=\"16\" r=\"1.5\"/></svg>"
      },
      {
        "url": "bias/",
        "label": "Depurar la mirada",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M2 12Q12-3 22 12 12 27 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0\"/><path d=\"m12 22 5-13m-4-1 8 4\" stroke=\"#5689d8\" stroke-width=\"1.8\"/></svg>"
      },
      {
        "url": "bias/inversion-del-error.html",
        "label": "La inversión del error",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M2 19h20M12 19V5\" stroke=\"#5689d8\"/><path d=\"M3 16Q12-2 21 16m-4-1 4 1-1-4\" stroke=\"#d8995d\"/></svg>"
      },
      {
        "url": "research/bibliography.html",
        "label": "Bibliografía y documentación",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14\"/><g stroke-width=\"1.2\"><circle cx=\"6.5\" cy=\"11\" r=\"2\"/><path d=\"m8 9.5 2-2m-2 0h2v2\"/><circle cx=\"17\" cy=\"11\" r=\"2\"/><path d=\"M17 13v4m-2-2h4\"/></g></svg>"
      },
      {
        "url": "knowledge/",
        "label": "Conocimiento abierto y citación",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M4 3h12l4 4v14H4zM16 3v5h5M8 11h8M8 15h8M8 19h5\"/></svg>"
      },
      {
        "url": "research/linkedin-index.html",
        "label": "Publicaciones en LinkedIn",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M5 3h14v18H5zM8 7h8M8 11h8M8 15h5\"/></svg>"
      },
      {
        "url": "archivo-artistico.html",
        "label": "Poesía y música",
        "svg": "<svg data-home-icon=\"\" aria-hidden=\"true\" width=\"28\" height=\"28\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.65\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"flex-shrink:0\"><path d=\"M2 21q10-2 20 0\" stroke=\"#9b7955\"/><path d=\"M12 2v8m-1-8h2m-2 2h2m-2 2h2\"/><path d=\"M12 9c-1.6 0-2.6.7-2.6 2 0 .7.4 1.2.2 1.7-.2.5-2 .9-2 3.2a4.4 4.4 0 0 0 8.8 0c0-2.3-1.8-2.7-2-3.2-.2-.5.2-1 .2-1.7 0-1.3-1-2-2.6-2Z\" fill=\"#e5a33d\"/><circle cx=\"12\" cy=\"14\" r=\"1\"/><path d=\"M5 20q0-3-3-4 0 3 3 4Zm14 0q0-3 3-4 0 3-3 4ZM5 20l1-2m13 2-1-2\" stroke=\"#49a879\"/></svg>"
      }
    ]
  }
];
  const menu=document.querySelector('.home-menu');
  if(menu){
    for(const a of menu.querySelectorAll('a.card')){
      const customIcon=a.querySelector('.card-body h2 svg');
      const badge=document.createElement('span');
      badge.className='lab-badge';
      badge.append(customIcon || icon('book'));
      a.prepend(badge);
      a.append(icon(a.origin===location.origin?'arrow':'external'));
    }
  }

  const motifs={
  "home": "<path d=\"M2 12 12 3l10 9M5 10v10q0 1 1 1h12q1 0 1-1V10\"/><path d=\"M10 21v-6h4v6\" stroke=\"#dc8740\"/><circle cx=\"12\" cy=\"10\" r=\"1\" fill=\"#dc8740\" stroke=\"none\"/>",
  "eye": "<path d=\"M1.5 12Q12-2 22.5 12Q12 26 1.5 12Z\"/><circle cx=\"12\" cy=\"12\" r=\"4\" fill=\"#28a3bc\" stroke=\"none\"/><circle cx=\"13.4\" cy=\"10.6\" r=\"1.25\" fill=\"white\" stroke=\"none\"/><path d=\"M12 1v2M4 3l1.5 1.6M20 3l-1.5 1.6\"/>",
  "equal": "<path d=\"m5 21 6-14m2 0 6 14M12 1v2\"/><circle cx=\"12\" cy=\"5\" r=\"2\"/><path d=\"M3 13Q12 22 21 13M12 13v5\" stroke=\"#e19a39\"/>",
  "flask": "<path d=\"M9 3h6m-5 0v7l-6 9q-1 2 1.5 2h13q2.5 0 1.5-2l-6-9V3\"/><path d=\"M7.5 18.7l2.4-4q2 1.7 4.1-.1l2.6 4.1Z\" fill=\"#26b79d\" stroke=\"none\"/><path stroke=\"#db9140\" d=\"M18 7h3m-1.5-1.5v3M5 9h.1\"/>",
  "telescope": "<path d=\"m6 11 12-6 2 5-12 5zM17.5 4l3 7M7 13l-4 2m-1-2 2 4m9-4v8m0-7-5 7m5-7 5 7\"/><path stroke=\"#e39a34\" d=\"M6 2v5M3.5 4.5h5M12 2h.1\"/>",
  "guitar": "<path d=\"M2 21q10-2 20 0\" stroke=\"#9b7955\"/><path d=\"M12 2v8m-1-8h2m-2 2h2m-2 2h2\"/><path d=\"M12 9c-1.6 0-2.6.7-2.6 2 0 .7.4 1.2.2 1.7-.2.5-2 .9-2 3.2a4.4 4.4 0 0 0 8.8 0c0-2.3-1.8-2.7-2-3.2-.2-.5.2-1 .2-1.7 0-1.3-1-2-2.6-2Z\" fill=\"#e5a33d\"/><circle cx=\"12\" cy=\"14\" r=\"1\"/><path d=\"M5 20q0-3-3-4 0 3 3 4Zm14 0q0-3 3-4 0 3-3 4ZM5 20l1-2m13 2-1-2\" stroke=\"#49a879\"/>",
  "book": "<path d=\"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .5M5 12l4 .5\"/><path d=\"M15 4v9l2-2 2 1V3Z\" fill=\"#db8555\" stroke=\"none\"/>"
};
  function categoryIcon(key){
    const svg=icon(key);
    svg.innerHTML=motifs[key];
    svg.setAttribute('stroke-width','1.65');
    return svg;
  }
  const bar=document.createElement('nav');
  bar.className='lab-links';
  bar.setAttribute('aria-label','Navegación del laboratorio');
  const homeLink=document.createElement('a');
  homeLink.className='lab-category';
  homeLink.href=new URL('index.html',root);
  homeLink.append(categoryIcon('home'),'Inicio');
  bar.append(homeLink);

  const items=[];
  const disclosures=[];
  let pendingSection=null;
  for(const group of groups){
    const detail=document.createElement('details');
    detail.className='lab-disclosure';
    detail.dataset.spiralCategory=group.id;
    const summary=document.createElement('summary');
    summary.className='lab-category';
    summary.append(categoryIcon(group.icon),group.title);
    const list=document.createElement('ul');
    list.className='lab-submenu';
    list.setAttribute('aria-label',group.title);
    for(const item of group.items){
      const li=document.createElement('li');
      const link=document.createElement('a');
      link.href=new URL(item.url,root);
      // The SVG is trusted, checked-in artwork from the home cards, not user input.
      const template=document.createElement('template');
      template.innerHTML=item.svg;
      const artwork=template.content.firstElementChild;
      artwork.removeAttribute('data-home-icon');
      artwork.classList.add('lab-section-icon');
      link.append(artwork,item.label);
      li.append(link);list.append(li);
      items.push({link,detail});
      link.addEventListener('click',event=>{
        detail.open=false;
        // A menu link targeting another anchor on the current page is a section entry, too.
        if(event.button===0&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey&&
          link.origin===location.origin&&link.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')&&
          link.hash&&link.hash!==location.hash){
          pendingSection={category:group.id,hash:link.hash};
        }
      });
    }
    detail.append(summary,list);
    bar.append(detail);
    disclosures.push(detail);
    summary.addEventListener('click',()=>{
      for(const other of disclosures)if(other!==detail)other.open=false;
    });
  }

  // Keep page-specific navigation (e.g. geometry and wizard controls).
  document.querySelectorAll('body > nav[aria-label="Navegación del laboratorio"]').forEach(n=>n.remove());
  for(const link of document.querySelectorAll('a[href="../index.html"],a[href="../"]')){
    const container=link.closest('nav');
    if(container && !container.querySelector('button') &&
      [...container.querySelectorAll('a')].every(a=>['../index.html','../'].includes(a.getAttribute('href')))){
      const tag=container.querySelector('small');
      if(tag)container.before(tag);
      container.remove();
    }
  }
  document.body.prepend(bar);
  if(document.body.classList.contains('lab-immersive')){
    document.querySelector('.back-home')?.remove();
  }
  function closeAll(){
    for(const detail of disclosures)detail.open=false;
  }
  document.addEventListener('click',event=>{if(!bar.contains(event.target))closeAll();});
  bar.addEventListener('focusout',event=>{
    if(event.relatedTarget && !bar.contains(event.relatedTarget))closeAll();
  });
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    const active=disclosures.find(d=>d.open);
    if(active){
      active.open=false;
      if(bar.contains(document.activeElement))active.querySelector('summary').focus();
      event.preventDefault();
    }
  });
  function current(){
    const clean=s=>s.replace(/index\.html$/,'');
    const matches=a=>clean(a.pathname)===clean(location.pathname)&&a.origin===location.origin
      &&(!a.hash||a.hash===(location.hash||'#catalogo'));
    homeLink.toggleAttribute('data-active',matches(homeLink));
    if(matches(homeLink))homeLink.setAttribute('aria-current','page');
    else homeLink.removeAttribute('aria-current');
    for(const detail of disclosures)detail.removeAttribute('data-active');
    document.body.dataset.spiralCategory='inicio';
    for(const {link,detail} of items){
      if(matches(link)){
        link.setAttribute('aria-current','page');
        detail.setAttribute('data-active','');
        document.body.dataset.spiralCategory=detail.dataset.spiralCategory;
      }else link.removeAttribute('aria-current');
    }
    // A linked subpage can declare its parent category without pretending to be
    // the category's landing page.
    if(!matches(homeLink)&&!disclosures.some(detail=>detail.hasAttribute('data-active'))){
      const section=disclosures.find(detail=>detail.dataset.spiralCategory===document.body.dataset.labSection);
      if(section){
        section.setAttribute('data-active','');
        document.body.dataset.spiralCategory=section.dataset.spiralCategory;
      }
    }
  }
  const artistic=location.pathname===new URL('archivo-artistico.html',root).pathname||
    ['poesia/','musica/'].some(path=>location.pathname.startsWith(new URL(path,root).pathname));
  if(artistic)document.body.dataset.labSection='documentacion';
  current();
  window.addEventListener('hashchange',()=>{
    current();
    if(pendingSection?.hash===location.hash)window.dispatchEvent(new CustomEvent('lab:spiral',{detail:{category:pendingSection.category}}));
    pendingSection=null;
  });
  if(!artistic){
    const spiral=document.createElement('script');
    spiral.src=new URL('lib/home-spiral.js?v=6',root);
    spiral.defer=true;
    document.head.append(spiral);
  }
})();

