// El taller del Estudio 3D: monta sobre el visor una mesa de corte oscura con cuadrícula en cm, un foco sobre la prenda,
// el cambio de corte con la racleta (sale una prenda, entra la otra), la talla y la cota del largo.
// Lo cargan la portada (visor en window.__estudio, modo embebido) y el estudio completo (window.__inbound).
// Lo que es solo de la portada (medidas, foto con modelo, botón «Añadir») se salta si no está.
import * as THREE from 'three';
import { DISENOS } from './visor.js';   // la misma instancia que cargó la página

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const visor = await new Promise(r => { const t = setInterval(() => { const v = window.__estudio ?? window.__inbound; if (v?.scene) { clearInterval(t); r(v); } }, 50); });
const { scene, camera, shirt, renderer, invalidate, TARGET, state } = visor;
const stage = renderer.domElement.parentElement;
const EMBEBIDO = !visor.controls.enableZoom;   // la portada: sin zoom y solo giro horizontal; el estudio completo deja acercarse e inclinar
const $ = id => document.getElementById(id);
// ---------- La escena: el taller de noche, la mesa de serigrafía con la luz de una bombilla de tungsteno (negro, blanco y beige) ----------
// (las otras escenas probadas, mesa de luz, arcade y calle, están en el prototipo _hero-opciones/taller/taller.js)
// Mesa blanca (09-12, prototipo de tienda): la misma mesa en papel blanco con la cuadrícula en tinta; la pide data-mesa="blanca" en el escenario
const BLANCA = stage.dataset.mesa === 'blanca';
const E = BLANCA
  ? { fondo: '#F7F6F3', linea: '8,8,8', lineaA: .8, num: 'rgba(8,8,8,.6)', vineta: .1, tinte: '#ffffff', luz: .95,
    foco: ['#FFFFFF', 7], dir: .45, bg: '#FFFFFF', cota: '#080808', halo: 'rgba(255,255,255,.8)' }
  : { fondo: '#2E2D2B', linea: '235,228,214', lineaA: 1, num: 'rgba(235,228,214,.7)', vineta: .85,
    foco: ['#FFE6C9', 12], dir: .14, bg: '#0B0B0B', cota: '#fff', halo: 'rgba(0,0,0,.55)', tinte: '#cccccc', luz: .4 };

// ---------- Medidas: la tabla del cliente (09-12) donde la hay; si no, el modelo 3D con el escalado provisional (±2 cm de ancho, ±1,5 de largo) ----------
// Con tabla, la prenda se escala igual en todo (la estampa no se deforma) hasta medir el largo de la tabla. El ancho de la tabla es
// con la camiseta en plano: el 3D tiene volumen y de frente mide ~42 cm donde la tabla dice 57; por eso no se dibuja, va en el panel
const TABLA = { 'Oversize': {
  S: { ancho: 55, largo: 72, mancho: 19, mlargo: 20 }, M: { ancho: 57, largo: 74, mancho: 20, mlargo: 21 },
  L: { ancho: 59, largo: 76, mancho: 21, mlargo: 22 }, XL: { ancho: 62, largo: 79, mancho: 23, mlargo: 24 } } };
TABLA['Crop top'] = TABLA['Oversize'];   // el cliente (09-12): el crop top lleva las mismas medidas
const PASO = { S: -1, M: 0, L: 1, XL: 2 };
function medir(model) {   // bajo del cuerpo y ancho de manga a manga, en metros (el GLB viene en metros, sin transformaciones)
  let bajo = 0, x0 = 0, x1 = 0;
  model.traverse(o => {
    if (!o.isMesh || o.parent?.isMesh) return;
    const g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox;
    if (o.name === 'Frente' || o.name === 'Espalda') bajo = Math.min(bajo, b.min.y);
    x0 = Math.min(x0, b.min.x); x1 = Math.max(x1, b.max.x);
  });
  return { bajo, ancho: x1 - x0 };
}
const medidas = {};
let talla = document.querySelector('[name=talla]:checked')?.value ?? 'M';   // la talla marcada al cargar (la ficha puede abrir la mesa en otra)
const vis = { bajo: -0.777, ancho: 0.674, sx: 1, sy: 1 };   // lo que se dibuja ahora mismo (cambia durante la transición)
const escala = t => {
  const T = TABLA[state.cut]?.[t];
  if (T) { const s = T.largo / 100 / -vis.bajoM; return { sx: s, sy: s }; }
  return { sx: 1 + 0.02 * PASO[t] / vis.anchoM, sy: 1 + 0.015 * PASO[t] / -vis.bajoM };
};

