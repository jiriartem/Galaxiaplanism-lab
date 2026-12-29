(()=> {
  const h = document.querySelector('main h1');
  if (!h) return;

  // Resolve illustrations from this script so the links keep working under
  // GitHub Pages project paths and when the page URL changes.
  const scriptUrl = document.currentScript && document.currentScript.src;
  const mediaBase = scriptUrl
    ? new URL('../assets/intro/', scriptUrl)
    : new URL('assets/intro/', document.baseURI);

  const d = document.createElement('dialog');
  d.setAttribute('aria-labelledby', 'intro-title');
  d.style.cssText = [
    'width:min(96vw,1000px)',
    'max-width:1000px',
    'max-height:calc(100dvh - 16px)',
    'overflow:auto',
    'margin:auto',
    'padding:clamp(10px,2.5vw,20px)',
    'border:1px solid #53677d',
    'border-radius:16px',
    'background:#101827',
    'color:#fff',
    'box-sizing:border-box'
  ].join(';');

  d.innerHTML = '<style>' +
    '.home-intro-media{display:block;width:100%;height:auto;max-height:62dvh;min-height:120px;object-fit:contain;object-position:center;background:#080e1b;border:1px solid #26384d;border-radius:10px}' +
    '.home-intro-controls{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}' +
    '.home-intro-controls button{flex:1 1 130px;min-height:46px;touch-action:manipulation}' +
    '.home-intro-controls button[aria-pressed=true]{border-color:#75cfff;box-shadow:0 0 0 2px #75cfff55}' +
    '@media(max-width:520px){.home-intro-media{max-height:55dvh}.home-intro-controls{display:grid;grid-template-columns:1fr 1fr}.home-intro-controls button:last-child{grid-column:1/-1}}' +
    '</style>' +
    '<h2 id="intro-title" style="font-size:1.15rem">De la derivada a la deriva</h2>' +
    '<div class="home-intro-controls">' +
      '<button type="button" data-media="0">Animación</button>' +
      '<button type="button" data-media="1">π y c</button>' +
      '<button type="button" data-media="2">Índice de deriva</button>' +
    '</div>' +
    '<img class="home-intro-media" alt="" decoding="async">' +
    '<p class="small" data-caption aria-live="polite"></p>' +
    '<button type="button" data-close style="width:100%;min-height:46px">Entrar al laboratorio</button>';

  document.body.append(d);
  const files = ['intro.gif', 'formulas-fundamentos.png', 'formulas-deriva.png'];
  const captions = [
    'Introducción visual conceptual.',
    'Aproximación de π y relación entre energía, masa y c.',
    'Índice heurístico de deriva: errores de representación y del modelo de propagación, no de las constantes físicas.'
  ];
  const img = d.querySelector('img');
  const caption = d.querySelector('[data-caption]');

  function show(i) {
    caption.textContent = captions[i];
    img.alt = captions[i];
    img.src = new URL(files[i], mediaBase).href;
    d.querySelectorAll('[data-media]').forEach((button, j) => {
      button.setAttribute('aria-pressed', String(i === j));
    });
  }

  img.addEventListener('error', () => {
    caption.textContent = captions[Number(d.querySelector('[aria-pressed="true"]')?.dataset.media || 0)] +
      ' No se pudo cargar la imagen; vuelve a intentarlo con conexión disponible.';
  });
  d.querySelectorAll('[data-media]').forEach((button, i) => {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', () => show(i));
  });
  d.querySelector('[data-close]').addEventListener('click', () => d.close());

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'btn btn-outline-info my-2';
  trigger.textContent = 'Ver introducción visual';
  trigger.addEventListener('click', () => {
    show(matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0);
    d.showModal();
  });
  d.addEventListener('close', () => {
    img.removeAttribute('src');
    trigger.focus();
  });
  h.after(trigger);
})();