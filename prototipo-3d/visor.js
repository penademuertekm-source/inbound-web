// Visor 3D de INBOUND: escena, un modelo por corte y estampa pintada en las UV del patrón. Lo usan el estudio
// (prototipo-3d/index.html) y el estudio abierto de la portada (index.html). Con `embebido` (portada): sin zoom (la rueda
// y el pellizco siguen moviendo la página), touch-action pan-y (el dedo en vertical baja la página), solo giro horizontal
// y encuadre algo más cerrado. El bucle se puede pausar (run) cuando la sección sale de pantalla.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { crearCarga } from './carga.js';

const DIR = new URL('./', import.meta.url);   // las rutas de los datos son relativas a prototipo-3d/, se cargue desde donde se cargue
const at = (p) => new URL(p, DIR).href;

// ---------- Datos ----------
export const COLORS = { Negro: '#080808', Blanco: '#FFFFFF', Gris: '#858585', Beige: '#D6D0C5' };
// Color que se pinta en el 3D. La luz del estudio aclara los tonos medios (el gris #858585 salía en el pecho como #C0C0C0),
// así que gris y beige van más oscuros para que el pecho de frente mida lo que la muestra. Medido con capturas: si cambia
// la luz, hay que volver a medir. Negro y blanco quedan igual (el negro ya lo aclara el brillo de la tela, a propósito)
const TELA = { ...COLORS, Gris: '#5A5A5A', Beige: '#959189' };
// Cada corte es un modelo propio. Boxy fit es «Male oversized tshirt» de fashion3designn (CGTrader); Oversize y Crop top
// salen de él alargando o acortando el cuerpo, con las UV del patrón ajustadas (herramientas/preparar_camisetas_cgtrader.py).
// bytes: tamaño del archivo sin comprimir, para el % del aviso de carga (al cambiar un GLB, actualizarlo)
export const CUTS = {
  // Boxy fit oculto (04-12): aún no lo venden. Para volver: 'Boxy fit': { file: 'camiseta-boxy.glb', bytes: 1757448, hint: 'Ancha y corta, de caída recta y cuadrada.' }
  'Oversize': { file: 'camiseta-oversize.glb', bytes: 1757244, hint: 'Holgada y larga, con el hombro caído.' },
  'Crop top': { file: 'camiseta-croptop.glb',  bytes: 1757504, hint: 'Corta por encima de la cintura, ancha y de caída recta.' },
};
// Ficha de estampa: ancho real (cm), pieza, distancia del borde de arriba a la costura del cuello en el centro (cm) y
// desplazamiento lateral (cm, + hacia la derecha de quien mira). Medidas provisionales, tomadas de los mockups y las fotos
// de la marca: pendiente del cliente confirmar las reales.
// sobreNegro: archivo sobre fondo negro; el negro se vuelve transparente al estampar
// enClara: qué se estampa sobre tela que no es negra, para que no se pierda. 'negro' = la misma pantalla con tinta negra
// (dibujo de línea); 'bloque' = el archivo entero con su fondo negro (una foto de luz sobre negro en tinta negra queda
// en negativo y su lado en sombra desaparece en la tela)
// (propuesta para el cliente: ver PENDIENTES-CLIENTE.md)
export const DISENOS = {
  destello: { name: 'Destello', grupo: 'drop', src: '../assets/marca/destello.jpg', sobreNegro: true, enClara: 'negro', pieza: 'Frente', cm: 37, top: 10, corte: 'Crop top', colores: ['Negro'] },
  // Siluetas: espalda con las dos figuras y la etiqueta encima; INBOUND con brillo en el pecho, a la izquierda de quien la lleva
  siluetas: { name: 'Siluetas', grupo: 'drop', src: '../assets/marca/siluetas.jpg', sobreNegro: true, pieza: 'Espalda', cm: 54, top: 7.5, bajo: 1, corte: 'Oversize', colores: ['Negro'],
    extras: [
      { src: '../assets/marca/siluetas-etiqueta.png', pieza: 'Espalda', cm: 6.5, top: 6.5 },
      { src: '../assets/marca/siluetas-frente.jpg', sobreNegro: true, pieza: 'Frente', cm: 9, top: 11, x: 7.5 },
    ] },
  // Calor: la figura del mockup del cliente (5.jpg) con la composición de la foto del producto (9.jpg, 04-12),
  // armada con calor.jpg; textos y ® redibujados en Poppins como en la foto del producto (INBOUND y STUDIOS a los lados, a la
  // altura del cuello). Tamaño y altura de las fotos de la marca (hero-noche, retrato-color): grande, con la ® cerca del cuello
  calor:    { name: 'Calor', grupo: 'drop', src: '../assets/marca/calor-estampa.jpg', sobreNegro: true, pieza: 'Frente', cm: 46, top: 16.7, corte: 'Oversize', colores: ['Negro'] },
  // Colección DTF quitada el 04-12 hasta que esté en catálogo: ver _respaldos/coleccion/LEEME.md
};