// ---------- La base ----------
const D_BASE = 0.4;   // detrás del centro de la prenda: al girarla, ni la manga la toca
const L = 1.8;
function texturaBase() {
  const N = 2048, px = N / L, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d');
  // local de la base: origen en el centro de la vista (TARGET); x a la derecha, y arriba; el cuello está en y = −TARGET.y
  const X = x => (x + L / 2) * px, Y = y => (L / 2 - y) * px, y0 = -TARGET.y;
  g.fillStyle = E.fondo; g.fillRect(0, 0, N, N);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,255,255'},${.02 + rnd() * .03})`; g.fillRect(rnd() * N, rnd() * N, 2 + rnd() * 30, 2 + rnd() * 30); }   // uso: la base no es plana
  const linea = (x1, y1, x2, y2, a, w) => { g.strokeStyle = `rgba(${E.linea},${Math.min(1, a * E.lineaA)})`; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  for (let i = -100; i <= 100; i++) {   // 1 cm; cada 5 y cada 10 más marcadas; el centro de la prenda, la línea más fuerte
    const k = i % 10 === 0 ? [.3, 2] : i % 5 === 0 ? [.15, 1.4] : [.07, 1];
    const x = Math.round(X(i / 100)) + .5, y = Math.round(Y(y0 - i / 100)) + .5;
    linea(x, 0, x, N, i === 0 ? .45 : k[0], k[1]); linea(0, y, N, y, i === 0 ? .45 : k[0], k[1]);
  }
  for (const a of [Math.PI / 4, -Math.PI / 4, Math.PI / 3, -Math.PI / 3]) {   // las diagonales de 45° y 60° de una base de corte
    const cx = X(0), cy = Y(y0 - 0.5), r = N * 1.5;
    linea(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r, .08, 1);
  }
  for (let i = 0; i < 60; i++) {   // marcas de cuchilla
    const x = rnd() * N, y = rnd() * N, a = rnd() * Math.PI, l = 20 + rnd() * 120;
    linea(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, .05 + rnd() * .05, 1);
  }
  g.fillStyle = E.num; g.font = `600 ${Math.round(px * .011)}px "Martian Mono", monospace`;
  g.textBaseline = 'middle';
  g.textAlign = 'right';   // regla del largo: desde el cuello hacia abajo, a la izquierda de las mangas
  for (let cm = 0; cm <= 90; cm += 10) g.fillText(String(cm), X(-0.392), Y(y0 - cm / 100));
  g.textAlign = 'center';   // regla del ancho: desde el centro de la prenda hacia los dos lados, arriba del cuello
  for (let cm = -40; cm <= 40; cm += 10) if (cm) g.fillText(String(Math.abs(cm)), X(cm / 100), Y(y0 + 0.025));
  // el círculo del foco, horneado: la base acompaña a la cámara, así que su centro es siempre el centro de la vista
  const r = g.createRadialGradient(N / 2, N / 2, .2 * px, N / 2, N / 2, .78 * px);
  r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(.55, `rgba(0,0,0,${E.vineta * .5})`); r.addColorStop(1, `rgba(0,0,0,${E.vineta})`);
  g.fillStyle = r; g.fillRect(0, 0, N, N);
  const t = new THREE.CanvasTexture(c);
  Object.assign(t, { colorSpace: THREE.SRGBColorSpace, anisotropy: renderer.capabilities.getMaxAnisotropy() });
  return t;
}
const base = new THREE.Mesh(new THREE.PlaneGeometry(L, L),
  // envMap propio: con el del escenario three.js (r186) ignora envMapIntensity, y el cuarto de RoomEnvironment aclaraba la base de frente y la oscurecía de espaldas.
  // La luz de fondo de la mesa es la propia textura (emissive): no depende del ángulo, así se ve igual de frente que girada
  new THREE.MeshStandardMaterial({ map: texturaBase(), color: E.tinte, roughness: .93, metalness: 0, envMap: scene.environment, envMapIntensity: .05,
    emissive: '#ffffff', emissiveIntensity: E.luz }));
base.material.emissiveMap = base.material.map;
base.receiveShadow = true;
scene.add(base);
scene.background = new THREE.Color(E.bg);
stage.style.background = E.bg;

// ---------- Luz: un foco sobre la prenda; las luces giran con quien mira (la prenda se voltea sobre la mesa, la mesa no) ----------
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const direccionales = [];
scene.traverse(o => { if (o.isDirectionalLight) { o.intensity *= E.dir; direccionales.push([o, o.position.clone()]); } });
const foco = new THREE.SpotLight(E.foco[0], E.foco[1], 0, 0.3, 1, 2);   // en candelas (luz física de three.js)
const FOCO = new THREE.Vector3(0.06, 0.24, 1.9);   // casi desde la cámara: la sombra asoma 4–5 cm, como tela apoyada en la mesa
foco.castShadow = true;
foco.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
Object.assign(foco.shadow, { bias: -0.0004, normalBias: .01 });
foco.shadow.camera.near = .5; foco.shadow.camera.far = 4;
scene.add(foco, foco.target);
scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });   // las sombras cambian los shaders ya compilados

