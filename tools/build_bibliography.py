from pathlib import Path
import json,re,html
from urllib.parse import urlparse
ROOT=Path(__file__).resolve().parents[1]
BASE="https://jiriartem.github.io/Galaxiaplanism-lab/"
REPO="https://github.com/jiriartem/Galaxiaplanism-lab"
def esc(x):
    return html.escape(str(x),quote=True)
def href(url):
    if url.startswith(("https://","http://")):
        return url
    if url.endswith(".md"):
        from posixpath import normpath
        return REPO+"/blob/main/"+normpath("research/"+url)
    return url
def link(url,label):
    return f'<a href="{esc(href(url))}">{esc(label)}</a>'
def render():
    refs=json.loads((ROOT/"catalog/bibliography.json").read_text(encoding="utf-8"))
    markdown=(ROOT/"research/BIBLIOGRAPHY.md").read_text(encoding="utf-8")
    groups={}
    def group(name): return groups.setdefault(name,[])
    for r in refs:
        n=int(r["id"].split("-")[-1])
        name=("Desarrollo, algoritmos y modelos" if n<=9 else
              "Geometría, aproximaciones y cálculo" if n<=17 else
              "Cosmología, redshift y distancias" if n<=21 else
              "Sistema solar, observación y gravitación" if n<=40 else "Datos observacionales" if n<=43 else "Fermat y transformaciones aritméticas" if n<=46 else "Sesgos, sobrecorrección y límites de la inferencia")
        group(name).append((r["id"],[link(r["url"],r["title"])],r["author"],
                          " · ".join(filter(None,[r.get("relation"),r.get("scope"),r.get("note"),"Consulta: "+r["accessed"] if r.get("accessed") else ""]))))
    # Additional references are published in topical lists in the source Markdown.
    # Preserve the source line and all associated links; no inferred author or DOI.
    tail=markdown.split("## Propagación y representación",1)[1]
    topic="Propagación y representación"
    pattern=re.compile(r"\[([^\]]+)\]\(([^)]+)\)|(https?://[^\s<>]+)")
    for line in tail.splitlines():
        if line.startswith(("## ","### ")):
            topic=re.sub(r"\s*\(22-12-2026\)$","",line.lstrip("# ").strip())
        elif line.startswith("- "):
            raw=line[2:].strip()
            matches=list(pattern.finditer(raw))
            if not matches: continue
            links=[]
            for k,m in enumerate(matches):
                if m.group(1):
                    label=m.group(1).strip("*")
                    url=m.group(2)
                else:
                    url=m.group(3).rstrip(".,;")
                    label=raw[:m.start()].strip(" .:*") if k==0 else url
                    if not label: label=url
                links.append(link(url,label))
            # The full source line remains available with its original context.
            group(topic).append(("",links,"",raw))
    # Add a section entry even when two groups reference the same publication.
    count=sum(map(len,groups.values()))
    meta="Bibliografía científica y técnica del Galaxiaplanismo Lab. Consulta las fuentes originales por tema, título y autor, con sus notas y procedencia."
    ld={"@context":"https://schema.org","@type":"CollectionPage","name":"Bibliografía científica y técnica","description":meta,"url":BASE+"research/bibliography.html","inLanguage":"es","isPartOf":{"@type":"WebSite","name":"Galaxiaplanismo Lab","url":BASE}}
    page=['<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
          '<title>Bibliografía · Galaxiaplanismo Lab</title>',
          f'<meta name="description" content="{esc(meta)}"><link rel="canonical" href="{BASE}research/bibliography.html"><meta property="og:type" content="website"><meta property="og:title" content="Bibliografía científica y técnica · Galaxiaplanismo Lab"><meta property="og:description" content="{esc(meta)}"><meta property="og:url" content="{BASE}research/bibliography.html">',
          '<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>',
          '<link rel="stylesheet" href="../style/lab.css"><link rel="stylesheet" href="../style/navigation.css">',
          '''<style>main{max-width:850px;margin:auto}h1{margin:.5rem 0 1rem}h2{font-size:1.15rem;margin:1.35rem 0 .35rem;padding-bottom:.3rem;border-bottom:1px solid var(--line)}.bib-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.bib-controls label{flex:1 1 190px;margin:0;font-size:.85rem;color:var(--muted)}.bib-controls input,.bib-controls select{display:block;width:100%;box-sizing:border-box;font:inherit;border:1px solid var(--line);padding:.55rem .65rem;min-height:44px}.bib-list{list-style:none;padding:0;margin:0}.bib-item{border-bottom:1px solid var(--line);padding:.75rem 0;overflow-wrap:anywhere}.bib-item a{font-weight:600;text-decoration:underline;text-underline-offset:3px}.bib-author{display:block;color:var(--muted);font-size:.87rem}.bib-item details{font-size:.85rem;color:var(--muted);margin-top:.25rem}.bib-item summary{cursor:pointer;min-height:24px}.bib-item details p{margin:.25rem 0}.bib-count{font-size:.83rem;color:var(--muted);margin:.4rem 0}.bib-footer{border-top:1px solid var(--line);margin-top:1.6rem;padding-top:1rem;font-size:.85rem}[hidden]{display:none!important}</style>''',
          '</head><body><main><h1>Bibliografía</h1>',
          '<div id="bib-controls" class="bib-controls" hidden><label>Buscar por título, autor o tema<input id="bib-search" type="search" placeholder="Ej. Leavitt, Fourier, NASA"></label><label>Tema<select id="bib-topic"><option value="">Todos los temas</option>']
    for i,name in enumerate(groups):
        page.append(f'<option value="{i}">{esc(name)}</option>')
    page.extend(['</select></label></div>',f'<p class="bib-count" id="bib-count" role="status">{count} fichas de referencias</p>'])
    for i,(name,items) in enumerate(groups.items()):
        page.append(f'<section class="bib-group" data-topic="{i}"><h2>{esc(name)}</h2><ul class="bib-list">')
        for rid,links,author,note in items:
            anchor=f' id="{esc(rid)}"' if rid else ""
            page.append(f'<li class="bib-item"{anchor}>{" · ".join(links)}')
            if author: page.append(f'<span class="bib-author">{esc(author)}</span>')
            if note: page.append(f'<details><summary>Notas y procedencia</summary><p>{esc(note)}</p></details>')
            page.append('</li>')
        page.append('</ul></section>')
    page.extend(['<p id="bib-empty" hidden>No hay referencias para esa búsqueda.</p>',
        f'<footer class="bib-footer"><a href="{REPO}/blob/main/research/BIBLIOGRAPHY.md">Registro bibliográfico completo (Markdown)</a> · <a href="../catalog/bibliography.json">Catálogo JSON</a> · <a href="../knowledge/">Conocimiento abierto y citación</a><p>Consulta las fuentes originales, descubre sus aportaciones y respeta sus condiciones de reutilización.</p></footer></main>',
        '''<script>(()=>{const q=document.getElementById('bib-search'),topic=document.getElementById('bib-topic'),groups=[...document.querySelectorAll('.bib-group')],norm=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');const entries=groups.map(g=>({g,items:[...g.querySelectorAll('.bib-item')].map(el=>({el,text:norm(g.querySelector('h2').textContent+' '+el.textContent)}))}));function apply(){const terms=norm(q.value).trim().split(/\\s+/).filter(Boolean);let n=0;for(const {g,items} of entries){let visible=0;for(const {el,text} of items){const show=(!topic.value||topic.value===g.dataset.topic)&&terms.every(t=>text.includes(t));el.hidden=!show;if(show)visible++}g.hidden=!visible;n+=visible}document.getElementById('bib-count').textContent=n+' fichas de referencias';document.getElementById('bib-empty').hidden=!!n}q.addEventListener('input',apply);topic.addEventListener('change',apply);document.getElementById('bib-controls').hidden=false})()</script>''',
        '<script defer src="../lib/navigation.js?v=bibliography1"></script></body></html>'])
    return "\n".join(page)+"\n"

