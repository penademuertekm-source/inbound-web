# INBOUND STUDIO — Design Language

Fuentes: "Identidad_visual_INBOUND.pdf" (guía oficial: paleta, botones, fondos) + "Black and White Modern Fashion
Brand Strategy Presentation.pdf" (10 páginas: contenido, fotos, proceso) + bio de Instagram @inbound.st
("Heavyweight Oversize Culture. Boxy Fit / 310+ GSM Cotton. Drop 001. Stock limitado.").
Valores marcados *(provisional)* no vienen del PDF: los decidí yo y deben confirmarse.

## Visual Theme
**Pesado, nocturno, industrial — streetwear de taller.**
Blanco y negro con fotografía oscura de producto y de taller (serigrafía, DTF, prensa, empaque). La marca se
muestra como un estudio que fabrica, no como una tienda genérica. Referencias del PDF: titulares extendidos
y muy pesados ("CÓMO FUNCIONA?", "CUELLO DE BOTELLA", "MERCADO"), wordmark condensado en portada,
botones píldora, hairlines finas, moodboard con 4 swatches.

Idea rectora: **el peso es la marca** (310+ GSM). La tipografía lo expresa con Archivo expandida y negra en titulares;
los textos van en Instrument Sans y los datos en Martian Mono.

## Color Palette
Fuente oficial: `Identidad_visual_INBOUND.pdf` (manda sobre los swatches del moodboard). Fondos principalmente
blanco y negro; sin acentos saturados, el color lo pone la fotografía.

| Token | Valor | Rol |
|-------|-------|-----|
| `ink` | `#080808` | Color principal: fondos oscuros, botones y texto sobre blanco |
| `white` | `#FFFFFF` | Contraste y fondos claros |
| `gray` | `#858585` | Textos secundarios sobre negro (5.2:1) |
| `beige` | `#D6D0C5` | Detalles cálidos (indicador de stock) |
| `gray-text` | `#6E6E6E` | Derivado: texto secundario sobre blanco. `#858585` sobre blanco da 3.7:1 y no pasa AA *(provisional)* |
| `tint` | `#EEEBE6` | Derivado: beige al 45% sobre blanco, fondo de la vista previa y del campo de texto *(provisional)* |
| `line-dark` / `line-light` | `rgba(0,0,0,.18)` / `rgba(255,255,255,.22)` | Hairlines |

Color de prenda: por ahora solo negro (04-12, confirmado por el cliente). El estudio 3D guarda los cuatro de la paleta (negro, blanco, gris, beige) para cuando vendan otro; con un solo color el selector no se muestra.

Estados (guía: "estados suaves"): botón sólido hover = opacidad 0.8; botón contorno hover = velo gris 20%;
seleccionado = fondo `ink`, texto `white`; foco = contorno 2px `ink` sobre claro, `white` sobre negro, offset 3px.
Botones: negros con texto blanco; sobre fondo negro se usa la versión invertida (blanco con texto negro).

## Typography
**Tres familias** (Google Fonts, SIL OFL, servidas desde `assets/fuentes/`): Archivo para títulos (`--display`, `wdth 125`), Instrument Sans para textos y botones (`--font`) y Martian Mono para datos (`--mono`, `wdth 75`).

| Rol | Ajuste | Uso |
|-----|--------|-----|
| Display | `wdth 125`, `wght 850–900`, mayúsculas, tracking -0.02em, lh 0.88 | Titular del hero (`.display`) |
| Título L | Display a `clamp(38px, 6.4vw, 96px)` (`.h2`) | Secciones principales: Drop 001, Estudio 3D |
| Título M | Display a `clamp(30px, 4.2vw, 60px)` (`.h2-m`) | Secciones secundarias: Estudio 3D, Mesa de corte |
| H3 | `wdth 125`, `wght 850`, `clamp(21px, 2vw, 28px)` (`.h3`), un solo tamaño en toda la página | Productos, pasos, técnicas |
| Dato | Martian Mono `wdth 75`, `wght 500`, 12px, mayúsculas, tracking +0.02em (`.data`) | Datos verificables: 310+ GSM, códigos IB-001, cortes. Única excepción a "sin mayúsculas en etiquetas" |
| Etiqueta | Instrument Sans `wght 600`, sentence case | Nav, etiquetas de controles |