const giro = new THREE.Quaternion(), eje = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
let theta = 0, modelo = null, inclinada = 0;
// antes de su primer cuadro: sombra y la hoja de la racleta en sus materiales (si se pusiera después, recompilaría a mitad de la transición)
function nuevoModelo() { modelo = shirt.children[0]; modelo?.traverse(o => { if (o.isMesh) { o.castShadow = true; conHoja(o.material); } }); }
function antes() {
  tmp.copy(camera.position).sub(TARGET);
  theta = Math.atan2(tmp.x, tmp.z);
  giro.setFromAxisAngle(eje, theta);
  const dist = tmp.length(), k = (dist + D_BASE) / dist;   // a escala del plano de la prenda: 1 cuadro = 1 cm de la prenda
  inclinada = Math.abs(tmp.y) / dist;   // en el estudio completo se puede mirar desde arriba o abajo: ahí las cotas no miden bien
  base.position.copy(TARGET).addScaledVector(tmp.normalize(), -D_BASE);
  base.quaternion.copy(camera.quaternion); base.scale.set(k, k, 1);
  for (const [l, p] of direccionales) l.position.copy(p).applyQuaternion(giro);
  foco.position.copy(FOCO).applyQuaternion(giro).add(TARGET); foco.target.position.copy(TARGET);
  if (figura && fotoVista !== state.diseno + state.view) fotos();   // giraron la prenda o cambió el diseño
  if (shirt.children[0] !== modelo) {   // cambió el modelo: sombras y medidas del corte nuevo
    nuevoModelo();
    if (modelo && !animando) asentar();
  }
}

