# INBOUND STUDIO — web

Web de INBOUND, marca de streetwear *heavyweight oversize* (boxy fit, algodón 310+ GSM).
Página estática en un solo `index.html`, sin dependencias ni paso de compilación.

## Ver la web

Abre `index.html` en el navegador (doble clic). Para probarla en el móvil dentro de la misma red:

```bash
python -m http.server 8080
```

y entra a `http://<IP-de-tu-PC>:8080` desde el teléfono.

## Estructura

```
index.html          Página completa (HTML + CSS + JS en línea)
DESIGN.md           Sistema de diseño: paleta, tipografía, componentes y reglas
carrito.js          Carrito compartido por la portada y el estudio 3D
assets/             Fotos de la marca (assets/ig/, de su Instagram), diseños y logo (logo-inbound.svg)
prototipo-3d/       Estudio 3D (ver abajo)
```

## Estudio 3D (`prototipo-3d/`)

Vista previa de la prenda real: el cliente elige un diseño de la marca, el corte y el color, y ve en 3D cómo queda
antes de pedirlo. No edita el diseño: la estampa sale con su tamaño y su posición de producción. Necesita servirse por
HTTP (ver abajo): con doble clic (`file://`) el navegador bloquea los módulos locales de three.js.

- **Cortes:** Boxy fit, Oversize y Crop top, cada uno con su propio modelo 3D, y los colores de cada diseño.
- **Diseños:** Drop 001 (Destello, Siluetas, Calor) . La colección DTF del cliente está guardada fuera del sitio hasta que esté en catálogo (04-12).
  Cada uno tiene una ficha de estampa en `DISENOS`: pieza, ancho en cm y distancia al cuello (provisionales hasta tener las
  medidas reales del cliente). Si en un corte no cabe entre el cuello y el bajo, se reduce.
- **Estampa por UV:** el diseño se pinta sobre el patrón (las UV de CLO) en una textura de cada pieza, así que cae con la
  tela como una estampa real. Antes se proyectaba de frente y se estiraba en los costados.
- **Pedido:** talla, cantidad y «Añadir al carrito» (`carrito.js`, compartido con la portada). `?diseno=siluetas&corte=Oversize`
  abre el estudio con ese diseño y ese corte.

Tecnología: [three.js](https://threejs.org) 0.186.1 (MIT), copia local en `prototipo-3d/vendor/three/` (sin CDN ni compilación). Licencias en `LICENSES.md`.

**Modelo 3D:** [«Male oversized tshirt»](https://www.cgtrader.com/free-3d-models/character/clothing/male-oversized-tshirt) (Boxy fit),
de fashion3designn en CGTrader, Royalty Free License (no AI): uso personal y comercial. Oversize y Crop top salen de él: el
cuerpo se alarga (+10 cm) o se acorta (bajo a 54 cm del cuello) por debajo de la sisa, y las UV del patrón se mueven igual
para que la estampa no se estire. Se adaptan con `herramientas/preparar_camisetas_cgtrader.py` (Blender 5): capa exterior de
cada pieza, sin pespuntes, centrado y reducido a ~25 mil caras por corte (`camiseta-boxy.glb`, `camiseta-oversize.glb`,
`camiseta-croptop.glb`). Cada modelo se descarga al elegir su corte. Los FBX originales no están en el repositorio.

**Limitaciones:** el modelo es genérico; para la versión comercial conviene encargar modelos con los patrones reales de
INBOUND (CLO3D / Marvelous Designer).

## Carrito (`carrito.js`)

Sin servidor ni pagos. Guarda las líneas (diseño, corte, color, talla, cantidad) en `localStorage` y envía el pedido como
mensaje por WhatsApp (`wa.me`, cuando el cliente dé el número: constante `WHATSAPP`) o por Instagram (lo copia y abre el chat).
El precio y la entrega se confirman por chat.

## Secciones

1. **Hero:** Heavyweight Oversize Culture.
2. **Manifiesto:** «Entra Impacta Trasciende», sin punto, con un díptico de fotos de espalda.
3. **Drop 001:** prendas en stock, con «Añadir al carrito» y «Verla en 3D».
4. **Estudio 3D:** acceso al estudio.
5. **Tu estilo, nuestra esencia:** las tres líneas.
6. **Cierre:** réplica de la página 10 del PDF de marca.

## Tipografías

- [Archivo](https://fonts.google.com/specimen/Archivo), [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) y [Martian Mono](https://fonts.google.com/specimen/Martian+Mono), servidas desde `assets/fuentes/` (licencia SIL OFL; sin peticiones a Google).

## Pendiente

- Precios del Drop 001 y número de WhatsApp (por ahora los pedidos van por Instagram).
- Logo oficial en vector (el actual es Unbounded 900 contorneado, lo más cercano al cartel y las prendas).
- Año de fundación: la foto del hero dice 2024 y la web 2025.
- Modelo 3D con los patrones reales de la marca (CLO3D / Marvelous) y medidas reales de cada estampa.

## Derechos

La marca INBOUND, el logo y todas las imágenes de `assets/` son © INBOUND STUDIO.
Este repositorio es público solo para consulta: no se concede licencia para reutilizar la marca ni las imágenes.