Idioma: lemas y titulares de marca en inglés (Heavyweight Oversize Culture, Own your style, Drop 001); explicaciones, botones y datos en español.
Composición: ninguna sección repite la anterior (a sangre/partida, lista tipográfica + foto, grid de producto, herramienta, carrusel, lista de razones). Logo: un solo símbolo SVG (`#logo-inbound`) en header, cierre y footer.
| Cuerpo | Instrument Sans `wght 400`, lh 1.55, medida ≤ 62ch | Párrafos |

Logo: `assets/logo-inbound.svg`, «INBOUND» en Unbounded 900 (Google Fonts, OFL) inclinado 12° y contorneado, como en el
cartel y las prendas. El anterior, redibujado del PDF, está en `assets/marca/logo-anterior.svg`. Fuentes embebidas en el PDF de estrategia: Monument Extended
Bold (titulares pág. 7–9), Oswald Bold, Quicksand, Glacial Indifference, DM Sans, Prompt, Open Sauce One.

Escala modular 1.333 (expresiva), base 16px:

| Token | px | rem | Rol |
|-------|----|-----|-----|
| `xs` | 12 | 0.75 | Pie, notas |
| `sm` | 14 | 0.875 | Etiquetas |
| `base` | 16 | 1 | Cuerpo |
| `md` | 21 | 1.333 | Entradilla |
| `lg` | 28 | 1.777 | Títulos de tarjeta / paso |
| `xl` | 38 | 2.369 | H2 móvil |
| `2xl` | 50–96 (clamp) | — | H2 escritorio |
| `display` | clamp(64px, 17vw, 300px) | — | Wordmark hero |

