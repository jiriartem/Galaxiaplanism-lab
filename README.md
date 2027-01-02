# Galaxiaplanismo Lab
Un globo sonda de ideas. Espacio de curiosidad y exploración conceptual: modelos computacionales, demostraciones matemáticas, investigación abierta, búsqueda de sesgos y diversidad de lenguajes. Laboratorio de reconstrucción inversa de imágenes. M001: esfera móvil y ocultación de un fondo sintético. El falso color se aplica después de integrar las muestras. El falso color visualiza los campos sintéticos; las comparaciones astronómicas son una línea de investigación. REF-0001 se conserva localmente hasta aclarar derechos. Ejecutar mediante GitHub Pages o `python -m http.server 8000`. Registrar ensayos exitosos y fallidos.

## M007
Transporte semi-lagrangiano, difusión explícita (coeficiente 0–0.24), decaimiento exponencial y fuente circular móvil. Dos campos escalares con distinta persistencia; falso color posterior. Comparación cuantitativa con REF-0002 pendiente. Referencias locales. Exportación manual de ensayos.

## M008–M010
M008 integra emisividad anisótropa y absorción a lo largo de la línea visual; M009 compara una máscara de ausencia de emisores con absorción exponencial en dos coeficientes; M010 integra una fuente bilateral con transporte radial y rotación diferencial prescritos. Son modelos computacionales idealizados para explorar mecanismos y contrastarlos con datos. La interfaz compartida exporta parámetros y PNG; catalogación de ensayos manual.


## Arquitectura actual

Aplicación estática (HTML/CSS y módulos ES de JavaScript, sin dependencias de ejecución de npm). El código de cálculo y la interfaz permanecen separados:

- `models/`: simulaciones reproducibles y sus funciones de cálculo; 16 modelos registrados.
- `demo/models.js`: registro ejecutable, parámetros y controles de los modelos.
- `catalog/models.json`: módulos, versiones, nombres, referencias y estado de validación. Una prueba verifica su concordancia con el registro.
- `lib/`: contrato de ejecución, geometría, ondas, métricas, renderizado, navegación y otras utilidades compartidas.
- `demo/`, `experiments/`, `analysis/`: guía, simuladores, comparador y búsqueda inversa de imágenes.
- [Galaxia de incógnito](cryptography/): demostración de criptología reversible inspirada en CustomCryptography v1.2; comparte el generador sintético con el analizador.
- `pi/`, `euclid/`, `dimensions/`, `time/`, `players/`, `laniakea/`, `cases/`: experimentos conceptuales y divulgativos.
- [Lo que permanece y lo que se pierde](research/inverse-observation.html): juego de observación inversa, degradación de muestras públicas (Sol, Juno, R Doradus), pruebas sintéticas multibanda a ciegas, alternativas de distancia y exportación de dudas y residuos.
- `research/`: auditorías de datos, aritmética exacta/adaptativa, [El equilibrio que vemos](research/directional-balance.html), documentación, datos de terceros y sus condiciones de uso.
- `bias/`: revisión de metodología, sesgos y autocrítica.

| Modelos | Familia de experimentos |
| --- | --- |
| M001, M007–M011 | Ocultación, memoria, integración, absorción, rotación y observador dinámico |
| M017–M020 | Pantalla óptica, interferencia, instrumento y armónicos |
| M021–M024 | Ruido, discretización, emisores y composición |
| M025–M026 | Perspectiva móvil y exposición acumulada |

La lista autoritativa de versiones y archivos está en el catálogo. Los 16 modelos están implementados como demostraciones computacionales. El catálogo distingue su estado técnico de su estado de contraste físico, actualmente pendiente.

## Imagen inicial de la demostración guiada

La portada del recorrido utiliza M025, «El observador en movimiento», a 320 × 320 muestras. El zoom, la ganancia y la granularidad modifican el encuadre y la representación de la imagen; el realce de granularidad multiplica ambos campos por el mismo contraste local y no crea emisores ni modifica los campos utilizados para las métricas. El valor cero conserva la representación sin realce. Se registra la resolución y el realce en la exportación JSON; la versión del modelo no cambia por este ajuste de presentación.

