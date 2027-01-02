# Referencias científicas y técnicas

Registro retrospectivo y prospectivo. Las citas permiten reconocer las aportaciones originales, documentar los antecedentes y facilitar la ampliación de conocimientos. No se han importado datos ni código externo en esta revisión. Las licencias de reutilización se verifican antes de incorporar material. Las referencias de imágenes se mantienen separadas.

## BIB-001 — Algorithm for Computer Control of a Digital Plotter
J. E. Bresenham (1965). [Fuente](https://doi.org/10.1147/SJ.41.0025). Consulta: 2026-12-15.

- Relación: fundamento
- Ámbito: lib/bresenham.js; players/
- Nota: Fundamentos de la rasterización y la representación discreta de trayectorias.

## BIB-002 — Equilibrium Points in N-Person Games
J. F. Nash (1950). [Fuente](https://doi.org/10.1073/pnas.36.1.48). Consulta: 2026-12-15.

- Relación: fundamento
- Ámbito: lib/nash.js; players/
- Nota: Fundamentos del equilibrio estratégico entre múltiples actores.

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
- Nota: Fundamentos del análisis del error hacia atrás, como herramienta para estudiar la precisión numérica.

## BIB-013 — Geometry of geodesics, §5.4 Spaces of constant curvature
Notas docentes alojadas en University of Jyväskylä. [Fuente](https://users.jyu.fi/~jojapeil/opetus/mats4120k20/MATS4120-v5.pdf). Consulta: 2026-12-21.

- Relación: fundamento
- Ámbito: euclid/; lib/inverse-geometry.js
- Nota: ecuación de Jacobi para campos normales y curvatura constante; las miniaturas son esquemas de separación, no superficies completas.

## Trazabilidad vectorial del error en X, Y, Z y t

La aplicación astronómica es propia del laboratorio, una demostración sintética inspirada en análisis de errores numéricos. Las referencias proporcionan antecedentes metodológicos. La revisión bibliográfica y el estudio de los analizadores citados pueden ampliarse en futuras investigaciones.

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
- Nota: Estudio astronómico del sesgo introducido por las aproximaciones en los cálculos de velocidades peculiares.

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

## Del sistema solar hacia fuera: calibrar antes de extrapolar

Fuentes para una agenda de investigación, no un análisis observacional ya realizado. Consultamos publicaciones, resúmenes y documentación técnica; la sección usa valores publicados y calculadoras de sensibilidad propias. Las fuentes que sostienen y las que contradicen las hipótesis se mantienen juntas.

### BIB-022 — The solar gravitational redshift from HARPS-LFC Moon spectra
Jonay I. González Hernández y colaboradores (2020). [Fuente](https://doi.org/10.1051/0004-6361/202038937). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Redshift solar: 639 ± 14 m/s en el subconjunto indicado frente a 633,1 m/s esperado. Velocidad equivalente, no recesión cosmológica.

### BIB-023 — Horizons System
JPL Solar System Dynamics / NASA. [Fuente](https://ssd.jpl.nasa.gov/horizons/). Consulta: 2026-12-22.

- Relación: fuente de datos
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Efemérides ajustadas, no datos de observación directos.

### BIB-024 — Cassini RSS Raw Data Set – Solar Conjunction Experiment 1
NASA Planetary Data System. [Fuente](https://pds.nasa.gov/ds-view/pds/viewProfile.jsp?dsid=CO-SS-RSS-1-SCE1-V1.0). Consulta: 2026-12-22.

- Relación: fuente de datos
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Archivo bruto de radio ciencia; reanálisis pendiente.

### BIB-025 — A test of general relativity using radio links with the Cassini spacecraft
Bruno Bertotti, Luciano Iess y Paolo Tortora (2003). [Fuente](https://doi.org/10.1038/nature01997). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Retardo gravitatorio y propagación en la conjunción solar.

### BIB-026 — Planck Legacy Archive
ESA. [Fuente](https://pla.esac.esa.int/pla/). Consulta: 2026-12-22.

- Relación: fuente de datos
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Productos oficiales, mapas multifrecuencia; comparación de campañas pendiente.

### BIB-027 — Planck 2013 results. XIV. Zodiacal emission
Planck Collaboration (2013). [Fuente](https://arxiv.org/abs/1303.5074). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Estudio de la dependencia de la emisión de polvo interplanetario con la posición de observación y su tratamiento en los datos del CMB.

### BIB-028 — Planck 2018 results. I. Overview and the cosmological legacy of Planck
Planck Collaboration (resultados de 2018). [Fuente](https://doi.org/10.1051/0004-6361/201833880). Consulta: 2026-12-22.

- Relación: fundamento
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Dipolo orbital utilizado para calibración; separar pruebas de calibración y validación.

### BIB-029 — Can Solar System observations tell us something about the cosmological constant?
Lorenzo Iorio (2005, revisión posterior). [Fuente](https://arxiv.org/abs/gr-qc/0511137). Consulta: 2026-12-22.

- Relación: contraste metodológico
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Estimación de los límites observacionales locales de la constante cosmológica Λ.

### BIB-030 — Support for the thermal origin of the Pioneer anomaly
Slava G. Turyshev, Viktor T. Toth y colaboradores (2012). [Fuente](https://doi.org/10.1103/PhysRevLett.108.241101). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Retroceso térmico anisótropo como explicación de la anomalía de navegación.

### BIB-031 — Strong constraints on the gravitational law from Gaia DR3 wide binaries
Indranil Banik, Charalambos Pittordis y colaboradores (2024). [Fuente](https://doi.org/10.1093/mnras/stad3393). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Comparación de predicciones Newton/MOND en binarias anchas; consultar fe de erratas de 2026.

### BIB-032 — Correction to: Strong constraints on the gravitational law from Gaia DR3 wide binaries
Indranil Banik y colaboradores (2026). [Fuente](https://doi.org/10.1093/mnras/stag1883). Consulta: 2026-12-22.

- Relación: contraste metodológico
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Fe de erratas del trabajo de binarias, incorporada para conservar la versión corregida.

### BIB-033 — Breakdown of the Newton–Einstein Standard Gravity at Low Acceleration in Internal Dynamics of Wide Binary Stars
Kyu-Hyun Chae (2023). [Fuente](https://doi.org/10.3847/1538-4357/ace101). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Otro análisis de Gaia DR3 con conclusiones diferentes; cotejar selección, contaminación y tratamiento de errores.

### BIB-034 — Gaia Archive
ESA / Gaia Collaboration. [Fuente](https://gea.esac.esa.int/archive/). Consulta: 2026-12-22.

- Relación: fuente de datos
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Astrometría y fuentes DR3; reanálisis pendiente.

### BIB-035 — The KBC void and Hubble tension contradict ΛCDM on a Gpc scale – Milgromian dynamics as a possible solution
Moritz Haslbauer, Indranil Banik y Pavel Kroupa (2020). [Fuente](https://arxiv.org/abs/2009.11292). Consulta: 2026-12-22.

- Relación: hipótesis a contrastar
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Investigación sobre la posible influencia de la subdensidad local y los flujos peculiares en la tensión de Hubble.

### BIB-036 — The Local Perspective on the Hubble Tension: Local Structure Does Not Impact Measurement of the Hubble Constant
D’Arcy Kenworthy, Dan Scolnic y Adam Riess (2019). [Fuente](https://doi.org/10.3847/1538-4357/ab0ebf). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Restricciones de supernovas a los perfiles de subdensidad estudiados, evidencia contraria relevante.

### BIB-037 — Testing the local void solution to the Hubble tension using baryon acoustic oscillation measurements over the last twenty years
Indranil Banik y Vasileios Kalaitzidis (2025). [Fuente](https://arxiv.org/abs/2501.17934). Consulta: 2026-12-22.

- Relación: hipótesis a contrastar
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Contraste BAO de la hipótesis del entorno local.

### BIB-038 — Constraints on the Gravitational Potential from DESI DR2 BAO and Its Implications for the Local Void Scenario
Indranil Banik (2026). [Fuente](https://doi.org/10.3390/universe12080235). Consulta: 2026-12-22.

- Relación: hipótesis a contrastar
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Restricciones de BAO sobre el escenario del vacío local.

### BIB-039 — Status Report on the Chicago-Carnegie Hubble Program: Three Independent Astrophysical Determinations of the Hubble Constant Using JWST
Wendy L. Freedman y colaboradores (2024). [Fuente](https://arxiv.org/abs/2408.06153). Consulta: 2026-12-22.

- Relación: contraste observacional
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Comparación entre indicadores de distancias TRGB, JAGB y cefeidas; no todos coinciden exactamente.

### BIB-040 — Experimental estimation of Asymmetry of Radiation for Wheeler-Feynman theory for gravitational waves
Jarek Duda (2025). [Fuente](https://arxiv.org/abs/2512.20692). Consulta: 2026-12-22.

- Relación: hipótesis a contrastar
- Ámbito: research/solar-outward.html; lib/solar-audit.js
- Nota: Preprint exploratorio sobre la estimación de asimetrías entre emisión y recepción de ondas gravitacionales.


## Fermat y transformaciones aritméticas

Consulta: 2026-12-24. Ámbito: [Fermat](../fermat/). Referencias originales verificadas mediante el índice editorial; no se ha importado su código ni se pretende reproducir la demostración.

- Andrew Wiles (1995). [Modular elliptic curves and Fermat’s Last Theorem](https://doi.org/10.2307/2118559). Annals of Mathematics 141(3), 443–551.
- Richard Taylor y Andrew Wiles (1995). [Ring-theoretic properties of certain Hecke algebras](https://doi.org/10.2307/2118560). Annals of Mathematics 141(3), 553–572.

## BIB-047 — Large Number Coincidences and the Anthropic Principle in Cosmology
Brandon Carter (1974). [Fuente](https://doi.org/10.1017/S0074180900235638). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Advierte de extender el principio copernicano más allá de la negación de una centralidad física privilegiada. Su principio antrópico se refiere a condiciones de existencia de observadores; defendía la cosmología relativista del Big Bang.

## BIB-048 — Flexible Correction Processes in Social Judgment: The Role of Naive Theories in Corrections for Perceived Bias
Duane T. Wegener y Richard E. Petty (1995). [Fuente](https://doi.org/10.1037/0022-3514.68.1.36). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Modelo experimental: la dirección y magnitud de una corrección dependen de la teoría que se tiene del sesgo.

## BIB-049 — Flexible Correction Processes in Social Judgment: Implications for Persuasion
Richard E. Petty, Duane T. Wegener y Paul H. White (1998). [Fuente](https://doi.org/10.1521/soco.1998.16.1.93). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. En ciertas condiciones, corregir un efecto percibido que no existía produjo un sesgo inverso.

## BIB-050 — The Bias Blind Spot: Perceptions of Bias in Self Versus Others
Emily Pronin, Daniel Y. Lin y Lee Ross (2002). [Fuente](https://doi.org/10.1177/0146167202286008). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Estudios sobre la asimetría al reconocer sesgos propios y ajenos.

## BIB-051 — A General Test of the Copernican Principle
Chris Clarkson, Bruce Bassett y Teresa Hui-Ching Lu (2008). [Fuente](https://doi.org/10.1103/PhysRevLett.101.011301). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Prueba observacional propuesta para contrastar la homogeneidad cosmológica, independiente de un modelo específico de energía oscura o teoría gravitatoria.

## BIB-052 — Overadjustment Bias and Unnecessary Adjustment in Epidemiologic Studies
Enrique F. Schisterman, Stephen R. Cole y Robert W. Platt (2009). [Fuente](https://doi.org/10.1097/EDE.0b013e3181a819a1). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Distingue ajustes estadísticos que pueden introducir sesgo de ajustes innecesarios que reducen precisión.

## BIB-053 — Issues in the Philosophy of Cosmology
George F. R. Ellis (2006). [Fuente](https://arxiv.org/abs/astro-ph/0602280). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Singularidad de la cosmología, horizontes observacionales, supuestos y pruebas.

## BIB-054 — Causal Structures in Cosmology
George F. R. Ellis y Jean-Philippe Uzan (2016). [Fuente](https://arxiv.org/abs/1612.01084). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Distingue horizontes visuales, de partículas, de sucesos y de Hubble; examina límites de contraste observacional.

## BIB-055 — Uniformitarianism and the response of earth scientists to the theory of impact crises
W. Alvarez, T. Hansen, P. Hut, E. G. Kauffman y E. M. Shoemaker (1989). [Fuente](https://www.ias.edu/sites/default/files/ids/imported/publ/publ_68.pdf). Consulta: 2027-01-02.
- Alcance: `bias/inversion-del-error.html`. Estudio del papel de la tradición uniformitarista en la recepción de hipótesis de impactos y extinciones; las leyes constantes no exigen tasas de cambio constantes.

## Propagación y representación

- [Newton (1704) · Opticks](https://www.gutenberg.org/ebooks/33504). Fuente histórica sobre prismas y colores. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
- [OpenStax · Dispersion](https://openstax.org/books/university-physics-volume-3/pages/1-5-dispersion). Explicación física de la dispersión. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
- [OpenStax · Wave optics](https://openstax.org/books/college-physics-2e/pages/27-introduction-to-wave-optics). Fundamentos de la interferencia y la difracción de ondas. Ámbito: experiments/shadow.html. Consulta: 2026-12-16.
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
- [Henriette Harich-Schwarzbauer, Hypatia (Oxford Classical Dictionary, actualizado 2022)](https://doi.org/10.1093/acrefore/9780199381135.013.3196). Síntesis historiográfica de su actividad matemática, astronómica y filosófica y de los testimonios conservados.
- [Sócrates Escolástico, Historia eclesiástica, libro VII, capítulo 15](https://www.newadvent.org/fathers/26017.htm). Testimonio de la Antigüedad tardía sobre su magisterio y reconocimiento intelectual.
- [MacTutor: Madhava y la escuela de Kerala](https://mathshistory.st-andrews.ac.uk/Projects/Pearce/chapter-18/).
- [Harvard–Smithsonian: cuadernos de Henrietta Swan Leavitt](https://transcription.si.edu/projects/cfa/9691).
- [Marie Dacke, Emily Baird et al. (2013), Dung beetles use the Milky Way for orientation](https://pubmed.ncbi.nlm.nih.gov/23352694/).
- [The Role of Astronomy in Australian Indigenous Knowledge (2025)](https://doi.org/10.1093/oxfordhb/9780197607695.013.17).
- [APS: Chien-Shiung Wu y la violación de paridad](https://www.aps.org/apsnews/2022/09/lee-yang-parity).

Consulta de resúmenes y páginas de referencia: 2026-12-16. No se afirma haber leído todos los textos completos. Revisión inicial, no exhaustiva.

## Datos observacionales importados (22-12-2026)

- [CDS/VizieR, González Hernández et al. (2020), J/A+A/643/A146](https://doi.org/10.26093/cds/vizier.36430146): tablas A.1 (188 filas) y A.2 (97 filas seleccionadas).
- [NASA LAMBDA, FIRAS CMB Monopole Spectrum](https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_spect.html): 43 canales reducidos.
- [NASA PDS, Cassini SCE1](https://doi.org/10.17189/ske1-av41): datos brutos localizados, importación pendiente.
- [Procedencia, unidades, huellas y reproducción](data/README.md).


## Eclipses, cartografía direccional y materia (22-12-2026)

- [Takahashi, Morisaki y Suyama (2023), Probing the Solar Interior with Lensed Gravitational Waves from Known Pulsars](https://arxiv.org/abs/2304.08220): propuesta teórica; no detección.
- [LVK, Directional Search for Persistent Gravitational Waves](https://dcc.ligo.org/LIGO-P2500380/public): búsquedas y límites direccionales.
- [Cutler y Lindblom (1996), Gravitational Helioseismology?](https://doi.org/10.1103/PhysRevD.54.1287): perturbaciones de modos solares y detectabilidad teórica.
- [Coughlin y Harms (2014), Apollo Seismic Array](https://doi.org/10.1103/PhysRevD.90.102001): límites observacionales, no apantallamiento.
- [Han Yan y Jan Harms (2026), Gravitational-Wave Tomography of the Moon](https://doi.org/10.1103/3tcp-hqf9): propuesta de tomografía mediante respuesta elástica.
- [Abbas et al. (2022), Differential Astrometry with Gaia](https://arxiv.org/abs/2206.09886): deflexión de luz, no de ondas gravitacionales.
- [NASA PDS: Cassini RSS ocultaciones de anillos](https://pds-rings.seti.org/cassini/rss/) y [código abierto de reconstrucción](https://github.com/NASA-Planetary-Science/rss_ringoccs): protocolos de radio, datos aún no reanalizados.
- [JPL, parámetros físicos planetarios](https://ssd.jpl.nasa.gov/planets/phys_par.html): distinguir GM de M inferida.
- [GRAIL, modelo lunar GRGM1200A](https://pgda.gsfc.nasa.gov/products/50), [MICROSCOPE](https://doi.org/10.1103/PhysRevLett.129.121102) y [Westphal et al. (2021)](https://doi.org/10.1038/s41586-021-03250-7): controles y evidencia independiente que cualquier hipótesis alternativa debe respetar.

## Auditoría permanente de procedencia (22-12-2026)

- [UNESCO: Chankillo](https://whc.unesco.org/es/list/1624/): observación solar, calendario y contexto ceremonial.
- [Barbara J. Williams y María del Carmen Jorge y Jorge (2008), Aztec arithmetic revisited](https://doi.org/10.1126/science.1153976) · [UNAM](https://www.dgcs.unam.mx/boletin/bdboletin/2008_222.html) · [Códice Vergara, Library of Congress](https://www.loc.gov/resource/gdcwdl.wdl_15278/): medidas indígenas y contexto colonial; fuentes para estudiar y comparar los registros de medición.
- [Ancient Egyptian Astronomy Database](https://aea.mcmaster.ca/index.php/en/): relojes y tablas astronómicas.
- [Kathryn Stevens (2024), Astronomical Diaries](https://doi.org/10.1093/acrefore/9780199381135.013.8852) · [Francesca Rochberg, The Scribes and Scholars of Mesopotamian Celestial Science](https://doi.org/10.1017/CBO9780511617409.010): fuentes babilónicas y contexto de instituciones que conservaron registros.
- [Al-Sufi, Libro de las estrellas fijas (964), manuscrito](https://www.loc.gov/item/2021667391/): tradición astronómica en lengua árabe.
- [Breen y McCarthy (1995), relectura de registros de la supernova de 1054](https://doi.org/10.1016/0083-6656(95)96619-S): fuentes chinas y japonesas, comparación y límites.
- [Harvard College Observatory, archivo de calculistas astronómicas](https://hollisarchives.lib.harvard.edu/catalog/wol00001_wol00001c12875): aportaciones y autorías. [Smithsonian: Pickering’s Women?](https://siarchives.si.edu/blog/pickering-women): condiciones laborales y desigualdad de acceso.
- [Max Planck Institute, comunicado eROSITA/Spektr-RG, marzo de 2022](https://www.mpe.mpg.de/7856215/news20220303): efecto documentado de la política internacional sobre operaciones científicas, no inferir censura de resultados.

Ámbito: AGENTS.md, bias/index.html, research/solar-outward.html. Consulta de fuentes y resúmenes; no reanálisis de archivos históricos ni de ondas gravitacionales.


## Representaciones numéricas: fracciones y decimales (22-12-2026)

- [MacTutor: Al-Uqlidisi](https://mathshistory.st-andrews.ac.uk/Biographies/Al-Uqlidisi/): tratamiento temprano de las fracciones decimales y aportaciones a la historia de su desarrollo.
- [Rhind Papyrus](https://mathworld.wolfram.com/RhindPapyrus.html): fracciones unitarias egipcias y problemas aritméticos.
- [Williams y Jorge y Jorge (2008)](https://doi.org/10.1126/science.1153976): reconstrucción de aritmética acolhua de superficies agrícolas, sin identificar su notación con un algoritmo moderno.
- [Python: fractions](https://docs.python.org/3/library/fractions.html) y [decimal](https://docs.python.org/3/library/decimal.html): aritméticas racional y decimal.
- [MDN: Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number): representación binaria de precisión doble, distinta de decimal exacto.
- [Experimento reproducible](number-representations.py) · [Mediciones](data/number-representations.json) · [Vista](number-representations.html). Medición local CPython, resultados dependientes de implementación y operaciones; no inferir coste universal ni equivalencias físicas.


### Selección de representación y revisión adaptativa

- Shewchuk, J. R. (1997). [Adaptive Precision Floating-Point Arithmetic and Fast Robust Geometric Predicates](https://doi.org/10.1007/PL00009321). *Discrete & Computational Geometry*, 18(3), 305–363. DOI: 10.1007/PL00009321. [Página del autor y código](https://www.cs.cmu.edu/~quake/robust.html). Antecedente metodológico sobre precisión adaptativa y decisiones geométricas robustas, complementario al algoritmo de selección de representación racional/decimal del laboratorio.
- [CGAL, Filtered_predicate](https://doc.cgal.org/4.12.2/Kernel_23/classCGAL_1_1Filtered__predicate.html): filtro aproximado y cálculo exacto de respaldo.
- [Programa y ensayos mixtos](number-representations.py) · [Datos completos](data/number-representations.json). Los 80.000 sumandos se ensayan alternados y por bloques; la rama decimal utiliza punto fijo entero y la racional agrupa por denominador. Control adicional: agrupar todas las fracciones. Revisión por intervalos demostrada en un umbral, sin medir su velocidad.


## Contraste metodológico: Sabine Hossenfelder

Referencias para el [Sabine Hossenfelderómetro](../bias/hossenfelderometro.html), una autoevaluación editorial del laboratorio, no una calificación de la autora. Consulta: 2026-12-22.

- Hossenfelder, S. (2018). [*Lost in Math: How Beauty Leads Physics Astray*](https://sabinehossenfelder.com/books/). Basic Books. Crítica a la preferencia por la elegancia matemática sobre la contrastación.
- Hossenfelder, S. (2020). [Why the foundations of physics have not progressed for 40 years](https://iai.tv/articles/why-physics-has-made-no-progress-in-50-years-auid-1292). Institute of Art and Ideas. Revisión metodológica.
- Hossenfelder, S. (2017). [Covariant version of Verlinde’s emergent gravity](https://doi.org/10.1103/PhysRevD.95.124018). *Phys. Rev. D*, 95, 124018. Formulación de un modelo de gravedad emergente, como referencia para estudiar diferentes explicaciones gravitatorias.
- Hossenfelder, S. y Mistele, T. (2018). [The Redshift-Dependence of Radial Acceleration: Modified Gravity versus Particle Dark Matter](https://arxiv.org/abs/1803.08683). Contraste por predicciones diferenciables; no reinterpretación del redshift como error numérico.
- Hossenfelder, S. y Mistele, T. (2019). [Strong lensing with superfluid dark matter](https://doi.org/10.1088/1475-7516/2019/02/001). *JCAP*, 02, 001.
- Mistele, T., McGaugh, S. y Hossenfelder, S. (2023). [Superfluid dark matter in tension with weak gravitational lensing data](https://doi.org/10.1088/1475-7516/2023/09/004). *JCAP*, 09, 004. Contraste desfavorable con datos de lente débil; ejemplo de revisar una propuesta propia.


## Luz ↔ materia: fotoemisión, captura y retroceso

Consulta: 2026-12-22. Ámbito: [Del sistema solar hacia fuera](solar-outward.html#luz-materia) y [autocrítica](../bias/hossenfelderometro.html#luz-materia). Antecedentes experimentales y modelos para estudiar los intercambios de energía e impulso entre radiación y materia.

- Bartynski Group, Rutgers University. [Direct and Inverse Photoemission](https://www.physics.rutgers.edu/Bartgroup/UPS_IPE.htm). Descripción de técnicas complementarias: electrones emitidos por iluminación y fotones emitidos al incidir electrones.
- UC Berkeley, [Milne Relation](https://casper.astro.berkeley.edu/astrobaki/index.php/Milne_Relation). Relación entre secciones eficaces de fotoionización y recombinación radiativa; explicación didáctica de las condiciones de balance detallado.
- Weingartner, J. C. y Draine, B. T. (2001). [Forces on Dust Grains Exposed to Anisotropic Interstellar Radiation Fields](https://doi.org/10.1086/320963). *The Astrophysical Journal*, 553, 581–594. Modela fuerzas de retroceso fotoeléctrico y desorción además de presión de radiación; no medición orbital planetaria.
- Weingartner, J. C. y Draine, B. T. (2001). [Photoelectric Emission from Interstellar Dust: Grain Charging and Gas Heating](https://doi.org/10.1086/320852). *The Astrophysical Journal Supplement Series*, 134, 263–281. Modelos de emisión, captura y calentamiento.
- Halekas, J. S., et al. (2011). [First remote measurements of lunar surface charging from ARTEMIS: Evidence for nonmonotonic sheath potentials above the dayside surface](https://doi.org/10.1029/2011JA016542). *Journal of Geophysical Research: Space Physics*. Medidas remotas de carga lunar y plasma incidente; oportunidad de contraste próximo.
- Farrell, W. M., et al. (2013). [The lunar photoelectron sheath: A change in trapping efficiency during a solar storm](https://doi.org/10.1002/jgre.20086). *Journal of Geophysical Research: Planets*, 118. Balance de electrones emitidos, recogidos y atrapados en el entorno lunar.
- Ahrens, C. (2022). [Ultraviolet Radiation](https://ntrs.nasa.gov/citations/20220005646). *Encyclopedia of Lunar Science*. Revisión de radiación UV, fotoemisión y observaciones de la superficie y exosfera lunares; reconocer autoría y procedencia de datos.
- NASA, [Earth Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html) y [In-Space Propulsion, solar sails](https://www.nasa.gov/smallsat-institute/sst-soa/in-space_propulsion/). Control cuantitativo de presión directa de radiación, con parámetros convencionales de masa y radio.

### Equilibrio presente, franjas e intercambio de momento angular

- Margot, J.-L., Campbell, D. B., Giorgini, J. D., Jao, J. S., Snedeker, L. G., Ghigo, F. D. y Bonsall, A. (2021). *Spin state and moment of inertia of Venus*. Nature Astronomy 5, 676–683. https://doi.org/10.1038/s41550-021-01339-7 — radar terrestre (2006–2020); día sideral medio 243,0226 ± 0,0013 días, variación ~20 min, factor de inercia 0,337 ± 0,024. El intercambio atmósfera–superficie no es una medida de par externo. Reconocer a Amber Bonsall y a todo el equipo.
- Horinouchi, T. et al. (2020). *How waves and turbulence maintain the super-rotation of Venus' atmosphere*. Science 368, 405–409. https://doi.org/10.1126/science.aaz4439 — observaciones Akatsuki, mareas térmicas y redistribución atmosférica del momento angular; no confundir superrotación atmosférica con rotación del sólido.
- *Global Characterization of the Compressional Components of Magnetic Wave Activity in Mercury's Foreshock Region* (2026). https://doi.org/10.1029/2026JA035644 — mediciones de campo MESSENGER, partículas reflejadas y geometría del choque. El artículo no establece torque planetario ni una cavidad reflectante entre el Sol y Mercurio.
- NASA IBEX (2016). https://www.nasa.gov/missions/ibex/nasas-ibex-observations-pin-down-interstellar-magnetic-field/ — átomos neutros energéticos retornantes mediante intercambios de carga; dirección y mecanismo inferidos mediante datos y simulaciones, no medida de flujo de fotones.
- NASA Parker Solar Probe (2021). https://svs.gsfc.nasa.gov/4958/ — superficie crítica de Alfvén y límites de retorno de perturbaciones en el plasma; no todos los tipos de señales se propagan igual.
- NASA NSSDC: https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html y https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html — parámetros físicos convencionales (radio, masa, período, irradiancia). Para órbita se usa escala circular con semieje mayor y período; no se deriva de datos brutos ni constituye ajuste de efemérides.
- NASA Cassini: https://science.nasa.gov/saturn/moons/epimetheus/ — intercambio de órbitas de Jano y Epimeteo, resonancia 1:1, mecanismo gravitatorio de referencia. No hay evidencia aquí de un rebote de ondas.

- Navarro, T., Schubert, G. y Lebonnois, S. (2018). *Atmospheric mountain wave generation on Venus and its influence on the solid planet’s rotation rate*. Nature Geoscience 11, 487–491. https://doi.org/10.1038/s41561-018-0157-x — ondas observadas por Akatsuki, simulaciones de circulación e intercambio con el sólido; estimación de variación del período de ~2 min por día solar de Venus. No confundir ondas de gravedad atmosféricas con ondas gravitacionales del espacio-tiempo.

## Lentes gravitacionales: del objeto a la apariencia

Referencias observacionales de la [introducción del analizador](../analysis/). Las imágenes compuestas de telescopios no son reproducciones del color visible a simple vista. Las reconstrucciones de la fuente dependen del modelo de lente utilizado.

- ESA/Webb (2025). [Einstein ring in SMACSJ0028.2-7537](https://esawebb.org/images/potm2503a/). Imagen y filtros de la observación: una galaxia espiral de fondo aparece como un anillo alrededor de una galaxia elíptica delantera.
- ESA/Hubble (2022). [A mirrored galaxy](https://esahubble.org/images/potw2229a/). SGAS J143845+145407: imágenes múltiples por lente gravitacional. Crédito: ESA/Hubble & NASA, J. Rigby.
- ESA/Hubble (2019). [Sunburst Arc](https://esahubble.org/images/heic1920a/). Al menos doce imágenes de una galaxia de fondo distribuidas en cuatro arcos. Crédito: ESA/Hubble, NASA, Rivera-Thorsen et al.
- ESA/Hubble (2017). [MACS2129-1](https://esahubble.org/images/opo1726a/). Observación y reconstrucción estimada de la fuente, diferenciadas en los recuadros.
- NASA (2017). [Hubble pushed beyond limits to spot clumps of new stars in distant galaxy](https://science.nasa.gov/missions/hubble/hubble-pushed-beyond-limits-to-spot-clumps-of-new-stars-in-distant-galaxy/). Trabajo de Traci Johnson, Jane Rigby y sus equipos sobre SGAS J1110 y la reconstrucción de estructuras amplificadas por lente.

## Integración orbital y propagación del error

- Javier Arévalo-Royo. [Computación ilustrada: catálogo de algoritmos](https://computacionilustrada.duckdns.org/catalogo.html?tipo=Algoritmo&letra=TODAS&orden=anio). Consulta: 2026-12-27. Referencia divulgativa que motivó la comparación de Euler, Runge–Kutta y Verlet/Leapfrog en [el experimento orbital](../pi/orbital-integration.html). Implementación propia.


## Observación inversa: fuentes de calibración (31-12-2026)

- ALMA (ESO/NAOJ/NRAO). [ALMA observes the Sun](https://messenger.eso.org/public/images/eso1703e-comparisonb/), 2017, 239 GHz, referencia gráfica, CC BY 4.0.
- ALMA (NRAO/ESO/NAOJ). [Asteroid Juno Seen Traveling Through Space](https://www.almaobservatory.org/en/press-releases/asteroid-juno-seen-traveling-through-space-in-new-alma-images-and-animation/), 2015, resolución y rotación, CC BY 4.0.
- NASA/JPL-Caltech/Space Science Institute. [Perseverance Views Sunspots](https://science.nasa.gov/photojournal/perseverance-views-sunspots/), 2024, PIA26301; observación solar desde Marte.
- NASA/JPL. [Solar System Portrait – View of the Sun, Earth and Venus](https://science.nasa.gov/resource/solar-system-portrait-view-of-the-sun-earth-and-venus/), observación Voyager 1, 1990; PIA00450, dispersión y filtro.
- NASA. [Pluto Solar Occultations](https://science.nasa.gov/photojournal/pluto-solar-occultations/), Alice, espectroscopia UV de ocultación; no fotografía del disco solar.
- Vlemmings, W.; Khouri, T.; Bojnordi Arbab, B.; De Beck, E.; Maercker, M. (2024). [One month convection timescale on the surface of a giant evolved star](https://doi.org/10.1038/s41586-024-07836-9), Nature. [Secuencia ALMA de R Doradus](https://www.eso.org/public/images/eso2412b/), CC BY 4.0; contraste en distintas épocas y bandas, distancia Hipparcos.
- ALMA Science Portal. [ALMA Basics](https://almascience.eso.org/about-alma/alma-basics), visibilidades, resolución y reconstrucción.


## Interfaces ópticas y geometría celeste (02-01-2027)

- [OpenStax: imágenes por refracción](https://openstax.org/books/university-physics-volume-3/pages/2-3-images-formed-by-refraction) y [lentes delgadas](https://openstax.org/books/university-physics-volume-3/pages/2-4-thin-lenses). Fundamentos de la aproximación paraxial, refracción y colimación.
- Roshdi Rashed (1990). [A Pioneer in Anaclastics: Ibn Sahl on Burning Mirrors and Lenses](https://www.jstor.org/pss/233423). Historia de las construcciones ópticas de Ibn Sahl.
- NOAA. [What is a thermocline?](https://oceanservice.noaa.gov/facts/thermocline.html) y [Hydrologic Optics](https://library.oarcloud.noaa.gov/noaa_documents.lib/OAR/ERL/ERL_Hydrologic-Optics_V1.pdf). Analogías de estratificación y cambios del índice de refracción.
- NASA/Hubble. [Seeing Light Echoes](https://science.nasa.gov/mission/hubble/science/science-highlights/seeing-light-echoes/). Evolución observada de patrones de iluminación en polvo.
- Gurnett y Kurth (2019). [Plasma densities near and beyond the heliopause from the Voyager 1 and 2 plasma wave instruments](https://www.nature.com/articles/s41550-019-0918-5). Densidad electrónica medida; contraste de una posible interfaz espacial.
- Harvard Wolbach Library. [Henrietta Swan Leavitt: Variable Stars](https://library.cfa.harvard.edu/henrietta-swan-leavitt/variable-stars). Procedencia histórica de la relación periodo–luminosidad; contraste independiente de escalas.
- ESA. [How does Gaia study the Milky Way?](https://www.esa.int/ga/articles/about-us/directorates/science/gaia/how-does-gaia-study-the-milky-way). Astrometría y observaciones espectrales.