## Components
| Componente | Nivel | Propósito | Variantes |
|-----------|-------|-----------|-----------|
| Botón píldora | Primitivo | Acción principal / secundaria | sólido (ink o bone), contorno |
| Chip de opción | Primitivo | Elegir corte, talla | por defecto, seleccionado (`ink`), foco |
| Swatch | Primitivo | Elegir color de prenda | solo los colores en que se vende cada diseño, seleccionado con anillo |
| Header | Componente | Barra «ficha técnica» (03-12): logo a la izquierda; al centro Drops, Estudio 3D y Mesa de corte en Martian Mono, cada una con su dato en gris ("3 diseños", "2 cortes", "en cm"); a la derecha la hora de Bogotá y "Carrito (N)" en texto. En el borde, una línea de 1 px que se llena con el scroll y una marca por sección (crece y se vuelve beige al pasar por su enlace); la sección en pantalla queda en blanco (`aria-current`). La cifra del carrito parpadea dos veces al sumar | El dato y la hora solo desde 1024 px; en celular, logo + "Carrito (N)" + "Menú" y el panel a pantalla completa |
| Ficha de producto | Componente | Prenda del Drop, dentro de «Así se lleva» | la prenda sola 4:5 a sangre y, al pasar el mouse, la foto puesta (invertido el 03-12; la prenda es la vista del estudio 3D: fondo `tint`, misma escala y cuello a la misma altura en todas); código IB-00X, corte y "algodón 310 GSM", una línea de cómo queda el corte (el mismo texto que `CUTS` del estudio), "Añadir al carrito" + "Verla en 3D" (si hay archivo del diseño) |
| Ficha rápida | Componente | `<dialog>` nativo al tocar la foto de una ficha del Drop: galería de una foto a la vez, 4:5 (prenda y puesta, si hay foto), que se desliza o se cambia con dos líneas bajo la foto o tocando su mitad izquierda o derecha; código, corte, "Añadir al carrito". La foto viaja desde la ficha con View Transitions (.3s, ease-out fuerte); sin soporte o con menos movimiento abre sin animar | Con o sin foto puesta |
| Mesa de corte | Patrón | Sustituye a "Tu estilo, nuestra esencia" (03-12): los cortes que se venden a escala sobre una cuadrícula en cm alineada con la prenda. La pieza activa en beige (máscara de la silueta del estudio 3D), el otro corte en contorno; cotas de largo y de manga a manga que se estiran con la talla (.3s, ease-out fuerte, solo `transform`). Al lado: chips de corte y talla, medidas en cm con coma decimal, dónde cae en el cuerpo, foto puesta de ese corte, "Añadir en talla M" y "Verla en 3D" (lleva al estudio con ese corte) | Medidas provisionales (modelo 3D) hasta la tabla del cliente; en celular el título va antes de la mesa |
| Estudio 3D | Patrón | Vista previa de la prenda real: catálogo de diseños de la marca + corte (Oversize, Crop top; Boxy fit oculto desde el 04-12 hasta que lo vendan) + talla y cantidad. El cliente no edita la estampa: sale con su ficha (pieza, ancho en cm, distancia al cuello), pintada sobre el patrón (UV). Escena y datos en `prototipo-3d/visor.js`, que comparten el estudio completo y el estudio abierto de la portada (`embebido`: sin zoom, solo giro horizontal, foto fija `assets/estudio-poster-*.webp` hasta que carga a una pantalla de distancia) | `?diseno=` y `?corte=` |
| Carrito | Componente | Panel lateral (`<dialog>`) de `carrito.js`, compartido por la portada y el estudio: líneas con talla, cantidad y quitar; nombre y ciudad opcionales (no se guardan); envía un mensaje ya escrito (saludo, cada prenda con corte, color y talla, total y «¿Me confirman precio, envío y forma de pago?"). WhatsApp lo lleva en el enlace (`wa.me/?text=`); Instagram no lo admite, así que se copia y se pega. Sin precios | Contador en el header |

## Motion
**Motion de taller:** el movimiento imita gestos de producción, no repertorio de plantilla.

| Gesto | Qué hace | Dónde |
|-------|----------|-------|
| Racleta | Revela de izquierda a derecha con `clip-path: inset()`, como una pasada de serigrafía (.75s, ease-in-out) | Titulares de sección, tríada del manifiesto, titular del hero (entrada) |
| Metro | La regla de gramaje se estira como una cinta métrica y después caen sus cifras | Hero (entrada) |
| Peso | Cae unos px y asienta, sin rebote | Fichas del Drop |
| Parallax | 2 capas en el hero: el arte baja más lento que el scroll, el texto sube un poco | Hero |
| Tinta en la nav | Al pasar el ratón (o con foco), una franja blanca cruza el enlace e invierte el texto (`mix-blend-mode: difference`); sale hacia la derecha. .22s / .18s | Nav del header, ≥768px |
| Header | Se oculta al bajar y vuelve al subir; nunca con el menú abierto o con foco dentro | Global |
| Pasada de carga | Franja al pie de la vista 3D: una hoja de racleta (raya vertical) avanza con el % real descargado y deja tinta detrás; si no se sabe el tamaño, repite pasadas de 1,3 s. Texto en mono: «Cargando el corte Boxy fit · 42 %». La prenda anterior queda atenuada (.45) hasta que llega la nueva. Sale solo si tarda más de 150 ms y, a la vista, dura al menos 400 ms (`prototipo-3d/carga.js`) | Estudio 3D y estudio abierto de la portada |
| Añadido | El botón que añade cambia su texto por «Añadido» y dibuja una marca de registro (cruz + círculo, `stroke-dashoffset`, .3s). El carrito se abre 650 ms después; desde la vista rápida se abre al instante porque el diálogo se cierra. Vuelve a su texto a los 2 s (`carrito.js`, `add(línea, botón)`) | Todos los «Añadir» |
| Portada → estudio | Transición entre páginas (`@view-transition`): la vista 3D de la portada se convierte en la del estudio, .45s. Solo si la vista está en pantalla al pulsar. El estudio muestra la foto fija del diseño, con el mismo encuadre que el 3D, hasta que llega el modelo. Firefox cambia de página sin animación | «Abrir el estudio completo» |
| Pasada en las fotos | Si una foto del Drop tarda en bajar, una tapa del color del fondo la cubre; al llegar, la hoja (borde de 3px) la corre de izquierda a derecha, .5s `cubic-bezier(.65,0,.35,1)`. Tapa y no `clip-path`: Chrome no descarga una foto diferida recortada entera. Las que ya estaban en caché no se animan | Fichas del Drop |
| Racleta al cambiar de diseño | Una hoja baja sobre la prenda y deja la estampa nueva detrás (borde suave, tinta fresca con brillo que se apaga en el último 20 %). 0,5 s, arranca y frena como una pasada a mano. Va en el sombreador de la pieza: solo cambia un número por cuadro. Si la cámara gira a la otra cara, espera a que llegue. Con menos movimiento, cambio directo. Se probó una prensa de DTF y se descartó (`prototipo-3d/visor.js`) | Estudio 3D y estudio abierto de la portada |

Reglas:
- **Parallax**: ligado al scroll (`animation-timeline`), dentro de `@supports`.
- **Revelados** (racleta, peso): por tiempo, disparados al entrar en pantalla (IntersectionObserver) y una sola vez; en cascada de 80 ms (máx. 400 ms) si entran varios a la vez. Ligados al scroll se perdían al bajar rápido.
- **Entrada** (header + hero, ~1,5 s): solo la primera carga de la sesión (`sessionStorage`). Todo es clicable desde el primer instante. La foto del hero es el LCP: nunca parte invisible, solo se asienta (escala 1.04 → 1).
- El script del `<head>` pone `.motion` (y `.intro`) antes del primer pintado, salvo con "reducir movimiento" o sin IntersectionObserver: entonces se ve todo quieto en su estado final.
- Solo `transform/translate`, `opacity` y `clip-path` (más `stroke-dashoffset` en las marcas pequeñas). Nada de blur, sombras ni `font-stretch` animados.
- Un solo listener de scroll (el header). Sin scroll suave, sin scroll horizontal fijado, sin preloader.
- Tokens: entrada `.5s cubic-bezier(.16,1,.3,1)`; UI `.2s cubic-bezier(.4,0,.2,1)`.
- Perfil `.lite` (≤4 GB de memoria, ≤4 núcleos o ahorro de datos): una sola capa de parallax.

## Layout
**Grid:** fluido de 12 columnas, márgenes `clamp(16px, 4vw, 56px)`, gutter 24px.
**Base:** 8px. Escala: xs 4 · sm 8 · md 16 · lg 24 · xl 32 · 2xl 48 · 3xl 64 · 4xl 96 · 5xl 144.
Alineación a la izquierda (excepción: en celular y tableta, por debajo de 860 px, el bloque superior del footer va centrado sobre el logo). Secciones alternan negro / hueso. Radio: 999px solo en botones píldora y chips; 0 en
fotos y paneles (fotografía a sangre, como el PDF).

## Depth
Plano. Sin sombras. La jerarquía se construye con contraste negro/hueso, tamaño y hairlines.

## Do's and Don'ts
### Do
- Usar las fotos reales de la marca (sus publicaciones de Instagram, en `assets/ig/`) a sangre. Nunca fotos generadas con IA.
- Expresar jerarquía con tamaño y peso dentro de las tres familias; no añadir otras.
- Puntuación: los claims de marca terminan en punto, como sentencias (*Culture.*, *Own your style.*), igual que los titulares del deck del cliente; los títulos de sección y la navegación van sin punto. Excepción: la tríada del manifiesto (*Entra Impacta Trasciende*) va sin punto, porque se compone como una forma en escalera y no como tres frases. En titulares partidos en `<span>` por línea, dejar un espacio entre spans para que el texto se lea bien (lectores de pantalla, buscadores).
- Numerar solo lo que es secuencia o índice.
- Usar el beige solo como detalle cálido, nunca como fondo de sección.
- Escribir en español, frases cortas, verbos claros ("Añadir al carrito", "Verla en 3D", "Enviar por Instagram").

### Don't
- No añadir colores saturados ni degradados decorativos.
- No usar sombras ni tarjetas redondeadas idénticas.
- No usar etiquetas en mayúsculas espaciadas encima de cada título.
- No animar todo: solo los gestos de la sección Motion, siempre ligados al scroll y con estado final quieto si no hay soporte o se pide menos movimiento.
- No inventar precios: el pedido se cierra por chat (WhatsApp o Instagram) hasta que exista checkout.

## Reglas anti-IA
Detalles que delatan una web hecha con IA, encontrados en la revisión de noviembre de 2026 (y corregidos). No repetirlos.

**Texto**
- Cada frase dice un dato de la marca: gramaje, corte, color, tamaño de la estampa, dónde se hace. Fuera las frases que valen para cualquier tienda: "los detalles marcan la diferencia", "cómodas para el día a día", "variedad de colores y combinaciones", "algodón que se siente", "experiencia única".
- No inventar tríadas de adjetivos ("Clásico · Elegante · Atemporal"). Las que vienen del PDF del cliente se mantienen hasta que él las cambie.
- No prometer lo que no está comprobado: "tamaño real" solo cuando el cliente confirme las medidas de cada estampa.
- El copy sigue el modelo de negocio: la marca vende sus propios diseños. Nada de "diseña la tuya", "sube tu imagen" ni "prendas personalizadas", tampoco en las páginas legales ni en la meta descripción.
- Cada botón dice qué pasa al tocarlo ("Añadir al carrito", "Verla en 3D", "Enviar por Instagram"). Nada de "Descubre más" ni "Empieza ya".
- Sin raya (—) para incisos, sin emojis, sin preguntas de enganche ("¿Sabías que…?") y sin Mayúscula En Cada Palabra.

**Imagen**
- Producto, modelos y taller solo con fotos reales. Si falta una foto, la sección espera: así se quitaron el proceso y el taller.
- En el estudio 3D la estampa se pinta sobre el patrón de la prenda (UV), nunca proyectada de frente: proyectada se estira en los costados y no sigue los pliegues.

**Diseño**
- Una sección existe solo si tiene contenido real de la marca. Nada de filas de tres tarjetas con icono, cifras grandes inventadas, testimonios ni contadores.
- Sin degradados, cristal esmerilado, sombras ni partículas (ver Depth).
- Lo provisional se marca: en el código, con un comentario, y en `PENDIENTES-CLIENTE.md` (medidas de estampa, tallas, número de WhatsApp).

**Código**
- Los comentarios explican el porqué. Nada de comentarios que repiten el código ni banners de sección vacíos.
- Nombres que dicen lo que guardan (`printSize`, `uvInfo`, `DISENOS`), no `data`, `item` o `handleData`.

## Referentes
Dos rondas de estudio (noviembre de 2026): 16 marcas internacionales (Fear of God, Represent, Cole Buxton, Our Legacy, Heliot Emil, Satisfy, Yeezy y otras) y 13 latinoamericanas con cortes amplios (TRUE., MONOIC, Y/OUT, QST, Creep Brand, Savage, SAMPLES, Moscú! y otras). Detalle local en `REFERENTES.md`. Nunca se usan sus imágenes ni sus textos.

**Adoptar**
- Datos para comprar sin dudar en la ficha: medidas por talla en cm (ancho y largo) en una tabla de texto, talla y altura de quien lleva la foto, gramaje y algodón. Las marcas latinoamericanas que venden boxy y oversize lo ponen todas; sin esos datos el cliente pregunta por chat o no compra.
- Cómo queda cada corte en una línea (Oversize, Crop top), con datos, no adjetivos.
- Drops con número o nombre, fecha y hora reales. La secuencia es adelanto, fecha, disponible.
- Chat visible donde se decide la compra: WhatsApp junto a "Añadir al carrito" cuando exista el número.
- Una foto, una frase y una acción por bloque; cabecera que se oculta al bajar y vuelve al subir (ya aplicado).

**Evitar**
- Popups, ruletas, "raspa y gana" y banners que tapan la portada en móvil.
- Carrusel de banners en la portada, barra de anuncios con emojis y bloques repetidos con dos botones.
- Urgencia falsa: cuentas atrás que se reinician, "se agotan" o "últimas unidades" sin ser verdad.
- Descuentos fijos en la portada: rebajan una marca de pocas unidades.

## Responsive
Mobile-first. `< 768px`: una columna; nav como fila desplazable.
Drop: tres prendas a sangre desde 768 px, sin margen entre fotos; en el celular pasan de lado (78 % de ancho, la siguiente asoma).

## Agent Prompt Guide
- Tres familias: Archivo (títulos), Instrument Sans (texto), Martian Mono (datos). Logo en Unbounded 900 contorneado, nunca como texto.
- Paleta cerrada de la guía: ink #080808, white #FFFFFF, gray #858585, beige #D6D0C5 (+ derivados gray-text y tint).
- Lema de marca: "Own your style".
- Base 8px; radio solo 0 o píldora.
- Motion de taller (racleta, peso) disparado al entrar en pantalla; respetar `prefers-reduced-motion`.
- Antes de entregar, pasar las "Reglas anti-IA".
- Contenido real del PDF; todo lo inventado se marca como provisional.
