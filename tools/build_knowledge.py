"""Generate the public, no-JavaScript knowledge layer from an explicit allowlist.

Run python tools/build_knowledge.py after changes to public content or models.
Do not enumerate files: unpublished drafts and restricted materials are excluded.
"""
import argparse
from build_bibliography import render as render_bibliography
import html
import json
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://jiriartem.github.io/Galaxiaplanism-lab/"
REPO = "https://github.com/jiriartem/Galaxiaplanism-lab"
AUTHOR = "José Luis Iriarte Madurga"
LICENSE = "https://creativecommons.org/licenses/by/4.0/"
TITLE = "Galaxiaplanismo Lab"
SCOPE = "Un globo sonda de ideas. Espacio de curiosidad y exploración conceptual: modelos computacionales, demostraciones matemáticas, investigación abierta, búsqueda de sesgos y diversidad de lenguajes."
RIGHTS = ("Los textos e ilustraciones originales de José Luis Iriarte Madurga se ofrecen "
          "bajo CC BY 4.0. Conserva la atribución, el enlace a la licencia y una indicación "
          "de las modificaciones. La licencia no se extiende al código ni a fotografías, "
          "datos, citas, materiales o elementos de terceros; consulta sus condiciones específicas.")
# Public pages are explicitly selected, rather than discovered from all repository files.
# (identifier, page path, title, category, nature, summary)
SECTIONS = [
 ("inicio", "", "Galaxiaplanismo Lab", "Inicio", "Presentación", SCOPE),
 ("analizador", "analysis/", "Analizador de imágenes", "Observación", "Herramienta experimental",
  "Explora qué mecanismos podrían reproducir una imagen y compara sus semejanzas y diferencias mediante modelos computacionales."),
 ("observacion-inversa", "research/inverse-observation.html", "Lo que permanece y lo que se pierde", "Observación", "Juego experimental e investigación inversa",
  "Juego de observación inversa: transforma imágenes del Sol, Juno y R Doradus, compara frecuencias, posiciones y distancias, y contrasta hipótesis sin conocer el objeto sintético."),
 ("guia", "demo/", "Demostración guiada", "Observación", "Demostración conceptual",
  "Recorrido interactivo por diferentes mecanismos de formación de imágenes. Experimenta con algoritmos, parámetros y representaciones."),
 ("orbita", "experiments/orbital-observer.html", "La órbita que parece dar marcha atrás", "Observación", "Visualización exploratoria",
  "Compara órbitas circulares coplanares y el movimiento aparente desde la Tierra; incluye planetas conocidos, objetos hipotéticos y un halo conceptual de partículas en varios planos."),
 ("pi", "pi/", "De la derivada a la deriva", "Fundamentos", "Demostración numérica e hipótesis",
  "Explora las aproximaciones de π, la discretización, Bresenham y la acumulación de errores angulares y de propagación en la reconstrucción de trayectorias."),
 ("integracion-orbital", "pi/orbital-integration.html", "Integración orbital y propagación del error", "Fundamentos", "Ensayo computacional",
  "Compara Euler, Runge–Kutta y Verlet en un arco orbital sintético observado desde la Tierra, con un error experimental común en π para aislar su propagación."),
 ("sombra", "experiments/shadow.html", "Sombra que tanto me asombra", "Fundamentos", "Demostración e hipótesis abierta",
  "Explora la propagación y superposición de ondas, la dispersión óptica y la hipótesis del eclipse gravitacional mediante transformaciones geométricas y franjas orbitales."),
 ("dimensiones", "dimensions/", "Más allá del espacio-tiempo", "Fundamentos", "Demostración matemática",
  "Series de Fourier, frecuencias, magnitudes, coordenadas y espacio-tiempo. Explora las relaciones entre diferentes lenguajes matemáticos y sus aplicaciones."),
 ("fermat", "fermat/", "Fermat y los cuadrados de colores", "Fundamentos", "Demostración matemática",
  "Explora el último teorema de Fermat mediante cuadrados y cubos, superficies y una recta sincronizadas, recorrido inverso, paridad, residuos modulares y normalización numérica."),
 ("criptologia", "cryptography/", "Galaxia de incógnito", "Fundamentos", "Demostración matemática",
  "Explora cómo transformar texto e imágenes sintéticas en números, aplicar operaciones reversibles, añadir ruido y recuperar los datos con la receta del cifrado."),
 ("euclides", "euclid/", "De Euclides al espacio matemático", "Fundamentos", "Demostración matemática",
  "Compara geometrías esféricas, euclídeas e hiperbólicas mediante π efectivo, curvatura, discretización e ingeniería inversa."),
 ("tiempo", "time/", "Del cielo al reloj atómico", "Fundamentos", "Divulgación y sensibilidades",
  "Historia de medición del tiempo, ciclos naturales, frecuencias, efecto Doppler y retraso de señales. Distingue precisión instrumental de inferencia del emisor."),
 ("catalogo", "experiments/compare.html#catalogo", "Catálogo de modelos", "Experimentación", "Catálogo experimental",
  "Registro de modelos computacionales, sus parámetros y mecanismos; los estados y las versiones se recogen en el catálogo JSON."),
 ("comparador", "experiments/compare.html#comparar", "Modelos comparativos", "Experimentación", "Herramienta experimental",
  "Compara dos simulaciones o parámetros de un mismo modelo, conserva la escala y exporta los ensayos."),
 ("interacciones", "players/", "Interacciones interiores y exteriores", "Experimentación", "Juego matemático e hipótesis",
  "Explora interacciones múltiples, agrupaciones, fronteras y equilibrios mediante un juego inspirado en Nash y ejemplos de dinámica orbital."),
 ("interfaces-opticas", "research/interfaces-opticas.html", "El cielo visto a través de interfaces", "Investigación", "Hipótesis abierta y ensayo óptico",
  "Hipótesis experimental sobre capas ópticas entre el sistema solar, los objetos galaxiaplanistas y las estrellas. Analogías, predicciones y pruebas independientes."),
 ("solar", "research/solar-outward.html", "Del sistema solar hacia fuera", "Investigación", "Líneas abiertas",
  "Propone calibrar con observaciones cercanas antes de extrapolar y explorar hipótesis sobre gravedad, ondas, energía oscura y propagación. Separa observación, reducción, interpretación, predicción, incertidumbre y residuos."),
 ("balance", "research/directional-balance.html", "El equilibrio que vemos", "Investigación", "Ingeniería inversa y balance direccional",
  "Ingeniería inversa de la dinámica actual de Mercurio y Venus mediante balances direccionales de energía, impulso y momento angular."),
 ("laniakea", "laniakea/", "Galaxias y Laniakea", "Investigación", "Animación conceptual",
  "Viaje visual y conceptual por estructuras ramificadas y cambios de perspectiva del observador."),
 ("atlas", "cases/", "3I/ATLAS: ¿cola, rastro o apariencia óptica?", "Investigación", "Caso de estudio abierto",
  "Explora las contribuciones de la materia, la iluminación, la propagación de señales y la geometría de observación a las estructuras visibles."),
 ("mirada", "bias/", "Depurar la mirada", "Documentación", "Metodología y autocrítica",
  "Explora múltiples lenguajes para describir fenómenos y revisa sesgos de selección, autoridad, género, cultura y especie, y la procedencia del dato. Aplica la misma exigencia a las ideas propias y a modelos establecidos."),
 ("inversion-error", "bias/inversion-del-error.html", "La inversión del error", "Documentación", "Ensayo y propuesta metodológica",
  "Explora cómo la corrección excesiva de un sesgo puede invertirlo, con precedentes históricos, referencias científicas y una propuesta de auditoría de la observación y los límites entre sistemas."),
 ("glpm-rex", "bias/glpm-rex.html", "GLPM - REX (Galaxiaplanismo, resumen ejecutivo rex)", "Documentación", "Sátira y autocrítica", "Texto de José Luis Iriarte Madurga sobre sesgos metodológicos, exceso de acrónimos y planteamientos de investigación; publicado originalmente en LinkedIn el 7 de mayo de 2026."),
 ("autocritica", "bias/hossenfelderometro.html", "Sabine Hossenfelderómetro", "Documentación", "Autoevaluación editorial",
  "Seguimiento de investigaciones, preguntas abiertas, resultados reproducibles y próximos pasos. Homenaje editorial independiente a Sabine Hossenfelder."),
 ("datos", "research/observed-data.html", "Datos observacionales", "Investigación", "Reproducción y sensibilidades",
  "Reproduce cálculos sobre tablas reducidas de espectros solares y del fondo de microondas, conserva las referencias originales y distingue recalibración de nuevas mediciones."),
 ("representaciones", "research/number-representations.html", "Fracciones frente a decimales", "Fundamentos", "Ensayo computacional",
  "Compara el rendimiento y la precisión numérica de representaciones racionales, enteras y binarias mediante experimentos computacionales."),
 ("vectores", "pi/vector-trace.html", "Un objeto, tres posiciones", "Fundamentos", "Auditoría numérica",
  "Ingeniería inversa de trayectorias: compara modelos cosmológicos, aproximaciones numéricas y residuos de coordenadas a partir de señales sintéticas."),
 ("bibliografia", "research/bibliography.html", "Bibliografía científica y técnica", "Documentación", "Referencias",
  "Bibliografía científica y técnica del Galaxiaplanismo Lab. Consulta las fuentes originales por tema, título y autor, con sus notas y procedencia."),
 ("archivo-artistico", "archivo-artistico.html", "Poesía y música", "Archivo y documentación", "Archivo artístico", "Acceso conjunto a poesía, textos y música de Stidiek."),
 ("poesia", "poesia/", "Poesía y textos", "Archivo y documentación", "Poesía", "Negro, poema de José Luis Iriarte Madurga, y acceso a la recopilación de poemas."),
 ("poemarios", "poesia/poemas.html", "Recopilación de poemas", "Archivo y documentación", "Índice literario", "Índice de poemarios y textos de José Luis Iriarte Madurga: La letra pequeña, Janice pudo escribir, Poemas III y recital Museo Oteiza."),
 ("letra", "poesia/letra.html", "La letra pequeña", "Archivo y documentación", "Poemario", "Poemario de José Luis Iriarte Madurga con índice de poemas."),
 ("janice", "poesia/janice.html", "Janice pudo escribir", "Archivo y documentación", "Poemario", "Poemario de José Luis Iriarte Madurga con la ilustración de la portada original."),
 ("poemas-iii", "poesia/poemas-iii.html", "Poemas III", "Archivo y documentación", "Poemas", "Selección de poemas de José Luis Iriarte Madurga."),
 ("oteiza", "poesia/oteiza.html", "Recital Museo Oteiza", "Archivo y documentación", "Poesía y texto", "Poética y poemas de José Luis Iriarte Madurga para el recital del Museo Oteiza."),
 ("en-mi-rio", "poesia/en-mi-rio.html", "En mi río", "Archivo y documentación", "Poema", "Poema de José Luis Iriarte Madurga, localizado en LinkedIn."),
 ("musica", "musica/", "Música", "Archivo y documentación", "Música", "Acceso a la música de Stidiek en plataformas digitales y resumen histórico de escuchas en Jamendo y oyentes en Last.fm."),
 ("linkedin-publicaciones", "research/linkedin-index.html", "Artículos y publicaciones en LinkedIn", "Archivo y documentación", "Índice de publicaciones", "Índice consultable de artículos y publicaciones de José Luis Iriarte Madurga en LinkedIn, con fechas, enlaces y resúmenes; las fechas relativas del feed se identifican como aproximadas."),
 ("linkedin-destacados", "research/linkedin-featured.html", "Destacados de LinkedIn", "Archivo y documentación", "Réplica textual", "Replica en el orden visible los títulos y textos de los veinte elementos destacados del perfil de José Luis Iriarte Madurga, con enlace directo a cada publicación o medio original."),
]
LIVE = {"M001": "experiments/moving-sphere.html", "M007": "experiments/medium-memory.html",
        "M025": "experiments/moving-observer.html", "M026": "experiments/observer-halo.html", "M027": "experiments/orbital-observer.html"}

