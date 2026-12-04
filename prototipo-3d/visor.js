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
// Cada corte es un modelo propio. Boxy fit es «Male oversized tshirt» de fashion3designn (CGTrader); Oversize y Crop top
// salen de él alargando o acortando el cuerpo, con las UV del patrón ajustadas (herramientas/preparar_camisetas_cgtrader.py).
// bytes: tamaño del archivo sin comprimir, para el % del aviso de carga (al cambiar un GLB, actualizarlo)
export const CUTS = {
  'Boxy fit': { file: 'camiseta-boxy.glb',     bytes: 1757448, hint: 'Ancha y corta, de caída recta y cuadrada.' },
  'Oversize': { file: 'camiseta-oversize.glb', bytes: 1757244, hint: 'Holgada y larga, con el hombro caído.' },
  'Crop top': { file: 'camiseta-croptop.glb',  bytes: 1757504, hint: 'Corta por encima de la cintura, con el ancho del boxy.' },
};
// Ficha de estampa: ancho real (cm), pieza, distancia del borde de arriba a la costura del cuello en el centro (cm) y
// desplazamiento lateral (cm, + hacia la derecha de quien mira). Medidas provisionales, tomadas de los mockups y las fotos
// de la marca: pendiente del cliente confirmar las reales.
// sobreNegro: archivo sobre fondo negro; el negro se vuelve transparente al estampar
export const DISENOS = {
  destello: { name: 'Destello', grupo: 'drop', src: '../assets/marca/destello.jpg', sobreNegro: true, pieza: 'Frente', cm: 26, top: 8, corte: 'Crop top', colores: ['Negro', 'Gris'] },
  siluetas: { name: 'Siluetas', grupo: 'drop', src: '../assets/marca/siluetas.jpg', sobreNegro: true, pieza: 'Espalda', cm: 40, top: 12, corte: 'Boxy fit', colores: ['Negro', 'Gris'] },
  calor:    { name: 'Calor', grupo: 'drop', src: '../assets/marca/calor.jpg', sobreNegro: true, pieza: 'Frente', cm: 30, top: 12, corte: 'Oversize', colores: ['Negro', 'Gris'] },
  // Anónimo 26: estampa sacada del mockup de 388 px y ampliada 4× (Real-ESRGAN) y con «20» y «26» redibujados en Arial Bold (la IA los deformaba). Cambiar por el archivo original del cliente
  anonimo26: { name: 'Anónimo 26', grupo: 'drop', src: '../assets/marca/anonimo26.jpg', sobreNegro: true, pieza: 'Frente', cm: 34, top: 9, corte: 'Boxy fit', colores: ['Negro', 'Gris'] },
  eyes:       dtf('Eyes Vision', 'eyes', 9),
  hd:         dtf('Etiqueta HD', 'hd', 21.5),
  rosario:    dtf('Cruz rosario', 'rosario', 11.5),
  blancoRojo: dtf('Blanco y rojo', 'blancoRojo', 18),
  ornamental: dtf('Ornamental', 'ornamental', 10.5),
  valledupar: dtf('Made Different', 'valledupar', 30),
};
// Colección en DTF (PDF del cliente, ya con transparencia); cm = tamaño del PDF
function dtf(name, key, cm) {
  return { name, src: `disenos/${key}.webp`, thumb: `disenos/${key}-mini.webp`, pieza: 'Frente', cm, top: 8, colores: Object.keys(COLORS) };
}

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
  const viewSph = (view) => new THREE.Spherical().setFromVector3(new THREE.Vector3(0, -0.3, (view === 'front' ? 1 : -1) * fitDistance()).sub(TARGET));
  function resize() {
    const { clientWidth: w, clientHeight: h } = stage;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix(); invalidate();
    controls.minDistance = fitDistance() * 0.45; controls.maxDistance = fitDistance() * 1.6;
    if (embebido) {
      sphere.setFromVector3(camera.position.clone().sub(TARGET)); sphere.radius = fitDistance(); camera.position.setFromSpherical(sphere).add(TARGET);
      // solo gira alrededor: un dedo que baja la página no inclina la prenda antes de que el navegador tome el scroll
      controls.minPolarAngle = controls.maxPolarAngle = viewSph('front').phi;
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
    return { canvas: c, ctx: c.getContext('2d'), texture, material };
  }
  const PANEL = { Frente: panelTexture(), Espalda: panelTexture() };

  // Archivos de los diseños: uno por diseño, bajo demanda
  const artCache = {};
  function art(id) {
    return artCache[id] ??= new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = at(DISENOS[id].src); }).then(img => {
      if (!DISENOS[id].sobreNegro) return img;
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
      return c;
    }).then((x) => { artesListos.add(id); return x; }, (e) => { delete artCache[id]; throw e; });
  }

  let panels = [];
  function paint(image) {
    const d = DISENOS[state.diseno];
    state.printed = null;
    for (const mesh of panels) {
      const info = mesh.userData.uv, { ctx, texture } = PANEL[mesh.name];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = COLORS[state.color]; ctx.fillRect(0, 0, TEX, TEX);
      if (image && d.pieza === mesh.name) {
        const aspect = (image.naturalWidth || image.width) / (image.naturalHeight || image.height);
        const { w, h } = printSize(d, info, aspect);
        // de UV a píxeles del lienzo (el rango UV de la pieza ocupa el lienzo entero)
        const kx = TEX / info.ur, ky = TEX / info.vr, { s, down, right, neckUV } = info;
        const cx = (d.x || 0) / 100, top = d.top / 100;
        const u0 = neckUV.x + (down.x * top + right.x * (cx - w / 2)) / s, v0 = neckUV.y + (down.y * top + right.y * (cx - w / 2)) / s;
        // el cuadrado unidad de la imagen va a la esquina de arriba a la izquierda con los ejes «derecha» y «abajo»
        ctx.setTransform(right.x * w / s * kx, right.y * w / s * ky, down.x * h / s * kx, down.y * h / s * ky, (u0 - info.umin) * kx, (v0 - info.vmin) * ky);
        ctx.drawImage(image, 0, 0, 1, 1);
        state.printed = { w, h };
      }
      texture.repeat.set(1 / info.ur, 1 / info.vr); texture.offset.set(-info.umin / info.ur, -info.vmin / info.vr);
      texture.needsUpdate = true;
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
    fabric.color.set(COLORS[state.color]); tintInner();
    if (shirt.children[0] !== model) {
      shirt.clear(); shirt.add(model);
      panels = []; model.traverse(o => { if (o.userData.uv) panels.push(o); });
      console.assert(panels.length === 2, 'el modelo debe tener las piezas Frente y Espalda');
    }
    paint(image);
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

  return { state, start, set, goView, turn, present, spin, run, loadCut, renderer, controls, PANEL, get panels() { return panels; } };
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
// Tamaño impreso: el de la ficha, reducido si en ese corte no cabe entre el cuello y el bajo (3 cm de margen)
function printSize(d, info, aspect) {
  let w = d.cm / 100, h = w / aspect;
  const room = info.hem - d.top / 100 - 0.03;
  if (h > room) { w *= room / h; h = room; }
  return { w, h };
}
