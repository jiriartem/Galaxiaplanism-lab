# Criterios permanentes de Galaxiaplanismo Lab

Aplicar en toda modificación, investigación, referencia, ilustración y modelo, no solo en la sección Depurar la mirada.

- Revisar androcentrismo, racismo, etnocentrismo, antropocentrismo, sesgos de autoridad, selección y confirmación, incluidas las hipótesis propias.
- Reconocer aportaciones documentadas de mujeres, colectivos, culturas y tradiciones no occidentales; distinguir descubrimiento, transmisión, formalización y reconocimiento. No inventar identidades ni atribuciones.
- Considerar capacidades y mecanismos presentes en la naturaleza antes de su formalización humana, sin antropomorfismo ni apropiación de conocimientos colectivos.
- Buscar evidencias contrarias, fuentes primarias y condiciones de validez; no sustituir evidencia por prestigio ni por representatividad demográfica. Verificar enlaces y atribuciones; indicar incertidumbre y revisiones pendientes.
- Integrar las aportaciones pertinentes en cada sección, no relegarlas a un apartado testimonial. Conservar procedencia, contexto y límites de cada referencia.
- Antes de cerrar cada cambio, revisar estos criterios y declarar qué se ha comprobado y qué queda pendiente.

Principio: no confundir la historia del reconocimiento del conocimiento con la historia del conocimiento.

Consultar también bias/index.html y research/BIBLIOGRAPHY.md.

## Lenguaje y sesgos hacia otras especies

- Evitar expresiones despectivas que conviertan animales o sus características en insultos humanos: «burrada», «burro» como sinónimo de ignorancia, «loco como una cabra», etc. Sustituirlas por descripciones precisas del error o comportamiento. Se pueden citar críticamente para analizar el sesgo, sin adoptarlas como lenguaje propio.
- Revisar también metáforas, humor, ilustraciones y personificaciones que reproduzcan jerarquías injustificadas entre especies. No eliminar referencias afectuosas ni metáforas respetuosas por el mero hecho de mencionar animales.
- Considerar las capacidades de cada especie en su contexto ecológico: orientación, memoria, aprendizaje, locomoción, cooperación y protección. Explorar posibles aprendizajes humanos de la naturaleza sin presentar analogías o hipótesis históricas como hechos demostrados.
- No confundir diferencias entre especies con inferioridad general. Aplicar este criterio antiespecista de revisión del lenguaje y del conocimiento en todas las secciones y futuras contribuciones.


## Actualización conjunta de modelos

- Ante cualquier cambio en un modelo, revisar su simulador, el catálogo, ambas columnas del comparador, la demostración guiada, el analizador, las capturas y las exportaciones. Mantener el cálculo en models/ y compartirlo entre las vistas. Comprobar también las copias locales entregadas y las versiones en otros lenguajes cuando correspondan al cambio.
- Registrar módulo y versión en catalog/models.json, actualizar la versión si cambia el modelo y mantener demo/models.js sincronizado. Evitar copias de parámetros, versiones o algoritmos en las vistas.
- Cargar las páginas mediante lib/model-loader.js con data-entry. Importar rutas relativas sin sufijos de versión. Registrar en el cargador las bibliotecas compartidas nuevas y en la prueba las páginas consumidoras nuevas.
- Ejecutar las pruebas del repositorio. Verificar el despliegue y el funcionamiento de las vistas afectadas en GitHub Pages al recargar, incluida una sesión que ya hubiera visitado la versión anterior. Indicar cualquier vista que no se haya podido comprobar.

## Un globo sonda de ideas

- El laboratorio es un espacio de exploración conceptual, no una colección de experimentos físicos validados. Distinguir conocimiento contrastado, demostración conceptual, hipótesis abierta y autocrítica.
- Diversificar en vez de machacar: contrastar lenguajes de magnitudes, ondas, geometría, relaciones e información; examinar también los sesgos propios. No equiparar hipótesis con evidencia ni extrapolar mecanismos entre tipos de ondas.
- Priorizar preguntas divulgativas y reutilizar animaciones existentes antes de añadir imágenes aisladas.

## Controles numéricos

- Preferir barras deslizantes con mínimo, máximo y valor actual visible para parámetros acotados. Conservar límites, paso, unidades y precisión del modelo. Mantener entrada numérica exacta para semillas, rangos muy amplios y magnitudes sin límites justificados. Aplicar también a controles dinámicos y animados; revisar en móvil.
