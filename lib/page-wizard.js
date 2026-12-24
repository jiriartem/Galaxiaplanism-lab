(()=>{
  const root=document.querySelector('[data-lab-wizard]');
  if(!root)return;
  const pages=[...root.querySelectorAll(':scope > [data-step]')];
  if(!pages.length)return;
  document.body.classList.add('lab-wizard-active');
  root.classList.add('lab-wizard');
  const body=document.createElement('div');
  body.className='lab-wizard-body';
  pages.forEach(p=>{p.classList.add('lab-wizard-page');body.append(p)});
  const nav=document.createElement('nav');
  nav.className='lab-wizard-nav lab-step-nav';
  nav.setAttribute('aria-label','Pasos del experimento');
  nav.innerHTML='<button class="lab-step-prev" type="button" aria-label="Anterior">← Anterior</button><span class="lab-step-progress" aria-live="polite" aria-atomic="true"></span><button class="lab-step-next" type="button" aria-label="Siguiente">Siguiente →</button>';
  root.prepend(nav);
  root.append(body);
  const [prev,next]=nav.querySelectorAll('button'),label=nav.querySelector('span');
  let i=0;
  function show(n,focus=false){
    if(!Number.isInteger(n))return;
    i=Math.max(0,Math.min(pages.length-1,n));
    pages.forEach((p,j)=>p.hidden=j!==i);
    label.textContent=(i+1)+' / '+pages.length+' · '+pages[i].dataset.step;
    prev.disabled=i===0;
    next.disabled=i===pages.length-1;
    body.scrollTop=0;
    if(focus){
      const h=pages[i].querySelector('h2,h3')||pages[i];
      h.tabIndex=-1;
      h.focus({preventScroll:true});
    }
  }
  prev.onclick=()=>show(i-1,true);
  next.onclick=()=>show(i+1,true);
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-next-step]');
    if(b&&!b.disabled)show(Number(b.dataset.nextStep),true);
  });
  function showHash(){
    const index=pages.findIndex(p=>p.id&&"#"+p.id===location.hash);
    if(index>=0){show(index);return true}
    return false;
  }
  window.addEventListener('hashchange',showHash);
  if(!showHash())show(0);
})();
