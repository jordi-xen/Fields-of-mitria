# Fields of Mitria

Granja, exploración y supervivencia en pixel art, en un valle medieval-fantástico. De día siembras; de noche la Bruma baja y solo la luz aleja a las sombras.

**Para jugar:** abre `index.html` en un navegador de escritorio moderno (probado en Chrome). No hay que instalar nada.

## Controles

| Tecla | Acción |
|---|---|
| WASD / flechas · Shift | Moverse · correr |
| Clic izquierdo / Espacio | Usar lo que llevas en la mano |
| Clic derecho / E | Hablar, abrir, beber, cosechar, acariciar |
| 1-0 / rueda · Tab | Elegir ranura · cambiar de fila A/B/C |
| F | Farol |
| C · M · G · J · L · I / Esc | Fabricar · mapa · magia · misiones · vecinos · mochila |
| F2 | Creador de objetos (modo creativo) |

En los menús: Shift+clic mueve la pila entera o compra ×10; clic derecho parte una pila.
La partida se guarda al dormir y desde Ajustes, en el almacenamiento local del navegador.

## Código

| Archivo | Contenido |
|---|---|
| `js/core.js` | Utilidades, pintor de píxeles, fuente, entrada, música y sonidos |
| `js/data.js` | Objetos, cultivos, recetas, vecinos, estatuas y misiones |
| `js/sprites.js` | Todo el arte, dibujado por código |
| `js/world.js` | Terreno, valle, interiores y cuevas |
| `js/game.js` | Simulación: supervivencia, herramientas, criaturas, pesca, clima y luz |
| `js/ui.js` | HUD, ventanas, título y bucle principal |

Para añadir contenido suele bastar una línea en `js/data.js`: objetos en `RAW`, cultivos en `CROPS`, recetas en `RECIPES` y `COOK`.
