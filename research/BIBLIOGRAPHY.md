# Referencias científicas y técnicas

Registro retrospectivo y prospectivo. Una cita no implica que se haya copiado código ni que la fuente avale las hipótesis del laboratorio. No se han importado datos ni código externo en esta revisión. Las licencias de reutilización se verifican antes de incorporar material. Las referencias de imágenes se mantienen separadas.

## BIB-001 — Algorithm for Computer Control of a Digital Plotter
J. E. Bresenham (1965). [Fuente](https://doi.org/10.1147/SJ.41.0025). Consulta: 2026-12-15.

- Relación: fundamento
- Ámbito: lib/bresenham.js; players/
- Nota: Rasterización; no ley de propagación.

## BIB-002 — Equilibrium Points in N-Person Games
J. F. Nash (1950). [Fuente](https://doi.org/10.1073/pnas.36.1.48). Consulta: 2026-12-15.

- Relación: fundamento
- Ámbito: lib/nash.js; players/
- Nota: Equilibrio estratégico; no estabilidad orbital.

## BIB-003 — Bresenham's algorithm
NIST. [Fuente](https://xlinux.nist.gov/dads/HTML/bresenham.html). Consulta: 2026-12-15.

- Relación: consulta técnica
- Ámbito: lib/bresenham.js
- Nota: Comparar rasterización y supercover.

## BIB-004 — Morphological Properties
Photutils contributors. [Fuente](https://docs.astropy.org/projects/photutils/en/stable/user_guide/morphology.html). Consulta: 2026-12-15.

- Relación: contraste futuro
- Ámbito: lib/image-metrics.js
- Nota: Momentos, orientación, Gini y fondo.

## BIB-005 — Overview
Photutils contributors. [Fuente](https://docs.astropy.org/projects/photutils/en/latest/getting_started/overview.html). Consulta: 2026-12-15.

- Relación: desarrollo futuro
- Ámbito: M001; M011; M017
- Nota: PSF, fuentes sintéticas y fotometría.

## BIB-006 — Image metrics
scikit-image contributors. [Fuente](https://scikit-image.org/docs/stable/api/skimage.metrics.html). Consulta: 2026-12-15.

- Relación: contraste futuro
- Ámbito: analysis/
- Nota: SSIM, NRMSE y otras métricas; no implementadas por esta cita.

## BIB-007 — Data Archive
NASA HEASARC. [Fuente](https://heasarc.gsfc.nasa.gov/docs/archive.html). Consulta: 2026-12-15.

- Relación: datos futuros
- Ámbito: catalog/; analysis/
- Nota: Datos observacionales; verificar metadatos y condiciones por misión.

## BIB-008 — Fluid Simulation for Computer Graphics, 2nd ed.
Robert Bridson (2016). [Fuente](https://www.routledge.com/Fluid-Simulation-for-Computer-Graphics-Second-Edition-2nd-Edition/Bridson/p/book/9781315266008). Consulta: 2026-12-15.

- Relación: consulta técnica
- Ámbito: M007; lib/advection.js; lib/diffusion.js
- Nota: Referencia bibliográfica y temario consultados; no libro completo.

## BIB-009 — Image quality assessment: From error visibility to structural similarity
Z. Wang, A. C. Bovik, H. R. Sheikh, E. P. Simoncelli (2004). [Fuente](https://scikit-image.org/docs/stable/auto_examples/transform/plot_ssim.html). Consulta: 2026-12-15.

- Relación: contraste futuro
- Ámbito: analysis/
- Nota: Referencia secundaria consultada; artículo original pendiente.

## BIB-010 — Badly Behaved Curves
John D. Norton. [Fuente](https://sites.pitt.edu/~jdnorton/teaching/paradox/chapters/measure_curves/measure_curves.html). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: euclid/; lib/inverse-geometry.js
- Nota: Paradoja de π = 2 y no continuidad de la longitud bajo límites de curvas.

## BIB-011 — Pointwise Convergence and Length
Purple Bear Consulting (2009). [Fuente](https://www.ms.uky.edu/~droyster/apcalculus/Pointwise_Convergence_Length.pdf). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: euclid/; lib/inverse-geometry.js
- Nota: Documento alojado en University of Kentucky: subdivisión de semicircunferencias.

## BIB-012 — What Is Backward Error?
Nicholas J. Higham (2020). [Fuente](https://nhigham.com/2020/03/25/what-is-backward-error/). Consulta: 2026-12-21.

- Relación: consulta metodológica
- Ámbito: euclid/; lib/inverse-geometry.js
- Nota: Análisis del error hacia atrás; la demo no implementa un análisis general.

## BIB-013 — Geometry of geodesics, §5.4 Spaces of constant curvature
Notas docentes alojadas en University of Jyväskylä. [Fuente](https://users.jyu.fi/~jojapeil/opetus/mats4120k20/MATS4120-v5.pdf). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: euclid/; lib/inverse-geometry.js
- Nota: ecuación de Jacobi para campos normales y curvatura constante; las miniaturas son esquemas de separación, no superficies completas.

## Trazabilidad vectorial del error en X, Y, Z y t

La aplicación astronómica es propia del laboratorio, una demostración sintética inspirada en análisis de errores numéricos. Las referencias no prueban la interpretación alternativa. No se afirma haber utilizado los analizadores citados ni leído todos los artículos completos.

### BIB-014 — Semantics of Roundoff Error Propagation in Finite Precision Calculations
Matthieu Martel. [Fuente](https://perso.univ-perp.fr/mmartel/hosc06.pdf). Consulta: 2026-12-21.

- Relación: consulta metodológica
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Seguimiento del origen y propagación de errores elementales.

### BIB-015 — A dynamic program analysis to find floating-point accuracy problems (FpDebug)
Florian Benz, Andreas Hildebrandt y Sebastian Hack (2012). [Fuente](https://doi.org/10.1145/2345156.2254118). Consulta: 2026-12-21.

- Relación: consulta metodológica
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Localización de problemas de precisión mediante comparación con mayor precisión.

### BIB-016 — Finding Root Causes of Floating Point Error (Herbgrind)
Alex Sanchez-Stern, Pavel Panchekha, Sorin Lerner y Zachary Tatlock (2018). [Fuente](https://herbgrind.ucsd.edu/). Consulta: 2026-12-21.

- Relación: consulta metodológica
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Trazabilidad y dependencias de errores de punto flotante.

### BIB-017 — Fast And Automatic Floating Point Error Analysis With CHEF-FP
Garima Singh, Baidyanath Kundu, Harshitha Menon, Alexander Penev, David J. Lange y Vassil Vassilev (2023). [Fuente](https://arxiv.org/abs/2304.06441). Consulta: 2026-12-21.

- Relación: consulta metodológica
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Análisis de aproximaciones mediante diferenciación automática.

### BIB-018 — Distance Measures in Cosmology
David W. Hogg (1999). [Fuente](https://arxiv.org/abs/astro-ph/9905116). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Distancia comóvil y tiempo de mirada retrospectiva en modelos cosmológicos.

### BIB-019 — Deriving accurate peculiar velocities (even at high redshift)
Tamara M. Davis y Morag I. Scrimgeour (2014). [Fuente](https://doi.org/10.1093/mnras/stu920). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Ejemplo astronómico real de sesgo por aproximación de los cálculos de velocidad peculiar; no implica una refutación cosmológica.

### BIB-020 — The Dark Energy Survey Supernova Program: Slow supernovae show cosmological time dilation out to z ≈ 1
Dark Energy Survey (2024). [Fuente](https://arxiv.org/abs/2406.05050). Consulta: 2026-12-21.

- Relación: contraste observacional
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Contraste de hipótesis sin dilatación temporal usando curvas de luz de supernovas.

### BIB-021 — Big Bang and the Evolution of the Universe
NASA Science. [Fuente](https://science.nasa.gov/astrophysics/programs/physics-of-the-cosmos/big-bang-and-the-evolution-of-the-universe/). Consulta: 2026-12-21.

- Relación: contraste observacional
- Ámbito: pi/vector-trace.html; lib/vector-error.js
- Nota: Contexto de las observaciones de radiación cósmica de fondo y evolución cosmológica.

## Propagación y representación

- [Newton (1704) · Opticks](https://www.gutenberg.org/ebooks/33504). Fuente histórica sobre prismas y colores. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
- [OpenStax · Dispersion](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion). Explicación física de la dispersión. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
- [OpenStax · Wave optics](https://openstax.org/books/college-physics-2e/pages/27-introduction-to-wave-optics). Interferencia y difracción; no valida la hipótesis orbital. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
- [NIST DLMF §4.24](https://dlmf.nist.gov/4.24). Series de funciones trigonométricas inversas. Ámbito: pi/.

## Espacio-tiempo y espacios de estados

- [Einstein Online](https://www.einstein-online.info/en/), Instituto Max Planck: divulgación de relatividad. Ámbito: dimensions/.
- [BIPM, SI Brochure](https://www.bipm.org/en/publications/si-brochure): constantes definitorias y unidades. Ámbito: dimensions/.

- [NIST DLMF §1.8: Fourier Series](https://dlmf.nist.gov/1.8). Descomposición y convergencia de series de Fourier. Ámbito: dimensions/.

## Geometría y medición del tiempo
- [MacTutor: Euclid](https://mathshistory.st-andrews.ac.uk/Biographies/Euclid/).
- [MathWorld: Euclidean Space](https://mathworld.wolfram.com/EuclideanSpace.html).
- [NIST Time and Frequency Division](https://www.nist.gov/pml/time-and-frequency-division).
- [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure).

## Sesgos, procedencia y naturaleza
- [Margaret W. Rossiter (1993), The Matthew Matilda Effect in Science](https://doi.org/10.1177/030631293023002004).
- [MacTutor: Hipatia de Alejandría](https://mathshistory.st-andrews.ac.uk/Biographies/Hypatia/).
- [MacTutor: Madhava y la escuela de Kerala](https://mathshistory.st-andrews.ac.uk/Projects/Pearce/chapter-18/).
- [Harvard–Smithsonian: cuadernos de Henrietta Swan Leavitt](https://transcription.si.edu/projects/cfa/9691).
- [Marie Dacke, Emily Baird et al. (2013), Dung beetles use the Milky Way for orientation](https://pubmed.ncbi.nlm.nih.gov/23352694/).
- [The Role of Astronomy in Australian Indigenous Knowledge (2025)](https://doi.org/10.1093/oxfordhb/9780197607695.013.17).
- [APS: Chien-Shiung Wu y la violación de paridad](https://www.aps.org/apsnews/2022/09/lee-yang-parity).

Consulta de resúmenes y páginas de referencia: 2026-12-16. No se afirma haber leído todos los textos completos. Revisión inicial, no exhaustiva.
