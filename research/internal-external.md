# Jugadores interiores y exteriores — revisión 2026-12-15
Origen: conversación 2025-01-17, recuperada parcialmente. Hipótesis de eclipse gravitatorio por objetos masivos o masivamente vacíos. Ejemplo histórico: Sol, Mercurio, Tierra, Júpiter, objeto distante; masas experimentales 1000, .05, 1, 318, .001; distancias 0,.39,1,5.2,40; óptimas 0,.4,1,5.5,41; penalizaciones 0,10,1,5,3. No son datos calibrados. El código original completo sigue pendiente.

## Diseño revisado
- Jugadores con posición, masa, acciones y coste; interior/exterior relativo a una frontera configurable. Regiones vacías como contraste de densidad, no masa negativa.
- Bresenham discretiza segmentos para muestrear campos; no determina trayectorias físicas ni demuestra apantallamiento gravitatorio.
- Nash: respuestas óptimas unilaterales y residuo de desviación. Un equilibrio del juego no implica estabilidad orbital.
- Control nulo sin acoplamiento hipotético; comparar resoluciones y sensibilidad a orientación. No asumir eclipse gravitatorio físico: la gravedad estándar no presenta apantallamiento por cuerpos interpuestos.
- lib/bresenham.js y lib/nash.js son nuevas implementaciones genéricas; integración visual y pruebas pendientes.
