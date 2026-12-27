# El Farol y la Bruma

Granja, exploración y supervivencia en pixel art, en un valle medieval-fantástico. De día siembras; de noche la Bruma baja y solo la luz aleja a las sombras.

**Para jugar:** abre `index.html` en un navegador de escritorio moderno (probado en Chrome). No hay que instalar nada.

## Historia

Llegas al valle sin nada, siguiendo una carta de tu abuela Elia, la última farolera. El prólogo enseña lo básico y después se abre el valle.

- **21 misiones principales:** prólogo y cuatro actos, con dos finales.
- **32 misiones secundarias:** cuatro por cada vecino.
- La duración prevista es de unas 2 h por bloque. Es una estimación, no una medida con jugadores.
- El prólogo se puede saltar desde la pantalla de crear personaje.

## Controles

| Tecla | Acción |
|---|---|
| WASD / flechas · Shift | Moverse · correr |
| H | Montar o bajar del caballo |
| Clic izquierdo / Espacio | Usar lo que llevas en la mano |
| E | Coger objetos, cosechar y todo lo del clic derecho |
| Clic derecho | Hablar, abrir, beber, acariciar (no coge nada) |
| Q | Comer o beber lo que llevas en la mano (también con otro clic en su casilla de la barra) |
| 1-0 / rueda · Tab | Elegir ranura · cambiar de fila A/B/C |
| F | Farol |
| X | Voltereta: 0,3 s sin recibir daño. Si esquivas un golpe, el tiempo se frena y tu siguiente espadazo pega el doble |
| V | Levantar la vista: la cámara se inclina hasta el horizonte y WASD sobrevuela el mapa (al aire libre) |
| E (en un asiento, lámpara o chimenea) | Sentarse a descansar (se recupera vida y energía, más deprisa junto al fuego), encender o apagar, echar un tronco |
| T (en una cueva) | Gritar: el eco descubre minerales, cofres, salidas y criaturas (se repite cada 7 segundos) |
| E (en la vista) | Subir al globo-farol; otra vez E para aterrizar en un sitio ya explorado y accesible (20 minutos de juego). V regresa |
| P | Modo foto: encuadre, cinco filtros y guardar la imagen en PNG |
| Z | Soltar un farolillo (solo en la Noche de los Farolillos) |
| C · M · G · J · L · N · I / Esc | Fabricar · mapa · magia · misiones · vecinos · bloc de notas · mochila |
| F2 | Creador de objetos (modo creativo) |

Con la espada, el tercer golpe seguido gira en redondo. Un aro rojo en el suelo avisa de la embestida o el disparo de algunas criaturas.

**Noche de los Farolillos:** la segunda noche en el valle y cada siete días (7, 14, 21 y 28), desde las 19:30.

**Idioma** (Ajustes): Español, English, Français, Deutsch o Português. Cambia al momento y se recuerda.

**Gráficos** (Ajustes): Completo, Ligero (sin sombras de lámparas, rayos de sol ni desenfoque) o Clásico (el dibujo original). Sin WebGL2 el juego usa Clásico.

En los menús: Shift+clic mueve la pila entera o compra ×10; clic derecho parte una pila.
Hay cinco partidas independientes: se crean, cargan y borran desde la pantalla de inicio. Cada una se guarda al dormir y desde Ajustes, en el almacenamiento local del navegador (la primera en `mitria_save_v2`; las demás en `mitria_save_v2_2` a `_5`, comprimidas con una `z` al final mientras no se juegan). No se guarda durante el prólogo ni dentro de las cuevas. Las partidas anteriores a la historia (`mitria_save_v1`) no se cargan, pero tampoco se borran.

## Código