// canvas: el lienzo WebGL; su padre fija el tamaño. Lanza si no hay WebGL (quien llama deja la foto fija).
export function crearVisor(canvas, { embebido = false } = {}) {
  const stage = canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  const coarse = matchMedia('(pointer: coarse)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2)); // móvil: 1.5 basta y ahorra GPU/batería
  renderer.toneMapping = THREE.NeutralToneMapping; // respeta el color real de la prenda (pensado para e-commerce)
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#EEEBE6');
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight('#ffffff', 0.75); key.position.set(1.2, 1.6, 2.2); scene.add(key);
  const rim = new THREE.DirectionalLight('#ffffff', 0.6); rim.position.set(-1.5, 1, -2); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 30);
  const TARGET = new THREE.Vector3(0, -0.37, 0);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(TARGET); controls.enableDamping = true; controls.enablePan = false;
  controls.minPolarAngle = Math.PI * 0.2; controls.maxPolarAngle = Math.PI * 0.8;
  if (embebido) {
    controls.enableZoom = false;            // con zoom, la rueda sobre la prenda bloquea el scroll de la página
    canvas.style.touchAction = 'pan-y';     // OrbitControls pone 'none': así un dedo en vertical sigue bajando la página
  }

  const shirt = new THREE.Group(); scene.add(shirt);
  const carga = crearCarga(stage);
  const cortesListos = new Set(), artesListos = new Set(), avance = {};   // avance: fracción descargada de cada corte (null si no se sabe)
  const fabric = new THREE.MeshPhysicalMaterial({ color: COLORS.Negro, roughness: 0.9, sheen: 1, sheenRoughness: 0.8, sheenColor: new THREE.Color(0x262626) });
  // Interior de la prenda (cara de atrás de cada pieza): mismo tejido en sombra. Con un solo material de doble cara,
  // three.js iluminaba el interior como el exterior y, al mirar dentro de una manga o del cuello, parecía un hueco claro.
  // Lleva el mismo brillo de tela (sin él, el interior de una prenda oscura era un negro plano, como una tapa) y cede
  // la profundidad ante la cara exterior donde dos piezas se solapan (si no, asomaba en las costuras como puntos oscuros)
  const fabricInner = fabric.clone();
  Object.assign(fabricInner, { side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 4 });
  const tintInner = () => { fabricInner.color.copy(fabric.color).multiplyScalar(0.6); fabricInner.sheenColor.copy(fabric.sheenColor).multiplyScalar(0.6); };
  tintInner();

  // Render bajo demanda: solo se dibuja cuando algo cambió (cámara, diseño, color, corte)
  let dirty = true;
  const invalidate = () => { dirty = true; };
  const state = { diseno: 'calor', cut: 'Oversize', color: 'Negro', view: 'front', printed: null };

  // Encuadre: una caja de 1 × 0,9 m (estudio) o 0,8 × 0,9 m (portada: en el celular la prenda sale un 25 % más grande).
  // La foto fija de la portada tiene la proporción de esa caja (8:9) y va en «contain»: mide igual que el 3D en cualquier pantalla
  const halfW = embebido ? 0.4 : 0.5;
  function fitDistance() {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(0.45 / t, halfW / (t * camera.aspect)) * 1.05;
  }
  const sphere = new THREE.Spherical();
  const CERCA = 0.55;   // «Acercar» de la portada: la cámara a 55 % del encuadre, la estampa llena el lienzo
  const viewSph = (view) => new THREE.Spherical().setFromVector3(new THREE.Vector3(0, -0.3, (view === 'front' ? 1 : -1) * fitDistance() * (state.cerca ? CERCA : 1)).sub(TARGET));
  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix(); invalidate();
    controls.minDistance = fitDistance() * 0.45; controls.maxDistance = fitDistance() * 1.6;
    if (embebido) {
      sphere.setFromVector3(camera.position.clone().sub(TARGET)); sphere.radius = viewSph('front').radius; camera.position.setFromSpherical(sphere).add(TARGET);
      // solo gira alrededor: un dedo que baja la página no inclina la prenda antes de que el navegador tome el scroll
      controls.minPolarAngle = controls.maxPolarAngle = viewSph('front').phi;
      // escritorio (manda el alto): el cuadro baja 3,5 cm para que la cota del ancho de la oversize XL quepa bajo el ruedo
      // sin achicar la prenda; en el celular (manda el ancho) ya sobra alto abajo
      if (0.45 >= halfW / camera.aspect) camera.setViewOffset(w, h, 0, h * 0.035 / (2 * 0.45 * 1.05), w, h); else camera.clearViewOffset();
    }
  }
  camera.position.set(0, -0.3, 1);
  new ResizeObserver(resize).observe(stage);
  resize();

  // ---------- Cámara ----------
  // Giro en coordenadas esféricas alrededor de la prenda: ángulo horizontal, altura y distancia se interpolan por separado
  // (en línea recta la cámara se acercaba a mitad de giro y la prenda "se inflaba")
  let tween = null;
  controls.addEventListener('start', () => { tween = null; });   // si agarran la prenda a mitad del giro, mandan ellos
  // al soltar tras arrastrar, la vista es la del lado que más se ve (el botón Frente/Espalda pulsado no miente)
  controls.addEventListener('end', () => { state.view = Math.abs(controls.getAzimuthalAngle()) < Math.PI / 2 ? 'front' : 'back'; canvas.dispatchEvent(new Event('vista')); });
  function tweenTo(to, dur) {
    if (reduce) { camera.position.setFromSpherical(to).add(TARGET); invalidate(); return; }
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET));
    // giro por el camino más corto; si está justo enfrente (180°), siempre hacia el mismo lado
    let d = Math.atan2(Math.sin(to.theta - from.theta), Math.cos(to.theta - from.theta));
    if (Math.abs(Math.abs(d) - Math.PI) < 1e-3) d = Math.PI;
    tween = { from, d, to, t0: performance.now(), dur: dur || Math.max(250, 800 * Math.abs(d) / Math.PI) };
  }
  function goView(view) { state.view = view; tweenTo(viewSph(view)); }
  // acerca o aleja sin girar: solo cambia la distancia (sin rueda ni pellizco, que en la portada le quitarían el scroll a la página)
  function acercar(on) { state.cerca = on; const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET)); s.radius = viewSph('front').radius; tweenTo(s, 450); }
  function turn(rad) { const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET)); s.theta += rad; tweenTo(s); }
  // Presentación: un vaivén de 40° que vuelve al mismo encuadre (el de la foto fija); dice «esto gira» sin girar sin fin
  function present() {
    if (reduce || tween) return;
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(TARGET));
    tween = { from, to: from.clone(), d: 0.7, t0: performance.now(), dur: 1600, swing: true };
  }
  const easeInOut = k => k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  function loop(now) {
    if (tween) {
      dirty = true;
      const k = Math.min(1, (now - tween.t0) / tween.dur), e = tween.swing ? (1 - Math.cos(2 * Math.PI * k)) / 2 : easeInOut(k), { from, to } = tween;
      sphere.set(from.radius + (to.radius - from.radius) * e, from.phi + (to.phi - from.phi) * e, from.theta + tween.d * e);
      camera.position.setFromSpherical(sphere).add(TARGET);
      controls.target.copy(TARGET);
      if (k === 1) tween = null;
    }
    if (controls.update()) dirty = true;   // true mientras la cámara se mueve (incluida la inercia y el giro automático)
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  }
  // Bucle: solo mientras la sección está cerca de la pantalla. Parado no hay ni requestAnimationFrame.
  const run = (on) => { renderer.setAnimationLoop(on ? loop : null); if (on) invalidate(); };
  run(true);

  // ---------- Estampa sobre el patrón (UV) ----------
  // Antes el diseño se proyectaba de frente (DecalGeometry), como una diapositiva: se estiraba donde la tela gira hacia el
  // costado y no seguía los pliegues. Una estampa real se imprime plana sobre la pieza de tela y luego cae con ella.
  // Los modelos de CLO traen las UV del patrón real (densidad uniforme), así que el diseño se pinta en esas UV, a su
  // tamaño en cm, en una textura por pieza (Frente y Espalda): se deforma solo como se deformaría la tela.
  const TEX = coarse ? 1024 : 2048;
  function panelTexture() {
    const c = document.createElement('canvas'); c.width = c.height = TEX;
    const texture = new THREE.CanvasTexture(c);
    // flipY falso como las texturas de glTF: v = 0 es la fila de arriba del lienzo
    Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, flipY: false, anisotropy: renderer.capabilities.getMaxAnisotropy() });
    const material = fabric.clone(); material.color.set('#ffffff'); material.map = texture;   // el color de la tela va pintado en el lienzo
    // copia de lo que había, para la transición al estampar un diseño nuevo (ver «Estampar»)
    const viejo = document.createElement('canvas'); viejo.width = viejo.height = TEX;
    const texViejo = new THREE.CanvasTexture(viejo);
    Object.assign(texViejo, { colorSpace: THREE.SRGBColorSpace, flipY: false });
    const u = { mapViejo: { value: texViejo }, uModo: { value: 0 }, uAvance: { value: 0 }, uFuerza: { value: 0 },
      uCuello: { value: new THREE.Vector2() }, uInvA: { value: new THREE.Vector2() }, uInvB: { value: new THREE.Vector2() }, uCaja: { value: new THREE.Vector4() } };
    material.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\n' + ESTAMPAR_DECL)
        .replace('#include <map_fragment>', ESTAMPAR_MAP)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, 0.32, liso );');
    };
    material.customProgramCacheKey = () => 'estampar';
    return { canvas: c, ctx: c.getContext('2d'), texture, material, viejo, texViejo, u };
  }
  const PANEL = { Frente: panelTexture(), Espalda: panelTexture() };

  // Archivos de los diseños: uno por diseño, bajo demanda
  // extras: otras estampas del mismo diseño (otra pieza, una etiqueta); llegan pegadas a la principal en .extras
  const artCache = {};
  function art(id) {
    const d = DISENOS[id];
    return artCache[id] ??= Promise.all([archivo(d), ...(d.extras || []).map(archivo)]).then(([img, ...extras]) => {
      img.extras = extras.map((e, i) => ({ ...d.extras[i], img: e }));
      artesListos.add(id);
      return img;
    }, (e) => { delete artCache[id]; throw e; });
  }
  function archivo(ficha) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = at(ficha.src); }).then(img => {
      if (!ficha.sobreNegro) return img;
      // clave de luminancia: alfa = canal más brillante; se despremultiplica para conservar el color
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const a = Math.max(p[i], p[i + 1], p[i + 2]);
        if (a < 10) { p[i + 3] = 0; continue; }
        const k = 255 / a; p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; p[i + 3] = a;
      }
      ctx.putImageData(d, 0, 0);
      c.original = img;   // con su fondo negro, para 'bloque'
      return c;
    });
  }

  // La misma pantalla con tinta negra. El alfa del archivo tiene medias tintas (48 % en Anónimo 26) y ruido del JPG:
  // en negro sobre tela clara quedaban como un velo gris que lavaba el diseño. Una pantalla real no deja pasar media
  // tinta (pasa o no pasa), así que el alfa se endurece: bajo 40 no hay tinta, sobre 140 es tinta llena.
  const negras = new WeakMap();
  function enNegro(img) {
    if (!negras.has(img)) {
      const c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height;
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height), p = d.data;
      for (let i = 0; i < p.length; i += 4) {
        const t = Math.min(1, Math.max(0, (p[i + 3] - 40) / 100));
        p[i] = p[i + 1] = p[i + 2] = 8; p[i + 3] = 255 * t * t * (3 - 2 * t);
      }
      ctx.putImageData(d, 0, 0);
      negras.set(img, c);
    }
    return negras.get(img);
  }

  let panels = [];
  // ---------- Estampar: un diseño nuevo entra con una pasada de racleta ----------
  // La transición va en el sombreador de la pieza: lleva la textura nueva y una copia de la anterior, y cada cuadro solo
  // cambia un número (el avance). La primera versión repintaba el lienzo de 2048 px en cada cuadro (16 MB a la GPU) y
  // daba tirones. Se mide en metros desde el cuello del patrón: a = hacia abajo, b = hacia la derecha de quien mira.
  // Serigrafía, 0,5 s: una hoja baja y deja la estampa nueva detrás, con borde suave; la tinta fresca brilla un momento y
  // luego queda mate. (Se probó también una prensa de DTF con film que se despega; se eligió la racleta.)
  let anim = 0;
  const cajas = {};   // por pieza: la última estampa { a0, a1, b0, b1 } (metros), para que la hoja también borre la vieja
  // dibuja una estampa (ficha e: cm, top, x) en el lienzo de su pieza; devuelve su caja en metros desde el cuello
  function estampar(ctx, info, e, image) {
    const aspect = (image.naturalWidth || image.width) / (image.naturalHeight || image.height);
    const { w, h, top } = printSize(e, info, aspect);
    // de UV a píxeles del lienzo (el rango UV de la pieza ocupa el lienzo entero)
    const kx = TEX / info.ur, ky = TEX / info.vr, { s, down, right, neckUV } = info;
    const cx = (e.x || 0) / 100;
    const u0 = neckUV.x + (down.x * top + right.x * (cx - w / 2)) / s, v0 = neckUV.y + (down.y * top + right.y * (cx - w / 2)) / s;
    // el cuadrado unidad de la imagen va a la esquina de arriba a la izquierda con los ejes «derecha» y «abajo»
    ctx.setTransform(right.x * w / s * kx, right.y * w / s * ky, down.x * h / s * kx, down.y * h / s * ky, (u0 - info.umin) * kx, (v0 - info.vmin) * ky);
    ctx.drawImage(image, 0, 0, 1, 1);
    return { w, h, a0: top, a1: top + h, b0: cx - w / 2, b1: cx + w / 2 };
  }
  const unir = (p, q) => p ? { a0: Math.min(p.a0, q.a0), a1: Math.max(p.a1, q.a1), b0: Math.min(p.b0, q.b0), b1: Math.max(p.b1, q.b1) } : q;
  function paint(image, animar = false, limpio = false, extras = []) {
    const d = DISENOS[state.diseno];
    state.printed = null;
    cancelAnimationFrame(anim);
    let anima = null;
    for (const mesh of panels) {
      const info = mesh.userData.uv, P = PANEL[mesh.name], { ctx, texture } = P;
      const recibe = animar && image && d.pieza === mesh.name;
      P.u.uModo.value = 0;
      if (recibe) {   // lo que había (o la tela lisa) pasa a la copia
        const v = P.viejo.getContext('2d');
        if (limpio) { v.fillStyle = TELA[state.color]; v.fillRect(0, 0, TEX, TEX); } else v.drawImage(P.canvas, 0, 0);
        P.texViejo.needsUpdate = true;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = TELA[state.color]; ctx.fillRect(0, 0, TEX, TEX);
      const antes = limpio ? null : cajas[mesh.name];
      cajas[mesh.name] = null;
      if (image && d.pieza === mesh.name) {
        const { w, h, ...principal } = estampar(ctx, info, d, image);
        state.printed = { w, h, top: principal.a0 };   // top: la altura real, si en ese corte subió
        // la hoja de la racleta pasa también por las extras de esta pieza (la etiqueta), para que no aparezcan de golpe
        const caja = extras.filter(e => e.pieza === mesh.name).reduce((c, e) => unir(c, estampar(ctx, info, e, e.img)), principal);
        cajas[mesh.name] = caja;
        if (recibe) {
          const { s, down, right, neckUV } = info;
          // de coordenadas de textura (0–1 sobre el lienzo) a metros: inversa de la matriz [abajo | derecha] por metro
          const ab = [down.x / s / info.ur, down.y / s / info.vr], de = [right.x / s / info.ur, right.y / s / info.vr];
          const det = ab[0] * de[1] - de[0] * ab[1];
          P.u.uCuello.value.set((neckUV.x - info.umin) / info.ur, (neckUV.y - info.vmin) / info.vr);
          P.u.uInvA.value.set(de[1] / det, -de[0] / det);
          P.u.uInvB.value.set(-ab[1] / det, ab[0] / det);
          // la hoja recorre la estampa nueva y la vieja
          const z = unir(antes, caja);
          P.u.uCaja.value.set(z.a0, z.a1, z.b0, z.b1);
          anima = { u: P.u, z };
        }
      } else if (image) for (const e of extras) if (e.pieza === mesh.name) cajas[mesh.name] = unir(cajas[mesh.name], estampar(ctx, info, e, e.img));
      texture.repeat.set(1 / info.ur, 1 / info.vr); texture.offset.set(-info.umin / info.ur, -info.vmin / info.vr);
      P.texViejo.repeat.copy(texture.repeat); P.texViejo.offset.copy(texture.offset);
      texture.needsUpdate = true;
    }
    if (anima) {
      const { u, z } = anima, dur = 500;
      // si la cámara está girando hacia la otra cara, la estampa espera a que llegue
      const t0 = performance.now() + (tween ? Math.max(0, tween.t0 + tween.dur - performance.now()) : 0);
      u.uModo.value = 1;
      const paso = (now) => {
        const k = Math.min(1, Math.max(0, (now - t0) / dur));
        const e = (1 - Math.cos(Math.PI * k)) / 2;   // arranca y frena como una pasada a mano
        u.uAvance.value = z.a0 - 0.04 + (z.a1 - z.a0 + 0.08) * e;
        u.uFuerza.value = Math.min(1, (1 - k) / 0.2);
        invalidate();
        if (k < 1) anim = requestAnimationFrame(paso); else u.uModo.value = 0;
      };
      paso(performance.now());
    }
    invalidate();
  }

  // ---------- Un modelo por corte, descargado una vez ----------
  const cutCache = {}, gltf = new GLTFLoader();
  function loadCut(cut) {
    return cutCache[cut] ??= new Promise((res, rej) => gltf.load(at(CUTS[cut].file), (g) => {
      const meshes = []; g.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
      for (const o of meshes) {
        const isPanel = o.name === 'Frente' || o.name === 'Espalda';
        if (isPanel) o.userData.uv = uvInfo(o);
        o.material = isPanel ? PANEL[o.name].material : fabric;
        o.add(new THREE.Mesh(o.geometry, fabricInner));   // interior en sombra, sin estampa
      }
      cortesListos.add(cut);
      res(g.scene);
    }, (e) => {
      // Firebase sirve el GLB comprimido: el tamaño anunciado es el comprimido y lo recibido se cuenta ya descomprimido
      // (llegaba a 100 % con un cuarto por bajar). Se divide por el tamaño real del archivo
      avance[cut] = Math.min(1, e.loaded / CUTS[cut].bytes);
      if (cut === state.cut) carga.progreso(avance[cut]);
    }, rej)).catch((e) => { delete cutCache[cut]; throw e; });   // un fallo de red no queda guardado
  }

  // Cambia diseño, corte y/o color. Devuelve el tamaño impreso { w, h } en metros, null si falló la imagen,
  // o undefined si otra llamada la adelantó. Rechaza si no se pudo cargar el modelo.
  let req = 0;
  async function set(next = {}, primera = false) {
    const r = ++req;
    const nuevoDiseno = next.diseno && next.diseno !== state.diseno;
    Object.assign(state, next);
    const d = DISENOS[state.diseno];
    if (!d.colores.includes(state.color)) state.color = d.colores[0];
    if (nuevoDiseno) goView(d.pieza === 'Frente' ? 'front' : 'back');
    // aviso de carga: solo si falta descargar algo, y a la vista solo si tarda más de 150 ms
    const faltaCorte = !cortesListos.has(state.cut);
    if (faltaCorte || !artesListos.has(state.diseno))
      carga.esperar(primera ? 'Cargando la camiseta en 3D' : faltaCorte ? `Cargando el corte ${state.cut}` : `Cargando el diseño ${d.name}`,
        { tras: primera ? 0 : 150, p: faltaCorte ? avance[state.cut] ?? null : null, atenuar: shirt.children.length > 0 });
    let model, image;
    try { [model, image] = await Promise.all([loadCut(state.cut), art(state.diseno).catch(() => null)]); }
    catch (e) { if (r !== req) return undefined; carga.fin(true); throw e; }   // el fallo de un pedido ya adelantado no le toca a nadie
    if (r !== req) return undefined;
    carga.fin();
    const modeloNuevo = shirt.children[0] !== model, colorNuevo = '#' + fabric.color.getHexString() !== TELA[state.color].toLowerCase();
    if (modeloNuevo) {
      shirt.clear(); shirt.add(model);
      panels = []; model.traverse(o => { if (o.userData.uv) panels.push(o); });
      console.assert(panels.length === 2, 'el modelo debe tener las piezas Frente y Espalda');
    }
    fabric.color.set(TELA[state.color]); tintInner();
    const clara = image && state.color !== 'Negro' && d.enClara;
    paint(clara === 'negro' ? enNegro(image) : clara === 'bloque' ? image.original : image, !reduce && nuevoDiseno && !primera, modeloNuevo || colorNuevo, image?.extras);
    return image ? state.printed : null;
  }
  // Primera vista sin animar: de frente o de espaldas según dónde va la estampa
  function start(next) {
    Object.assign(state, next);
    state.view = DISENOS[state.diseno].pieza === 'Frente' ? 'front' : 'back';
    camera.position.setFromSpherical(viewSph(state.view)).add(TARGET);
    return set({}, true);
  }
  const spin = (on) => { controls.autoRotate = on; controls.autoRotateSpeed = 4; };

  // scene, camera, shirt, invalidate y TARGET: para taller.js, que monta la mesa de corte, la racleta y las cotas encima
  return { state, start, set, goView, turn, acercar, fit: fitDistance, present, spin, run, loadCut, renderer, controls, PANEL, scene, camera, shirt, invalidate, TARGET, get panels() { return panels; } };
}