MODEL_DESCRIPTIONS = {'M001': 'Modelo computacional M001: Esfera móvil. Explora la ocultación de un fondo sintético y compara geometría e intensidad de imágenes.', 'M007': 'Modelo computacional M007: Memoria del medio. Explora transporte, difusión, decaimiento y distintos tiempos de respuesta.', 'M025': 'Modelo computacional M025: El observador en movimiento. Explora la geometría y los cambios de perspectiva mediante movimientos relativos.', 'M026': 'Modelo computacional M026: La estela de una esfera fija. Explora perspectiva, exposición acumulada y estructuras visuales.', 'M027': 'Modelo computacional M027: Órbitas aparentes y halos. Explora movimiento relativo e ilustraciones conceptuales de partículas.'}

def url(path):
    return path if path.startswith("https://") else BASE + path

def esc(value):
    return html.escape(str(value), quote=True)

def link(href, label):
    return f'<a href="{esc(href)}">{esc(label)}</a>'

def citation(title, href, version=None):
    v = f" (versión {version})" if version else ""
    return f"Iriarte Madurga, J. L. (s. f.). {title}{v}. Galaxiaplanismo Lab. {href}"

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Fail if generated files differ")
    args = parser.parse_args()
    models = json.loads((ROOT / "catalog/models.json").read_text(encoding="utf-8"))
    sections = [dict(id=i, url=url(p), title=t, category=c, kind=k, summary=s,
                     reference=citation(t,url(p))) for i,p,t,c,k,s in SECTIONS]
    entries = []
    for model in models:
        mid = model["id"]
        target = BASE + "knowledge/#" + mid
        item = dict(model, citation_url=target, simulator=url(LIVE.get(mid,"experiments/compare.html#catalogo")),
                    source=REPO + "/blob/main/" + model["module"],
                    reference_text=citation(f'{mid}: {model["name"]}',target,model["version"]))
        if mid in MODEL_DESCRIPTIONS:
            item["summary"] = MODEL_DESCRIPTIONS[mid]
        entries.append(item)
    references = {
        "bibliography": BASE + "research/bibliography.html",
        "bibliography_markdown": REPO + "/blob/main/research/BIBLIOGRAPHY.md",
        "bibliography_json": BASE + "catalog/bibliography.json",
        "observational_data_provenance": REPO + "/blob/main/research/data/README.md",
        "model_catalog": BASE + "catalog/models.json",
        "citation_file": REPO + "/blob/main/CITATION.cff",
    }
    data = dict(schema_version=1, title=TITLE, creator=AUTHOR, url=BASE, language="es",
                scope=SCOPE, content_license=LICENSE, license_scope=RIGHTS,
                repository=REPO, citation=citation(TITLE,BASE), references=references,
                sections=sections, models=entries)
    outputs = {"research/bibliography.html": render_bibliography()}
    outputs["knowledge/index.json"] = json.dumps(data,ensure_ascii=False,indent=2) + "\n"
    txt = [f"# {TITLE} — conocimiento abierto", "", SCOPE, "", f"Autor: {AUTHOR}", RIGHTS,
           f"Licencia: {LICENSE}", f"Cita: {data['citation']}", "",
           "El código y datos de terceros conservan sus condiciones. Consulta el trabajo original para citar resultados ajenos.",
           "Los modelos son experimentales; consulta su estado y versión. Para reproducir, registra también la revisión (commit/tag) y la configuración.", "", "## Secciones"]
    for s in sections:
        txt.extend([f"### {s['title']} ({s['kind']})", s["summary"], f"Fuente: {s['url']}", f"Cita: {s['reference']}", ""])
    txt.append("## Modelos")
    for m in entries:
        txt.extend([f"### {m['id']} — {m['name']} · {m['version']}",
                    m.get("summary") or m.get("hypothesis") or "Demostración computacional; consultar el simulador y su módulo.",
                    f"Estado: {m['status']}; validación física: {m['validation']}.",
                    f"Referencia de catálogo: {m.get('reference') or 'no asignada'}",
                    f"Cita: {m['reference_text']}", f"Simulador/catálogo: {m['simulator']}", f"Código: {m['source']}", ""])
    txt.extend(["## Referencias originales", *[f"- {k}: {v}" for k,v in references.items()], ""])
    outputs["knowledge/index.txt"] = "\n".join(txt)
    llms = [f"# {TITLE}", "", f"> {SCOPE}", "", f"Autor: {AUTHOR}. {RIGHTS}",
            "Consulta el alcance de cada sección y modelo. Cita la sección precisa, el modelo y su versión, y las fuentes originales cuando corresponda.", "",
            "## Índices y referencias", f"- [Consulta humana y citas]({BASE}knowledge/): Referencias por sección y modelo.",
            f"- [Texto completo del índice]({BASE}knowledge/index.txt): Resúmenes y referencias legibles sin JavaScript.",
            f"- [Índice JSON]({BASE}knowledge/index.json): Metadatos de secciones y modelos.",
            f"- [Catálogo de modelos]({references['model_catalog']}): Versiones y validación.",
            f"- [Bibliografía por temas]({references['bibliography']}): Fuentes originales y notas.",
            f"- [Bibliografía JSON]({references['bibliography_json']}): Referencias originales.",
            f"- [CITATION.cff]({references['citation_file']}): Cita del proyecto.", "", "## Secciones públicas"]
    llms.extend(f"- [{s['title']}]({s['url']}): {s['summary']}" for s in sections)
    outputs["llms.txt"] = "\n".join(llms) + "\n"
    sitemap = ET.Element("urlset",xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    urls = {s["url"].split("#")[0] for s in sections if s["url"].startswith(BASE)}
    urls |= {url(p) for p in LIVE.values()} | {BASE+"knowledge/"}
    for address in sorted(urls):
        ET.SubElement(ET.SubElement(sitemap,"url"),"loc").text = address
    ET.indent(sitemap)
    outputs["sitemap.xml"] = '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(sitemap,encoding="unicode") + "\n"

    page = ['<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
            '<title>Conocimiento abierto y citación · Galaxiaplanismo Lab</title>',
            '<meta name="description" content="Índice de conocimiento abierto, referencias y citas de las secciones y modelos del Galaxiaplanismo Lab."><meta property="og:type" content="website"><meta property="og:title" content="Conocimiento abierto y citación · Galaxiaplanismo Lab"><meta property="og:description" content="Índice de conocimiento abierto, referencias y citas de las secciones y modelos del Galaxiaplanismo Lab."><meta property="og:url" content="https://jiriartem.github.io/Galaxiaplanism-lab/knowledge/">',
            f'<meta name="author" content="{esc(AUTHOR)}"><link rel="canonical" href="{BASE}knowledge/"><link rel="license" href="{LICENSE}">',
            '<script type="application/ld+json">' + json.dumps({"@context":"https://schema.org","@type":"WebPage","name":"Conocimiento abierto y citación","url":BASE+"knowledge/","description":"Índice de conocimiento abierto, referencias y citas de las secciones y modelos del Galaxiaplanismo Lab.","inLanguage":"es","creator":{"@type":"Person","name":AUTHOR},"license":LICENSE,"isPartOf":{"@type":"WebSite","name":TITLE,"url":BASE}},ensure_ascii=False) + '</script>',
            '<link rel="stylesheet" href="../style/lab.css"><link rel="stylesheet" href="../style/navigation.css">',
            '<style>main{max-width:920px;margin:auto}section{margin:2rem 0}article{padding:1rem;margin:1rem 0;border:1px solid var(--line);border-radius:12px;background:var(--panel)}article p{margin:.5rem 0}code,a{overflow-wrap:anywhere}.citation{font-size:.9rem}.jump{display:flex;flex-wrap:wrap;gap:12px}a:focus-visible{outline:2px solid currentColor;outline-offset:3px}</style>',
            '</head><body><main><p><a href="../index.html">← Inicio</a></p><h1>Conocimiento abierto y citación</h1>',
            f'<p>{esc(SCOPE)}</p><p>Autor: {esc(AUTHOR)}.</p>',
            '<nav class="jump" aria-label="En esta página"><a href="#reutilizacion">Reutilización</a><a href="#secciones">Secciones</a><a href="#modelos">Modelos</a><a href="#fuentes">Fuentes</a></nav>',
            '<section id="reutilizacion"><h2>Compartir y reutilizar</h2>',
            f'<p>{esc(RIGHTS)}</p><p>{link(LICENSE,"Creative Commons Atribución 4.0 Internacional")} · {link("../CONTENT-LICENSE.txt","Alcance de la licencia")}</p>',
            '<p>Se agradece la referencia a la sección consultada. Si se reproducen resultados, indica la versión del modelo, el commit o etiqueta de GitHub, los parámetros y las fuentes originales. No atribuyas a este laboratorio los resultados de otras personas o comunidades.</p>',
            f'<p class="citation">{esc(data["citation"])}</p><p>{link("../CITATION.cff","CITATION.cff")} · {link("index.json","Índice JSON")} · {link("index.txt","Índice en texto")} · {link("../llms.txt","Índice para asistentes IA")} · {link("../sitemap.xml","Mapa XML")}</p></section>',
            '<section id="secciones"><h2>Secciones y referencias</h2>']
    for s in sections:
        page.append(f'<article id="{esc(s["id"])}"><h3>{link(s["url"],s["title"])}</h3><p><strong>{esc(s["kind"])}</strong> · {esc(s["category"])}</p><p>{esc(s["summary"])}</p><p class="citation"><strong>Citar:</strong> {esc(s["reference"])}</p></article>')
    page.append('</section><section id="modelos"><h2>Modelos computacionales</h2><p>Cada ficha tiene una URL propia con ancla. Consulta la versión, el estado técnico y el estado del contraste físico.</p>')
    for m in entries:
        page.append(f'<article id="{esc(m["id"])}"><h3>{esc(m["id"])} · {esc(m["name"])}</h3><p>Versión {esc(m["version"])} · Estado técnico: {esc(m["status"])} · Validación física: {esc(m["validation"])}</p><p>{esc(m.get("summary") or m.get("hypothesis") or "Demostración computacional; consultar el simulador.")}</p><p>{link(m["simulator"],"Simulador o catálogo")} · {link(m["source"],"Código fuente")}</p><p>Referencia de catálogo: {esc(m.get("reference") or "no asignada")}.</p><p class="citation"><strong>Citar:</strong> {esc(m["reference_text"])}</p></article>')
    page.extend(['</section><section id="fuentes"><h2>Fuentes y procedencia</h2><ul>',
                 *[f'<li>{link(v,k.replace("_"," "))}</li>' for k,v in references.items()],
                 '</ul><p>La bibliografía distingue fundamentos, consultas y contrastes futuros. Conserva atribución y condiciones de uso de los datos y las imágenes.</p></section></main>',
                 '<script defer src="../lib/navigation.js?v=knowledge1"></script></body></html>'])
    outputs["knowledge/index.html"] = "\n".join(page) + "\n"
    for path, content in outputs.items():
        dest = ROOT / path
        if args.check:
            if not dest.is_file() or dest.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Desactualizado: {path}")
        else:
            dest.parent.mkdir(parents=True,exist_ok=True)
            dest.write_text(content,encoding="utf-8")
    print(f"{len(outputs)} archivos generados/verificados, {len(sections)} secciones y {len(entries)} modelos")

if __name__ == "__main__":
    main()