// ---------- Cotas: dibujadas encima, con el mismo reloj que la prenda ----------
const capa = document.createElement('canvas');
capa.className = 'taller-cotas'; capa.setAttribute('aria-hidden', 'true');
stage.querySelector('canvas').after(capa);
const ctx = capa.getContext('2d');
const P = new THREE.Vector3();
function pantalla(x, y) {   // punto del plano de la prenda (x a la derecha de quien mira) a píxeles del lienzo
  P.set(x * Math.cos(theta), y, -x * Math.sin(theta)).project(camera);
  return [(P.x + 1) / 2 * capa.width, (1 - P.y) / 2 * capa.height];
}
const cm = m => `${Math.round(m * 100)} cm`;
function cotas() {
  const dpr = Math.min(devicePixelRatio, 2), w = Math.round(stage.clientWidth * dpr), h = Math.round(stage.clientHeight * dpr);
  if (capa.width !== w || capa.height !== h) { capa.width = w; capa.height = h; }
  ctx.clearRect(0, 0, w, h);
  if (hojaY !== null) {   // la hoja de la racleta: una línea fina de lado a lado de la mesa, con un poco de tinta que brilla
    const [x0, y] = pantalla(-0.5, hojaY), [x1] = pantalla(0.5, hojaY);
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = E.halo; ctx.lineWidth = 6 * dpr; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.shadowColor = 'rgba(255,255,255,.55)'; ctx.shadowBlur = 10 * dpr;
    ctx.strokeStyle = E.cota; ctx.lineWidth = 2 * dpr; ctx.stroke(); ctx.restore();
  }
  const frente = Math.abs(Math.cos(theta));   // solo de frente o de espaldas: a mitad de giro la silueta no mide eso
  // con «Acercar» la prenda no cabe y las cotas se salen del lienzo: se apagan al empezar a acercarse
  const lejos = EMBEBIDO ? Math.min(1, Math.max(0, (camera.position.distanceTo(TARGET) / visor.fit() - .85) / .1)) : 1;
  const a = Math.min(1, Math.max(0, (frente - .985) / .015)) * Math.min(1, Math.max(0, (.12 - inclinada) / .04)) * (1 - oculto) * lejos;
  if (!a || !modelo) return;
  ctx.globalAlpha = a; ctx.lineWidth = 1.5 * dpr; ctx.lineJoin = 'round';
  ctx.font = `600 ${12 * dpr}px "Martian Mono", monospace`; ctx.textBaseline = 'middle';
  const largo = -vis.bajo * vis.sy, xL = vis.ancho * vis.sx / 2 + 0.03;
  const tic = 6 * dpr, seg = (p, q, vert) => {
    ctx.beginPath(); ctx.moveTo(...p); ctx.lineTo(...q);
    for (const [x, y] of [p, q]) vert ? (ctx.moveTo(x - tic, y), ctx.lineTo(x + tic, y)) : (ctx.moveTo(x, y - tic), ctx.lineTo(x, y + tic));
    ctx.strokeStyle = E.halo; ctx.lineWidth = 4 * dpr; ctx.stroke();   // halo: la cota se lee sobre la mesa clara y sobre la oscura
    ctx.strokeStyle = E.cota; ctx.lineWidth = 1.5 * dpr; ctx.stroke();
  };
  const texto = (t, x, y) => { ctx.strokeStyle = E.halo; ctx.lineWidth = 4 * dpr; ctx.strokeText(t, x, y); ctx.fillStyle = E.cota; ctx.fillText(t, x, y); };
  const [lx0, ly0] = pantalla(xL, 0), [lx1, ly1] = pantalla(xL, -largo);
  seg([lx0, ly0], [lx1, ly1], true);
  ctx.textAlign = 'right'; texto(cm(largo), lx1 - 10 * dpr, ly1 - 12 * dpr);
  ctx.globalAlpha = 1;
}
const render0 = renderer.render.bind(renderer);
renderer.render = (s, c) => { antes(); render0(s, c); cotas(); };

