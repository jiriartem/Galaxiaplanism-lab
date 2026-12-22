# Datos observacionales reducidos — 22 de diciembre de 2026

No son datos sintéticos ni espectros brutos. Se preservan los archivos de texto descargados con sus encabezados y se citan sus trabajos originales. Los cálculos de esta carpeta son una reproducción exploratoria, no una publicación revisada por pares.

## Procedencia

- **HARPS-LFC**: J. I. González Hernández, R. Rebolo, L. Pasquini, G. Lo Curto, P. Molaro, E. Caffau, H.-G. Ludwig, M. Steffen, M. Esposito, A. Suárez Mascareño, B. Toledo-Padrón, R. A. Probst, T. W. Hänsch, R. Holzwarth, A. Manescau, T. Steinmetz, Th. Udem y T. Wilken (2020). [A&A 643 A146](https://doi.org/10.1051/0004-6361/202038937), [catálogo DOI:10.26093/cds/vizier.36430146](https://doi.org/10.26093/cds/vizier.36430146). Esta investigación ha utilizado VizieR, CDS, Estrasburgo, Francia ([DOI del servicio](https://doi.org/10.26093/cds/vizier)).
  - [A.1](https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=J/A%2BA/643/A146/tablea1&-out.all&-out.max=unlimited) — 188 filas. Longitudes originales y recalibradas en 0,1 nm, incertidumbres de λ y anchura equivalente en 0,1 pm (= mÅ), desplazamientos en m/s.
  - [A.2](https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=J/A%2BA/643/A146/tablea2&-out.all&-out.max=unlimited) — 97 líneas seleccionadas para el ajuste de perfiles 3D. No constituyen otra muestra independiente de A.1.
  - La ficha de DataCite remite a [condiciones CDS](https://cds.unistra.fr/vizier-org/licences_vizier.html); no se ha logrado abrir dicha página. No se asigna una licencia propia a los datos de terceros.
- **COBE/FIRAS**, equipo de D. J. Fixsen et al. (1996), Fixsen y Mather (2002), archivo NASA LAMBDA. [Descripción](https://lambda.gsfc.nasa.gov/product/cobe/firas_monopole_spect.html) · [archivo original](https://lambda.gsfc.nasa.gov/data/cobe/firas/monopole_spec/firas_monopole_spec_v1.txt). 43 canales. Número de onda en cm⁻¹ (f en GHz = c·número de onda/10⁷), intensidad reconstruida en MJy/sr, residuo, σ marginal y plantilla galáctica en kJy/sr. La intensidad es cuerpo negro de 2,725 K + residuo; los residuos son del monopolo ya reducido por sus autores, no del cielo bruto. El producto no incluye dirección, fecha ni covarianza completa.

## SHA-256 de los archivos descargados (sin modificación)

```
df793c3dca09ebfa7dbc5aa0ec1951daa8884431bc30eff28a710d7516cf50fa  firas_monopole_spec_v1.txt
f8ea8c7d885bb3952eb6ebe2e13e6801f8ff7c78be1f60a449d32b447ce3edd7  solar-iron-a1.tsv
a9b1a4332fc97a0278e659dbbafe41126802306cecba7c9bbafe04f6765c7789  solar-iron-a2.tsv
```

## Reproducción

Desde la raíz del repositorio: `npm test`. Véase `lib/observed-audit.js` y `tests/observed-audit.test.js`.

1. A.1: elegir Fe I y 150 < EW < 550 mÅ. Estimar v_NIST = v_lab + c(λ_lab−λ_NIST)/λ_NIST (primer orden; fuentes redondeadas). Media inicial 619,65 m/s y recalibrada 639,26 m/s. Error estándar de la media por dispersión: 14,46 m/s. Coincide con 639 ±14 m/s publicado, sin volver a reducir los cinco espectros.
2. A.2: media de centros observados 345,07 m/s; media del ajuste global de perfiles 637,70 ±5,56 m/s. Comparar contra 633,1 m/s. Ajustar un sesgo constante de 15,114 m/s en 49 filas impares ordenadas por λ. En las 48 pares, RMS original 53,996 m/s y corregido 57,702 m/s: empeora. No se propone esa corrección como física.
3. FIRAS: con la fracción de plantilla galáctica a ajustar, minimizar la suma de (residuo−fracción·plantilla)²/σ² solo en 22 canales impares. Fracción −0,20764%. En 21 canales pares, RMS normalizado 1,0413318 y 1,0413939: no mejora. Es un diagnóstico descriptivo con pesos diagonales, no una significación estadística; las frecuencias pueden estar correlacionadas.
4. La separación alternada es reproducible y no seleccionada para optimizar un resultado. No hay independencia instrumental: para confirmación externa se requieren otras exposiciones e instrumentos. Nada de lo anterior mide variaciones de π o c. Los productos reducidos no permiten localizar un error X,Y,Z,t por sí solos.

## Adquisición pendiente

- Planck: [archivo oficial](https://pla.esac.esa.int/pla/) y [emisión zodiacal](https://arxiv.org/abs/1303.5074). Conseguir mapas del mismo campo en diferentes épocas, máscaras, frecuencias, posiciones y calibración. Comparar también fuera de la eclíptica. Todavía no importados.
- Cassini Solar Conjunction Experiment: [PDS](https://doi.org/10.17189/ske1-av41), [directorio de datos](https://atmos.nmsu.edu/pdsd/archive/data/co-ss-rss-1-sce1-v10/), volúmenes CORS_0021–0028. Localizados, no incorporados los binarios ni derivados XYZt. Requiere decodificación Doppler, tiempos y frecuencias de estación, órbitas y marcos, ruido de plasma, instrumentación y separación entre retardo y frecuencia. No identificar observaciones de radio con posiciones exactas sin resolver la inversión.

Sesgos: acreditar el equipo original; conservar residuos y resultados negativos; no retirar canales o líneas según favorezcan una hipótesis; no inferir cosmología a partir de un solo tipo de dato. Quedan pendientes verificación de covarianzas, muestras independientes y reducción desde datos brutos.