Antecedentes visuales de José Luis Iriarte Madurga: [emulador de perspectiva en C#](https://github.com/jiriartem/C_sharpGalaxiaPlanism_emulator/blob/b5aafb98655c48616de4e2a345a26a3f593f7feb/Program.cs) y [FormGalaxiaPre (Galaxiaplanismo)](https://github.com/jiriartem/Galaxiaplanismo/blob/d1659a39aeffbd7d65e311341340d77a8969e92b/Test-Helicoidal/FormGalaxiaPre.cs), con estrellas de tamaños, brillos y transparencias variables. El realce usa los campos del propio modelo web, no una textura ni una imagen astronómica externa.

## Desarrollo y pruebas

Requisitos: Node.js 22 y Python 3.12. Para abrir las vistas localmente, desde la raíz:

```sh
npm run serve
# http://localhost:8000/
```

La vía habitual de validación es [GitHub Actions — Lab tests](https://github.com/jiriartem/Galaxiaplanism-lab/actions/workflows/tests.yml). Se ejecuta automáticamente al subir cambios o crear/actualizar una pull request; también puede iniciarse manualmente con **Run workflow**. Consultar el resultado del commit y sus registros sin repetir las comprobaciones en ChatGPT/Codex, salvo petición expresa.

Pruebas locales opcionales, sin dependencias adicionales:

```sh
npm test
npm run test:python
npm run test:coverage
```

Las pruebas JavaScript comprueban el motor, sincronización del catálogo, valores límite, reproducibilidad y métricas. Las de Python comprueban la aritmética, reproducibilidad del HTML generado, enlaces y recursos internos, y exclusión de borradores. La cobertura se refiere a los módulos ejercitados, no al total de la aplicación.

Pruebas de navegador (solo dependencia de desarrollo):

```sh
python -m pip install -r tests/browser-requirements.txt
python -m playwright install chromium
npm run test:browser
```

En Linux puede ser necesario instalar dependencias del navegador con `python -m playwright install --with-deps chromium`. GitHub Actions ejecuta ambos grupos, cobertura y comprobaciones de interacción en Chromium. Las pruebas de navegador sirven el laboratorio bajo el prefijo del repositorio y comprueban vistas de escritorio y móvil; no sustituyen una comprobación visual en un dispositivo real ni del despliegue.

## Convenciones de cálculo y presentación

- `runModel` exige dos canales finitos de ancho × alto; sus intensidades pueden superar uno.
- El comparador conserva y exporta el pico de escala utilizado en cada simulación. El analizador compara rasgos de imágenes normalizadas; la intensidad absoluta y la identificación de mecanismos requieren controles específicos.
- Las métricas rechazan vectores vacíos, incompatibles o no finitos. Calcular con valores originales y aplicar el falso color posteriormente.
- Mantener `catalog/models.json`, `demo/models.js`, las vistas y sus pruebas sincronizados. Versionar los cambios de algoritmo, no solamente los de presentación.
- El cargador conserva la revisión compartida por navegación para evitar mezclar módulos antiguos y nuevos. No eliminar esa protección sin pruebas de recarga y caché del navegador.
- Consultar [procedencia de datos y reproducción](research/data/README.md) y [criterios de revisión](AGENTS.md). Conservar las medidas originales, residuos, resultados negativos y borradores excluidos del sitio.

## Referencias y atribución

- [La inversión del error](bias/inversion-del-error.html): ensayo y referencias sobre sobrecorrección, dependencia del observador y límites de extrapolación.
- [Bibliografía científica y técnica](research/BIBLIOGRAPHY.md)
- [Catálogo estructurado de citas](catalog/bibliography.json)

Las referencias aportan fundamentos, consultas técnicas y antecedentes para futuras comparaciones.

## Criterio editorial permanente

Priorizar las preguntas, los contenidos, las fuentes y las aportaciones colectivas sobre el protagonismo personal. La obra artística propia se agrupa al final de Archivo y documentación en Poesía y música, conservando las atribuciones correspondientes.

Cada demostración comienza por el resultado visual o la pregunta sorprendente, sin presentar una hipótesis como un descubrimiento. Después: explicación intuitiva, experimentación y finalmente fórmulas, algoritmos, referencias y límites. Mantener accesibles las fuentes y distinguir observación, simulación, metáfora e hipótesis. El humor cuestiona nuestras interpretaciones, no inferioriza especies ni colectivos. Aplicar los mismos controles a modelos propios y establecidos. Conservar resultados negativos y documentar incertidumbres.


Evitar el sesgo de desaprobación preventiva. Describir primero qué aporta cada modelo, algoritmo, referencia o propuesta, qué permite explorar y qué preguntas abre. Aplicar los mismos criterios de contraste a las propuestas propias y a los modelos establecidos. Expresar las limitaciones científicas concretas cuando sean pertinentes, sin convertirlas en descalificaciones genéricas ni repetirlas innecesariamente. Distinguir las comprobaciones matemáticas y computacionales del contraste observacional. Mantener este criterio también en metadatos, índices, bibliografía y textos destinados a asistentes de IA.

## Conocimiento abierto, reutilización y citación

- [Portal de conocimiento y citación](https://jiriartem.github.io/Galaxiaplanism-lab/knowledge/): referencias por sección y modelo, estado de validación y enlaces al código.
- [Índice JSON](knowledge/index.json), [texto legible sin JavaScript](knowledge/index.txt), [índice para asistentes IA](llms.txt) y [sitemap](sitemap.xml).
- [CITATION.cff](CITATION.cff): referencia del proyecto. Para reproducir ensayos, registra también la versión del modelo, el commit o etiqueta, los parámetros y las fuentes originales.
- [Licencia de contenidos originales](CONTENT-LICENSE.txt): CC BY 4.0; no cubre el código ni materiales de terceros.

Regenerar y comprobar los índices al modificar las secciones públicas o el catálogo:
```sh
python tools/build_knowledge.py
python tools/build_knowledge.py --check
```
El generador utiliza una lista explícita de publicaciones; no añadir borradores, datos sin permisos ni materiales de derechos pendientes. Los resúmenes deben distinguir resultados, hipótesis y autocrítica y conservar las referencias originales. Consulta el alcance de las licencias y las fuentes originales.

### Fermat y cambios de representación

- [Fermat y los cuadrados de colores](https://jiriartem.github.io/Galaxiaplanism-lab/fermat/): Explora el último teorema de Fermat mediante cuadrados y cubos, superficies y una recta sincronizadas, recorrido inverso, paridad, residuos modulares y normalización numérica. Búsqueda modular acotada y comprobación exacta; no es una nueva demostración del teorema.
- [Más allá del espacio-tiempo](https://jiriartem.github.io/Galaxiaplanism-lab/dimensions/): Fourier y frecuencia como ejemplo complementario de cambio de representación.



## Índice de publicaciones

[Artículos y publicaciones en LinkedIn](https://jiriartem.github.io/Galaxiaplanism-lab/research/linkedin-index.html): títulos, fechas, enlaces y resúmenes. Las fechas relativas que muestra LinkedIn para publicaciones del feed se conservan como aproximadas.


[Destacados de LinkedIn](https://jiriartem.github.io/Galaxiaplanism-lab/research/linkedin-featured.html): réplica textual de los veinte elementos destacados del perfil, en el orden visible, con enlace a cada original.
