(() => {
  const heading = document.querySelector('main h1, header h1, h1');
  const navigation = document.querySelector('nav.lab-links');
  if (!heading && !navigation) return;
  if (document.getElementById('galaxiplanizar')) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const preferenceKey = 'galaxiaplanismo.spiral.enabled';
  const surpriseKey = 'galaxiaplanismo.spiral.lastSurprise';
  const chance = .30;
  const cooldown = 15000;
  let enabled = true, lastSurprise = 0;
  try { enabled = localStorage.getItem(preferenceKey) !== 'false'; } catch {}
  try { lastSurprise = Number(sessionStorage.getItem(surpriseKey)) || 0; } catch {}
  // The standalone file preview carries its setting to other preview pages even
  // in browsers that isolate local-file storage by pathname.
  if (location.protocol === 'file:') {
    const choice = new URLSearchParams(location.search).get('galaxiplanizar');
    if (choice !== null) enabled = choice !== '0';
  }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.id = 'galaxiplanizar';
  toggle.className = 'btn btn-outline-info my-2';
  toggle.style.marginInlineStart = '8px';
  const intro = heading?.nextElementSibling;
  if (document.body.classList.contains('lab-immersive')) toggle.style.cssText+=';position:relative;z-index:21;margin:0 12px;color:inherit;';
  (intro?.tagName === 'BUTTON' ? intro : heading || navigation).after(toggle);

  const overlay = document.createElement('canvas');
  overlay.id = 'home-spiral-canvas';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.hidden = true;
  overlay.style.cssText = 'display:none;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;background:transparent!important;z-index:2147483646;pointer-events:none;border-radius:0!important;';
  document.body.append(overlay);

  const properties = [
    'display','position','top','right','bottom','left','width','height','min-width','min-height','max-width','max-height',
    'box-sizing','margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left',
    'border-top','border-right','border-bottom','border-left','border-radius','box-shadow','background-color','background-image',
    'color','font-family','font-size','font-weight','font-style','line-height','letter-spacing','word-spacing','text-align','text-transform',
    'text-decoration','text-shadow','white-space','overflow','overflow-wrap','word-break','visibility','opacity','transform','transform-origin',
    'flex','flex-direction','flex-wrap','flex-shrink','flex-grow','align-items','align-self','justify-content','justify-items','gap','row-gap','column-gap',
    'grid-template-columns','grid-template-rows','grid-column','grid-row','list-style-type','object-fit','vertical-align','fill','stroke','stroke-width',
    'stroke-linecap','stroke-linejoin','fill-opacity','stroke-opacity','z-index','appearance','accent-color','text-indent','text-overflow','font-variant-numeric'
  ];
  const ns = 'http://www.w3.org/1999/xhtml';
  let current = null, surpriseGeneration=0;
  let controlState=enabled?'ready':'disabled';
  function updateControls() {
    const actions = {
      ready: '🌀 Galaxiplanizar',
      playing: 'Detener espiral',
      disable: 'Desactivar Galaxiplanizar',
      disabled: 'Activar Galaxiplanizar',
    };
    controlState=!enabled?'disabled':current?'playing':controlState==='playing'?'disable':controlState;
    toggle.textContent=actions[controlState];
    toggle.dataset.state=controlState;
    toggle.title=enabled?'Sorpresas activadas':'Sorpresas desactivadas';
    if (location.protocol === 'file:') {
      const state = enabled ? '1' : '0';
      for (const link of document.querySelectorAll('a[href]')) {
        try {
          const url = new URL(link.href);
          if (url.protocol === 'file:' && /(?:preview\.html|preview-pages\/[^/]+\.html)$/.test(url.pathname)) {
            url.searchParams.set('galaxiplanizar',state);
            link.href = url.href;
          }
        } catch {}
      }
      try {
        const url = new URL(location.href);
        url.searchParams.set('galaxiplanizar',state);
        history.replaceState(history.state,'',url.href);
      } catch {}
    }
  }
  function setEnabled(value) {
    enabled = value;
    controlState=value?'ready':'disabled';
    try { localStorage.setItem(preferenceKey,String(enabled)); } catch {}
    if (!enabled) {surpriseGeneration++; if (current) stop();}
    updateControls();
  }
  updateControls();
  let lastCategory = document.body.dataset.spiralCategory || 'inicio';
  const profiles = {
    inicio: { turn: 2.8, pixel: 32, zoom: .20, shape: 1, duration: 2450 },
    observacion: { turn: 2.25, pixel: 25, zoom: -.09, shape: 1.7, duration: 2000 },
    fundamentos: { turn: -3.1, pixel: 38, zoom: .04, shape: 1, duration: 2200 },
    experimentacion: { turn: 3.65, pixel: 43, zoom: .24, shape: .85, duration: 2300 },
    investigacion: { turn: 2.85, pixel: 28, zoom: -.22, shape: 1.3, duration: 2250 },
    documentacion: { turn: -1.65, pixel: 22, zoom: .10, shape: 1.15, duration: 1900 },
  };
  function profileFor(category) {
    const base = profiles[category] || profiles.inicio;
    return { ...base, turn: base.turn*(.90+Math.random()*.20), pixel: base.pixel*(.90+Math.random()*.20), centerX: .47+Math.random()*.06, centerY: .46+Math.random()*.08 };
  }
  const mini = document.createElement('canvas');

  function visible(element) {
    const style = getComputedStyle(element);
    return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
  }
  function modalOpen() {
    return [...document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"], .modal.show')]
      .some(element => visible(element) && element.getClientRects().length);
  }
  function backgroundColor() {
    for (const element of [document.body,document.documentElement]) {
      const color=getComputedStyle(element).backgroundColor;
      if (color && color !== 'transparent' && color !== 'rgba(0, 0, 0, 0)') return color;
    }
    return matchMedia('(prefers-color-scheme: dark)').matches ? '#181818' : '#ffffff';
  }
  function inView(rect,width,height) {
    return rect.right>0&&rect.bottom>0&&rect.left<width&&rect.top<height;
  }
  function copyAppearance(source,target) {
    if (!target.style) return;
    const style=getComputedStyle(source);
    for (const prop of properties) {
      const value=style.getPropertyValue(prop);
      if (value) target.style.setProperty(prop,value);
    }
    // External background images cannot be fetched from an SVG foreignObject.
    if (/url\(/i.test(style.backgroundImage)) target.style.backgroundImage='none';
  }
  function imageSnapshot(element) {
    const canvas=document.createElement('canvas');
    const width=element.naturalWidth||element.videoWidth||element.width;
    const height=element.naturalHeight||element.videoHeight||element.height;
    if (!width||!height) return null;
    canvas.width=width;
    canvas.height=height;
    canvas.getContext('2d').drawImage(element,0,0);
    return canvas.toDataURL();
  }
  function cloneVisible(element,width,height) {
    if (['SCRIPT','STYLE','LINK','DIALOG','NOSCRIPT','IFRAME','AUDIO'].includes(element.tagName)||element===overlay||!visible(element)) return null;
    const rect=element.getBoundingClientRect();
    const svgChild=element.namespaceURI==='http://www.w3.org/2000/svg'&&element.tagName.toLowerCase()!=='svg';
    if (!svgChild && rect.width>0 && rect.height>0 && !inView(rect,width,height)) {
      // Preserve the flow height and width of unseen panels without serializing them.
      const placeholder=element.cloneNode(false);
      placeholder.removeAttribute('id');
      copyAppearance(element,placeholder);
      if (placeholder.style) placeholder.style.visibility='hidden';
      return placeholder;
    }
    if (['CANVAS','IMG','VIDEO'].includes(element.tagName)) {
      const image=document.createElement('img');
      copyAppearance(element,image);
      try {
        const source=imageSnapshot(element);
        if (source) image.src=source;
      } catch {
        // A visible cross-origin image is painted by the direct viewport fallback.
        if (inView(rect,width,height)) throw new Error('External visual content');
      }
      if (image.src) return image;
      const box=document.createElement('div');
      copyAppearance(element,box);
      return box;
    }
    const clone=element.cloneNode(false);
    clone.removeAttribute('id');
    copyAppearance(element,clone);
    if (element instanceof HTMLInputElement) {
      clone.setAttribute('value',element.value);
      clone.toggleAttribute('checked',element.checked);
    }
    if (element instanceof HTMLTextAreaElement) { clone.textContent=element.value; return clone; }
    if (element instanceof HTMLOptionElement) clone.toggleAttribute('selected',element.selected);
    for (const child of element.childNodes) {
      if (child.nodeType===Node.ELEMENT_NODE) {
        const result=cloneVisible(child,width,height);
        if (result) clone.append(result);
      } else if (child.nodeType===Node.TEXT_NODE) clone.append(child.cloneNode());
    }
    return clone;
  }
  async function captureDOM(width,height) {
    const body=document.body;
    const background=backgroundColor();
    const view=document.createElementNS(ns,'div');
    view.style.cssText=`position:relative;width:${width}px;height:${height}px;overflow:hidden;background:${background};`;
    const replica=document.createElementNS(ns,'div');
    copyAppearance(body,replica);
    const rect=body.getBoundingClientRect();
    Object.assign(replica.style,{position:'absolute',left:`${rect.left}px`,top:`${rect.top}px`,margin:'0',width:`${rect.width}px`,height:`${rect.height}px`,maxWidth:'none',maxHeight:'none'});
    for (const child of body.children) {
      const result=cloneVisible(child,width,height);
      if (result) replica.append(result);
    }
    view.append(replica);
    const html=new XMLSerializer().serializeToString(view);
    const markup=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><foreignObject width="100%" height="100%">${html}</foreignObject></svg>`;
    const url=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml;charset=utf-8'}));
    try {
      const image=new Image();
      image.src=url;
      await image.decode();
      const canvas=document.createElement('canvas');
      canvas.width=width;
      canvas.height=height;
      canvas.getContext('2d').drawImage(image,0,0);
      return {canvas,background};
    } finally { URL.revokeObjectURL(url); }
  }
  // Direct drawing keeps the visible geometry, text and live canvases when a
  // foreignObject cannot reproduce a complex page or a cross-origin image.
  function captureViewport(width,height) {
    const canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    const ctx=canvas.getContext('2d');
    const background=backgroundColor();
    ctx.fillStyle=background;
    ctx.fillRect(0,0,width,height);
    const transparent=color=>!color||color==='transparent'||color==='rgba(0, 0, 0, 0)';
    function drawText(text,style) {
      if (!text.textContent.trim()) return;
      ctx.fillStyle=style.color;
      ctx.font=`${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      ctx.textBaseline='middle';
      const range=document.createRange();
      for (const match of text.textContent.matchAll(/\S+/g)) {
        range.setStart(text,match.index);
        range.setEnd(text,match.index+match[0].length);
        const rect=range.getBoundingClientRect();
        if (inView(rect,width,height)) ctx.fillText(match[0],rect.left,rect.top+rect.height/2,Math.max(rect.width,1));
      }
    }
    function paint(element) {
      if (element===overlay||['SCRIPT','STYLE','LINK','DIALOG','NOSCRIPT','IFRAME','AUDIO'].includes(element.tagName)||!visible(element)) return;
      const rect=element.getBoundingClientRect();
      if (rect.width>0&&rect.height>0&&!inView(rect,width,height)) return;
      const style=getComputedStyle(element);
      const isBox=inView(rect,width,height)&&rect.width>0&&rect.height>0;
      ctx.save();
      ctx.globalAlpha*=Number(style.opacity)||1;
      if (isBox) {
        const radius=Math.min(parseFloat(style.borderTopLeftRadius)||0,rect.width/2,rect.height/2);
        ctx.beginPath();
        if (typeof ctx.roundRect==='function') ctx.roundRect(rect.left,rect.top,rect.width,rect.height,radius);
        else ctx.rect(rect.left,rect.top,rect.width,rect.height);
        if (!transparent(style.backgroundColor)) {ctx.fillStyle=style.backgroundColor;ctx.fill();}
        const border=parseFloat(style.borderTopWidth)||0;
        if (border&&!transparent(style.borderTopColor)) {ctx.strokeStyle=style.borderTopColor;ctx.lineWidth=border;ctx.stroke();}
        if (['CANVAS','IMG','VIDEO'].includes(element.tagName)) {
          try {ctx.drawImage(element,rect.left,rect.top,rect.width,rect.height);} catch {}
          ctx.restore();return;
        }
        if (element instanceof HTMLInputElement||element instanceof HTMLSelectElement||element instanceof HTMLTextAreaElement) {
          const text=element.value||element.placeholder||'';
          ctx.fillStyle=style.color;ctx.font=`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;ctx.textBaseline='middle';
          ctx.fillText(text,rect.left+6,rect.top+rect.height/2,Math.max(1,rect.width-12));
        }
      }
      if (element.namespaceURI!=='http://www.w3.org/2000/svg') {
        for (const child of element.childNodes) {
          if (child.nodeType===Node.ELEMENT_NODE) paint(child);
          else if (child.nodeType===Node.TEXT_NODE) drawText(child,style);
        }
      }
      ctx.restore();
    }
    const layers=[...document.body.children].sort((a,b)=>(Number(getComputedStyle(a).zIndex)||0)-(Number(getComputedStyle(b).zIndex)||0));
    for (const element of layers) paint(element);
    return {canvas,background};
  }
  async function capture(width,height) {
    if (document.body.classList.contains('lab-immersive')) return captureViewport(width,height);
    try { return await captureDOM(width,height); }
    catch { return captureViewport(width,height); }
  }
  function ease(t) { return t*t*(3-2*t); }
  function intensity(t) {
    if (t < .45) return ease(t/.45);
    if (t < .59) return 1;
    return ease((1-t)/.41);
  }
  function draw(ctx, source, width, height, time, background, profile) {
    const amount = intensity(time);
    const cx = width*profile.centerX, cy = height*profile.centerY;
    const radius = Math.max(1, Math.min(cx,cy));
    const pixel = Math.max(3, Math.round(3 + profile.pixel*amount));
    ctx.globalAlpha = 1;
    ctx.fillStyle = background;
    ctx.fillRect(0,0,width,height);
    if (amount < .04) {
      ctx.drawImage(source,0,0,width,height);
      return;
    }
    // Inverse mapping: every square samples a rotated location from the real page.
    const step = Math.max(pixel, Math.ceil(Math.sqrt(width*height/4800)));
    const columns = Math.ceil(width/pixel), rows = Math.ceil(height/pixel);
    if (mini.width !== columns) mini.width = columns;
    if (mini.height !== rows) mini.height = rows;
    const sampler = mini.getContext('2d');
    sampler.imageSmoothingEnabled = true;
    sampler.drawImage(source,0,0,mini.width,mini.height);
    ctx.imageSmoothingEnabled = false;
    for (let y=0;y<height;y+=step) {
      for (let x=0;x<width;x+=step) {
        const dx = x+step/2-cx, dy = y+step/2-cy;
        const r = Math.hypot(dx,dy)/radius;
        const turn = amount * profile.turn*(Math.exp(-Math.pow(r,2*profile.shape)*.65)+.10);
        const c = Math.cos(turn), s = Math.sin(turn);
        const zoom = 1 + profile.zoom*amount;
        const sx = Math.floor((cx+(dx*c+dy*s)*zoom)*mini.width/width);
        const sy = Math.floor((cy+(-dx*s+dy*c)*zoom)*mini.height/height);
        if (sx<0 || sy<0 || sx>=mini.width || sy>=mini.height) continue;
        ctx.drawImage(mini,sx,sy,1,1,x,y,Math.min(step,width-x),Math.min(step,height-y));
      }
    }
  }
  function stop() {
    current?.cancel();
    current = null;
    overlay.hidden = true;
    overlay.style.display = 'none';
    overlay.style.opacity = '1';
    updateControls();
  }
  async function play(category=lastCategory, fromSection=false) {
    if (!enabled || modalOpen()) return;
    if (current) stop();
    lastCategory = category;
    const profile = profileFor(category);
    if (fromSection && motion.matches) return;
    // Reduced motion still provides a short, static pixelated transition when requested.
    let cancelled = false;
    current = { cancel: () => { cancelled = true; } };
    updateControls();
    const width = document.documentElement.clientWidth, height = document.documentElement.clientHeight;
    try {
      const shot = await capture(width,height);
      if (cancelled) return;
      if (modalOpen()) { stop(); return; }
      overlay.width = width;
      overlay.height = height;
      const ctx = overlay.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      overlay.hidden = false;
      overlay.style.display = 'block';
      const reduced = motion.matches;
      const duration = reduced ? 280 : fromSection ? Math.min(1400, profile.duration) : profile.duration;
      const start = performance.now();
      function frame(now) {
        if (cancelled) return;
        if (modalOpen()) { stop(); return; }
        const time = Math.min(1,(now-start)/duration);
        if (time >= 1) { stop(); return; }
        if (reduced) {
          ctx.imageSmoothingEnabled = false;
          const mini = document.createElement('canvas');
          mini.width = Math.max(1,Math.round(width/14));
          mini.height = Math.max(1,Math.round(height/14));
          mini.getContext('2d').drawImage(shot.canvas,0,0,mini.width,mini.height);
          ctx.drawImage(mini,0,0,width,height);
          overlay.style.opacity = String(Math.sin(Math.PI*time)*.65);
        } else {
          draw(ctx,shot.canvas,width,height,time,shot.background,profile);
          overlay.style.opacity = String(Math.min(1, time/.075, (1-time)/.095));
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    } catch (error) {
      if (!cancelled) stop();
    }
  }
  function maybePlay(category, fromSection=false) {
    lastCategory = category;
    if (!enabled || motion.matches || current || Date.now()-lastSurprise<cooldown || Math.random()>=chance) return;
    lastSurprise = Date.now();
    try { sessionStorage.setItem(surpriseKey,String(lastSurprise)); } catch {}
    const requestedAt=Date.now(), generation=++surpriseGeneration;
    function waitForDialog() {
      if (generation!==surpriseGeneration || !enabled || motion.matches || current || Date.now()-requestedAt>30000) return;
      if (modalOpen()) { setTimeout(waitForDialog,250); return; }
      play(category,fromSection);
    }
    waitForDialog();
  }
  toggle.addEventListener('click',()=>{
    switch (controlState) {
      case 'disabled': setEnabled(true); break;
      case 'playing': stop(); break;
      case 'disable': setEnabled(false); break;
      case 'ready': play(); break;
    }
  });
  window.addEventListener('storage',event=>{
    if (event.key===preferenceKey) {
      const next=event.newValue!=='false';
      if (enabled!==next) controlState=next?'ready':'disabled';
      enabled=next;
      if (!enabled) {surpriseGeneration++;if (current) stop();}
      updateControls();
    }
  });
  window.addEventListener('lab:spiral',event=>maybePlay(event.detail?.category || lastCategory,true));
  window.addEventListener('resize',()=>{ if (current) stop(); });
  window.addEventListener('scroll',()=>{ if (current) stop(); },{passive:true});
  document.addEventListener('keydown',event=>{ if (event.key === 'Escape' && current) stop(); });
  // Draw a new surprise on eligible section entries, respecting the stored preference.
  if (!motion.matches) {
    const enter = () => setTimeout(()=>{
      if (!current) maybePlay(document.body.dataset.spiralCategory || 'inicio');
    },350);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',enter,{once:true});
    else enter();
    window.addEventListener('pageshow',event=>{ if (event.persisted) enter(); });
  }
})();