// ---------- Corte (oversize ↔ crop top) y talla: un solo reloj para la tela, la escala y las cotas ----------
let animando = false;
const ease = k => k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;   // en pantalla: arranca y frena
function asentar() {   // sin animación: lo que dice el estado
  const m = medidas[state.cut] ??= medir(modelo);
  vis.bajoM = m.bajo; vis.anchoM = m.ancho; vis.bajo = m.bajo; vis.ancho = m.ancho;
  Object.assign(vis, escala(talla)); shirt.scale.set(vis.sx, vis.sy, vis.sx);
  panel(); invalidate();
}
function animar(dur, paso) {
  return new Promise(res => {
    if (reduce) { paso(1); return res(); }
    const t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / dur); paso(ease(k)); invalidate(); k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
}
// Cambio de corte: la racleta sube y se lleva la prenda, la mesa queda vacía mientras baja lo que falte, y la racleta baja
// dejando la prenda nueva; detrás estampa el diseño (la pasada de siempre). Antes se estiraba la tela del corte viejo hasta
// el bajo del nuevo: la estampa se deformaba y, si faltaba descargar el modelo o el diseño, la prenda estirada se quedaba quieta.
// Un plano de corte (clipping) a la altura de la hoja: solo se dibuja lo que queda por encima. Va puesto desde el principio
// en los materiales de la prenda (los comparten los dos cortes) para que el primer cambio no recompile sombreadores.
renderer.localClippingEnabled = true;
const hoja = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10);   // constante 10: todo a la vista
const ARRIBA = 0.07, bajo = () => vis.bajo * vis.sy - 0.02;   // del cuello al bajo del corte que está a la vista: la hoja no pasa en vacío
let hojaY = null, oculto = 0;   // hojaY: dónde se dibuja la hoja (null: no hay); oculto: 1 con la mesa vacía (las cotas se apagan)
const conHoja = m => { if (m && !m.clippingPlanes) Object.assign(m, { clippingPlanes: [hoja], clipShadows: true }); };
Object.values(visor.PANEL).forEach(p => conHoja(p.material));
const pasada = (de, a, ms, fin) => animar(ms, e => { hojaY = de + (a - de) * e; hoja.constant = -hojaY; oculto = fin ? e : 1 - e; });
const set0 = visor.set;
let ultimo = null;   // lo último que se eligió: si cambian de idea con la hoja en marcha, entra eso (no lo del primer clic)
visor.set = async (next = {}, primera) => {
  ultimo = next;
  if (animando) return undefined;   // la transición en curso aplica `ultimo` al terminar de salir (undefined: otra llamada la adelantó)
  if (primera || !next.cut || next.cut === state.cut || !modelo) return set0(next, primera);
  animando = true;
  visor.loadCut(next.cut).catch(() => {});   // la descarga corre mientras la hoja sube
  try {
    await pasada(bajo(), ARRIBA, 380, true);   // salida: de abajo hacia arriba, como quien levanta una estampa
    hojaY = null; invalidate();
    // de frente o de espaldas según el diseño nuevo, de una vez: con la mesa vacía un giro de cámara no se ve, solo hace esperar a la estampa
    let pedido, r;
    do {   // mientras baja lo que falta pueden elegir otra vez: se repite con lo último
      pedido = ultimo;
      if (pedido.diseno) {
        const v = camera.position.clone().sub(TARGET), d = Math.hypot(v.x, v.z);
        v.x = 0; v.z = DISENOS[pedido.diseno].pieza === 'Frente' ? d : -d;
        camera.position.copy(TARGET).add(v); visor.controls.update();
      }
      r = await set0(pedido);   // muestra el aviso de carga si tarda más de 150 ms
    } while (ultimo !== pedido);
    nuevoModelo(); asentar();
    await pasada(ARRIBA, bajo(), 380, false);   // entrada: la hoja baja y deja la prenda nueva; la estampa entra detrás
    return r;
  } finally {
    hoja.constant = 10; hojaY = null; oculto = 0; animando = false;
    invalidate();
  }
};