| Archivo | Contenido |
|---|---|
| `js/core.js` | Utilidades, pintor de píxeles, fuente, entrada, música y sonidos |
| `js/data.js` | Objetos, cultivos, recetas, vecinos y estatuas |
| `js/sprites.js` | Base del arte por código: paletas, criaturas, objetos menores |
| `js/art.js` | Arte principal: árboles, plantas, edificios, personajes, cultivos y mobiliario (sustituye a las versiones de `sprites.js`) |
| `js/world.js` | Terreno, valle, interiores y cuevas |
| `js/game.js` | Simulación: supervivencia, herramientas, criaturas, pesca, clima y luz |
| `js/quest.js` | Motor de misiones: pasos, escenas, diálogos, marcadores y mapa del prólogo |
| `js/decor.js` | Suelos y muebles base de los interiores |
| `js/rooms.js` | Marco y paredes de cada sala, muebles, distribución y animaciones |
| `js/slides.js` | Láminas ilustradas del prólogo y los finales |
| `js/story.js` | Guion: láminas, misiones principales y secundarias |
| `js/ui.js` | HUD, ventanas, título y bucle principal |
| `js/city.js` | Puerto Áurea: edificios, tiendas, vecinos, salas del gran museo y objetos nuevos |
| `js/atlas.js` | Mapa ampliado: regiones, cuevas fijas, islas, secretos y pantalla de mapa |
| `js/harbor.js` | Puerto de Áurea: suelo, muelles, barcos, grúas, carga, faroles y distribución (sustituye piezas de `city.js`) |
| `js/ledger.js` | Bloc de notas: apunta cada ingreso y gasto con su motivo |
| `js/frost.js` | Caverna Helada y sus cinco cuevas interiores, frío, abrigo, hielo que frena y fauna |
| `js/hogar.js` | Mitria ampliada, ayuntamientos, huertos de alquiler y tiendas de decoración |
| `js/plaza.js` | Centro de Puerto Áurea: calles, plaza, mercado, edificios nuevos y casas en venta (se compran solo en el Ayuntamiento de Áurea y se entregan vacías) |
| `js/pulido.js` | Dibujo renovado de muebles, cuevas, fauna, criaturas y plazas de Mitria; suelos de adoquín, roca, hielo y nieve |
| `js/mapa.js` | Mapa del libro: se dibuja al andar, con carta propia para la ciudad y cada isla |
| `js/retoque.js` | Animales, yeti, casa del árbol, cordillera, pozo, guardianes y caminos que rodean las casas |
| `js/volumen.js` | Perspectiva de los edificios: de frente y desde arriba (`techoV`, `atras` y `vigaV` dibujan los tejados), porches, torre, Faro, molino y cartel de misión que se aparta |
| `js/piezas.js` | Grúa, noray, carrito, pino, catalejo, ancla, nasas, farola, macizo, estatua, sombrilla, banco, fuente de la plaza, reloj, buzón, arbustos, casa del árbol, Teatro Lucerna, veleros, barca de Roque y muebles de salón (sofás, sillón, mesa redonda, lámpara y estante de macetas) vistos desde arriba, con su choque. También retira los carteles de madera (`carte`) de todos los mapas. Se carga el último |
| `js/remates.js` | Arreglos generales: invencible completo, mochila llena, misiones guardadas y sitios alcanzables |
| `js/granja.js` | La granja grande: patio, campo y corral ampliados, cinco huertos nuevos, frutales, estanque y seis casas de vecinos con interior. También la pone en las partidas guardadas, sin tocar lo que colocaste o plantaste. |
| `js/vecinos.js` | Vida en la granja: los vecinos siembran, riegan y cosechan los cuatro huertos del sur; lechuga como cultivo nuevo y animales sueltos |
| `js/recoger.js` | Coger con la tecla E lo que está en su sitio (ramas, plantas, cultivos, fruta) |
| `js/buzon.js` | Buzón: lista de cartas guardadas y lectura |
| `js/centro.js` | Plaza de Puerto Áurea: estatua central, reloj y terreno del mercadillo |
| `js/noche.js` | Cierre nocturno de las tiendas, casas de los tenderos, luz de las farolas, noria y boca de riego |
| `js/parque.js` | Zonas comunes donde antes se vendían parcelas: parque, quiosco, huerta de frutales y merendero del Faro. Devuelve el dinero de parcelas vacías y piezas de obra |
| `js/huertos.js` | Huertos municipales de alquiler: tierra y vallas, tamaño pequeño o grande, unir los cuatro y cultivos de Fermín en los libres. |
| `js/correos.js` | Oficina de correos del puerto (el correo se muda allí con la primera casa), casa prestada por Candela y muebles de Maison Octavio. |
| `js/mundo_arte.js` | Dibujos del mundo grande: castillos, piezas de mazmorra, peñascos, invernadero, caballo, criaturas y muebles de flores. |
| `js/mundo.js` | Mapa de 512×320: siete regiones nuevas alrededor del valle, caminos, vegetación, paso de partidas de 256×160 y carta del mundo. |
| `js/mundo_vida.js` | Equipo, frío por alturas y ventiscas, criaturas y jefes, caballo (H), faroles guía, invernadero, globos, castillo y sala de los signos. |
| `js/mazmorra.js` | Castillo Olvidado de la Marca Sombría: planos, rejas, palanca, pinchos, criaturas, cripta del Rey Hueco y muros de ladrillo. |
| `js/suelos.js` | Lava que se funde con la ceniza, escalones de piedra con pretil y puentes de piedra sobre lava. |
| `js/ajustes.js` | Puentes en ángulo recto, arco, monolito, fuente, banco, cajón e invernadero con la cámara alta, y recogida automática de lo que cae. |
| `js/relieve.js` | Tapa y grosor de muebles altos, lápidas, columnas, trono y cuadra. |
| `js/repaso.js` | Decoración solo dentro de casa, encargos de la reina en el libro de misiones y puesta al día del terreno en partidas guardadas. Se carga el último de los módulos de mundo. |
| `js/volumenes.js` | Grosor y cara superior de carteles, arcos, lápidas, setos, almenas, sarcófago e invernadero. También ordena el mundo una sola vez por partida: despeja caminos, puertas y adornos tapados, tiende puentes a los islotes sin paso y recoloca muebles amontonados. No toca lo que ha colocado el jugador |
| `js/luz.js` | Motor de luz (WebGL2): captura lo que se pinta con `X` en un lienzo de color y otro de relieve, y calcula volumen, sombras del sol y de las lámparas, agua con reflejos, charcos, viento, niebla, aurora y resplandor. También limita los recorridos a los objetos cercanos y prepara el terreno por adelantado |
| `js/portada.js` | Portada por capas y rótulo con grosor |
| `js/vida.js` | Huellas, bandadas, peces, luciérnagas y Noche de los Farolillos |
| `js/combate.js` | Voltereta, esquiva perfecta, remolino, estela y avisos de ataque |
| `js/foto.js` | Modo foto y calidad de gráficos |
| `js/sonido.js` | Eco, acordes de fondo, tema de fiesta y sonido ambiente |
| `js/cuevas.js` | Cuevas naturales: roca con altura y contornos curvos, suelo, techo en primer plano, claraboyas, gotas y murciélagos; setas que suenan, geodas, eco (T) y salas singulares en los niveles. El castillo y la cripta llevan su propia pintura en `mazmorra.js` |
| `js/hogares.js` | Interiores: sala enmarcada sobre negro, sombras recortadas de los muebles, lluvia en los cristales, casas de los seis vecinos según su oficio, sentarse, lámparas que se apagan y chimenea que se aviva |
| `js/estilo.js` | Dirección de arte: paletas de las cuatro estaciones, árboles por racimos de hojas, praderas y hierba alta con flores, copas sobre los riscos y propiedades en venta amuebladas |
| `js/gente.js` | Personajes: proporciones, pelo, ropa según el oficio (`look.fit`) y retratos de los diálogos |
| `js/fachadas.js` | Fachadas: puertas, ventanas hundidas, revoco, tejas gastadas, hiedra y matas al pie |
| `js/interfaz.js` | Aspecto de menús, marcador, diálogos y barra de objetos: madera, latón y pergamino (las ventanas siguen en `ui.js` y sus módulos) |
| `js/inicio.js` | Pantalla de inicio: escena del muelle y el Faro, logotipo y menú. No necesita gráfica |
| `js/iconos.js` | Iconos de los objetos: un dibujo de 14×14 por objeto, contorno a color y miniaturas nítidas de los muebles |
| `js/lunas.js` | El tiempo del valle: las cuatro estaciones de 28 noches con las fases de la luna, el farol que hace de reloj y el almanaque (tecla K o clic en el reloj) |
| `js/idiomas.js` | Los cinco idiomas: traduce cada frase al dibujarla, letras acentuadas y selector de Ajustes |
| `js/textos.js` | Los textos: [español, inglés, francés, alemán, portugués]. Una frase nueva sin su fila aquí sale en español |
| `js/partidas.js` | Las cinco partidas guardadas, su ventana y los ajustes del título |
| `js/vista.js` | Vista en perspectiva del valle (V): suelo proyectado fila a fila y objetos plantados de pie, con el mismo motor de luz. También el globo-farol y la preparación del terreno en los ratos libres |
| `js/orden.js` | Distribución ordenada de plaza, puerto, Mitria y huertos, mercadillo de los jueves, puentes con barandilla y limpieza de lo que tapa |
| `js/muebles.js` | Muebles, paredes y suelos de los interiores |
| `js/estancias.js` | Reparto de las salas, segundos pisos, escaleras y paso de partidas antiguas |
| `js/arreglos.js` | Choques según el contorno de cada dibujo, escaleras, comer con Q y caminos despejados |

Para añadir contenido suele bastar una línea en `js/data.js`: objetos en `RAW`, cultivos en `CROPS`, recetas en `RECIPES` y `COOK`. Las misiones se añaden en `js/story.js`.