// ---------- Geometría del patrón ----------
// Rango UV, metros por unidad UV, centro del cuello en UV y direcciones «abajo» y «derecha de quien mira» en UV
function uvInfo(mesh) {
  const g = mesh.geometry, P = g.attributes.position, U = g.attributes.uv, n = P.count;
  console.assert(U, `la pieza ${mesh.name} necesita UV`);
  let umin = Infinity, umax = -Infinity, vmin = Infinity, vmax = -Infinity, neck = -1;
  for (let i = 0; i < n; i++) {
    const u = U.getX(i), v = U.getY(i);
    umin = Math.min(umin, u); umax = Math.max(umax, u); vmin = Math.min(vmin, v); vmax = Math.max(vmax, v);
    if (Math.abs(P.getX(i)) < 0.015 && (neck < 0 || P.getY(i) > P.getY(neck))) neck = i;
  }
  // metros por unidad UV: mediana de (largo 3D / largo UV) de las aristas
  const idx = g.index, r = [], a = new THREE.Vector3(), b = new THREE.Vector3();
  const tri = idx ? idx.count / 3 : n / 3, step = Math.max(1, Math.floor(tri / 3000));
  for (let t = 0; t < tri; t += step) for (let e = 0; e < 3; e++) {
    const i = idx ? idx.getX(t * 3 + e) : t * 3 + e, j = idx ? idx.getX(t * 3 + (e + 1) % 3) : t * 3 + (e + 1) % 3;
    const du = Math.hypot(U.getX(i) - U.getX(j), U.getY(i) - U.getY(j));
    if (du > 1e-7) r.push(a.fromBufferAttribute(P, i).distanceTo(b.fromBufferAttribute(P, j)) / du);
  }
  r.sort((x, y) => x - y);
  const s = r[r.length >> 1];
  // orientación: mínimos cuadrados x ≈ ax·u + bx·v + cx, y ≈ ay·u + by·v + cy en la zona central de la pieza
  const yNeck = P.getY(neck), M = [0, 0, 0, 0, 0, 0, 0, 0, 0], X = [0, 0, 0], Y = [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i);
    if (Math.abs(x) > 0.15 || y > yNeck - 0.05 || y < yNeck - 0.4) continue;
    const row = [U.getX(i), U.getY(i), 1];
    for (let p = 0; p < 3; p++) { X[p] += row[p] * x; Y[p] += row[p] * y; for (let k = 0; k < 3; k++) M[p * 3 + k] += row[p] * row[k]; }
  }
  const [ax, bx] = solve3(M, X), [ay, by] = solve3(M, Y);
  const det = ax * by - bx * ay;                       // inversa de J = [[ax, bx], [ay, by]]: de (x, y) a (u, v)
  const toUV = (x, y) => new THREE.Vector2((by * x - bx * y) / det, (-ay * x + ax * y) / det).normalize();
  const side = mesh.name === 'Frente' ? 1 : -1;       // desde atrás, la derecha de quien mira es -x
  // El vértice del cuello cae hasta 1,5 cm fuera del centro (en el escote en U del frente gana el más alto, a un lado,
  // y con más polígonos casi siempre hay uno en el borde de la ventana): se corre en el patrón hasta x = 0 para que la
  // estampa quede centrada
  const down = toUV(0, -1), right = toUV(side, 0);
  const neckUV = new THREE.Vector2(U.getX(neck), U.getY(neck)).addScaledVector(toUV(1, 0), -P.getX(neck) / s);
  // largo de la pieza desde el cuello hasta el bajo, en metros
  let hem = 0;
  for (let i = 0; i < n; i++) hem = Math.max(hem, ((U.getX(i) - neckUV.x) * down.x + (U.getY(i) - neckUV.y) * down.y) * s);
  return { umin, vmin, ur: umax - umin, vr: vmax - vmin, s, neckUV, down, right, hem };
}
function solve3(M, v) {   // Cramer 3×3
  const d = (m) => m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
  const D = d(M);
  return [0, 1, 2].map(c => d(M.map((x, i) => (i % 3 === c ? v[Math.floor(i / 3)] : x))) / D);
}
// Tamaño y altura impresos: los de la ficha. Si en ese corte no cabe entre el cuello y el bajo (3 cm de margen, o bajo: cm),
// primero sube, como haría el taller con la misma pantalla, hasta TOPE, la altura normal de una estampa de pecho; solo si
// aun así no cabe, se achica. Los tres cortes tienen el mismo ancho: achicar de entrada dejaba Calor en 19 cm en el crop top
const TOPE = 0.075;
function printSize(d, info, aspect) {
  let w = d.cm / 100, h = w / aspect, top = d.top / 100;
  const fondo = info.hem - (d.bajo ?? 3) / 100;
  if (top + h > fondo) top = Math.max(Math.min(top, TOPE), fondo - h);
  if (top + h > fondo) { h = fondo - top; w = h * aspect; }
  return { w, h, top };
}

// ---------- Sombreador de «Estampar» ----------
const ESTAMPAR_DECL = `
uniform sampler2D mapViejo;
uniform float uModo, uAvance, uFuerza;
uniform vec2 uCuello, uInvA, uInvB;
uniform vec4 uCaja;`;
const ESTAMPAR_MAP = `
float brillo = 0.0, liso = 0.0;
#ifdef USE_MAP
  vec4 texN = texture2D( map, vMapUv );
  if ( uModo > 0.5 ) {
    vec4 texV = texture2D( mapViejo, vMapUv );
    vec2 q = vMapUv - uCuello;
    float a = dot( uInvA, q ), b = dot( uInvB, q );
    float ancho = 1.0 - smoothstep( 0.03, 0.07, max( uCaja.z - b, b - uCaja.w ) );
    float d = a - uAvance;
    float k = 1.0 - smoothstep( -0.03, 0.0, d );
    texN = mix( texV, texN, k );
    brillo = exp( -d * d / 0.00008 ) * ancho * uFuerza;
    liso = k * smoothstep( -0.12, 0.0, d ) * ancho * uFuerza;
  }
  diffuseColor *= texN;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), 0.22 * brillo );
#endif`;