// ---------- Panel: talla, medidas y la foto de espaldas de cada corte ----------
function panel() {
  const m = medidas[state.cut]; if (!m) return;
  const k = PASO[talla], poner = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  const T = TABLA[state.cut]?.[talla];   // el crop top aún no tiene tabla: su largo sale del modelo y el ancho queda por confirmar
  const dl = $('t-largo');   // «aprox.» en letra de texto, al lado de la cifra (solo números de cm(): sin riesgo en innerHTML)
  if (dl) dl.innerHTML = T ? `${T.largo} cm` : `${cm(-m.bajo + 0.015 * k)} <small>aprox.</small>`;
  for (const k of ['ancho', 'mlargo', 'mancho']) {
    poner('t-' + k, T ? `${T[k]} cm` : 'Por confirmar');
    $('t-' + k)?.classList.toggle('pendiente', !T);   // en letra de texto: «Por confirmar» no cabe en la de las cifras
  }
  fotos();
  poner('estudio-add', `Añadir en talla ${talla}`);
}
// La foto con modelo: la del diseño elegido y del lado que se está mirando (de frente con el pecho, de espaldas con la espalda)
const FOTO = { calor: 'anonimo', destello: 'destello', siluetas: 'siluetas' };   // los archivos de Visage se llaman anonimo-* (nombre pendiente: Visage o Anónimo 26)
const ALT = {
  calor: { front: 'Un chico de frente con la oversize Visage: el rostro multicolor en el pecho.', back: 'El mismo chico de espaldas: la espalda de la Visage va lisa.' },
  destello: { front: 'Una chica de frente con el crop top Muse: la estrella blanca en el pecho.', back: 'La misma chica de espaldas: el crop top termina arriba de la cintura.' },
  siluetas: { front: 'Un chico de frente con la oversize Aurora: solo un logo pequeño en el pecho.', back: 'El mismo chico de espaldas: las siluetas azules ocupan la espalda.' },
};
const figura = document.querySelector('#estudio .corte-puesta'), imgs = [...(figura?.querySelectorAll('.corte-fotos img') ?? [])];
let fotoVista = '';
function fotos() {
  const d = state.diseno, lado = state.view, clave = d + lado;
  if (clave === fotoVista || !figura) return; fotoVista = clave;
  figura.hidden = !FOTO[d]; if (!FOTO[d]) return;
  for (const i of imgs) {
    const src = `assets/drop/${FOTO[d]}-modelo-${i.dataset.lado === 'front' ? 'frente' : 'espalda'}.webp`;
    if (i.getAttribute('src') !== src) { i.src = src; i.alt = ALT[d][i.dataset.lado]; }
    i.classList.toggle('activo', i.dataset.lado === lado);
  }
  $('t-foto').textContent = `${DISENOS[d].name}, ${DISENOS[d].corte.toLowerCase()}, ${lado === 'front' ? 'de frente' : 'de espaldas'}`;
}
// la ayuda de deslizar (celular) se va al primer giro
const ayuda = stage.querySelector('.estudio-hint, .stage-hint');
visor.controls.addEventListener('start', function fuera() { ayuda?.classList.add('visto'); visor.controls.removeEventListener('start', fuera); });
document.addEventListener('change', async e => {
  if (e.target.name !== 'talla') return;
  talla = e.target.value;
  const de = { sx: vis.sx, sy: vis.sy }, a = escala(talla);
  panel();
  await animar(300, k => { vis.sx = de.sx + (a.sx - de.sx) * k; vis.sy = de.sy + (a.sy - de.sy) * k; shirt.scale.set(vis.sx, vis.sy, vis.sx); });
});
// tras el cambio de corte, el panel y la escala se asientan con el modelo nuevo
const set1 = visor.set;
visor.set = async (...a) => { const p = await set1(...a); if (modelo && !animando) { nuevoModelo(); asentar(); } return p; };
if (modelo) asentar();
window.__taller = { vis, medidas, base, foco, invalidate };   // para pruebas; la hoja del paso al estudio espera a que exista
invalidate();
