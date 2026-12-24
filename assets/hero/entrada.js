// Entrada por el logo (21-12; en la web desde el 23-12). Un solo gesto en tres tiempos, siempre con la cortina negra y las letras como recorte:
// 1) carga: el contorno de INBOUND se llena de blanco de izquierda a derecha al ritmo de la carga real del hero;
//    lo ya lleno pierde el contorno (24-12: antes mostraba la página en negativo y una foto clara dejaba el logo a pedazos);
// 2) la cámara entra por la O, la letra del medio, y dentro se ve la página en negativo (mezcla «diferencia», idea de Monoic);
// 3) una segunda O se abre desde el centro y deja la página normal.
// Va justo después de <body> para que la cortina esté antes del primer pintado. Sin JS no hay cortina.
// Va una vez por sesión (sessionStorage).
(() => {
  try { if (sessionStorage.getItem('inbound-intro')) return; sessionStorage.setItem('inbound-intro', '1'); } catch (e) {}
  const D = 'M74 0V-688H321V0ZM469 0V-688H684L1024 -401Q1030 -396 1041.0 -386.0Q1052 -376 1064.0 -365.0Q1076 -354 1086 -345H1096Q1096 -359 1096.0 -382.5Q1096 -406 1096 -428V-688H1328V0H1115L792 -271Q771 -288 747.5 -309.0Q724 -330 710 -343H701Q701 -329 701.0 -303.5Q701 -278 701 -252V0ZM1476 0V-688H2070Q2126.647887323944 -688.0 2173.323943661972 -666.5Q2220 -645 2247.5 -607.0Q2275 -569 2275 -519Q2275 -469 2258.0 -437.0Q2241 -405 2212.5421686746986 -386.5Q2184.0843373493976 -368.0 2150 -359V-355Q2189.1020408163267 -347.0 2221.0510204081634 -327.5Q2253 -308 2272.0 -273.0Q2291 -238 2291 -183Q2291 -128 2262.5 -87.0Q2234 -46 2185.0 -23.0Q2136 0 2076 0ZM1723 -160H1977Q2004.3617021276596 -160.0 2021.1808510638298 -176.0Q2038 -192 2038 -224Q2038 -239 2030.2799239098624 -251.5Q2022.5598478197248 -264.0 2008.5642376353526 -271.0Q1994.5686274509803 -278.0 1977 -278H1723ZM1723 -420H1961Q1980.380281690141 -420.0 1993.6901408450703 -427.5Q2007 -435 2014.5 -449.0Q2022 -463 2022 -484Q2022 -506 2004.235294117647 -521.5Q1986.4705882352941 -537.0 1961 -537H1723ZM2835.598382749326 12.0Q2695.4690026954177 12.0 2592.234501347709 -31.0Q2489 -74 2433.0 -153.5Q2377 -233 2377.0 -343.52697095435684Q2377 -455 2433.0 -535.0Q2489 -615 2592.234501347709 -657.5Q2695.4690026954177 -700.0 2835.598382749326 -700.0Q2978 -700 3080.5 -657.5Q3183 -615 3239.0 -535.0Q3295 -455 3295.0 -343.52697095435684Q3295 -233 3239.0 -153.5Q3183 -74 3080.5 -31.0Q2978 12 2835.598382749326 12.0ZM2836 -159Q2883 -159 2921.0 -171.5Q2959 -184 2986.0 -207.5Q3013 -231 3027.0 -263.08333333333337Q3041.0 -295.1666666666667 3041 -333V-357Q3041.0 -394.63013698630135 3027.0 -426.31506849315065Q3013 -458 2986.0 -481.0Q2959 -504 2921.0 -516.5Q2883 -529 2836 -529Q2789 -529 2751.0 -516.5Q2713 -504 2686.0 -481.0Q2659 -458 2645.0 -426.31506849315065Q2631.0 -394.63013698630135 2631 -357V-333Q2631.0 -295.1666666666667 2645.0 -263.08333333333337Q2659 -231 2686.0 -207.5Q2713 -184 2751.0 -171.5Q2789 -159 2836 -159ZM3834 12Q3692 12 3599.0 -27.5Q3506 -67 3460.0 -143.5Q3414 -220 3414 -331V-688H3661V-342Q3661 -256 3706.5 -208.0Q3752 -160 3834 -160Q3917 -160 3962.5 -208.0Q4008 -256 4008 -342V-688H4255V-331Q4255 -220 4209.0 -143.5Q4163 -67 4069.5 -27.5Q3976 12 3834 12ZM4403 0V-688H4618L4958 -401Q4964 -396 4975.0 -386.0Q4986 -376 4998.0 -365.0Q5010 -354 5020 -345H5030Q5030 -359 5030.0 -382.5Q5030 -406 5030 -428V-688H5262V0H5049L4726 -271Q4705 -288 4681.5 -309.0Q4658 -330 4644 -343H4635Q4635 -329 4635.0 -303.5Q4635 -278 4635 -252V0ZM5410 0V-688H5810Q5938 -688 6031.0 -648.0Q6124 -608 6174.0 -531.0Q6224 -454 6224 -344Q6224 -234 6174.0 -157.0Q6124 -80 6031.0 -40.0Q5938 0 5810 0ZM5657 -171H5795Q5836 -171 5868.0 -183.0Q5900 -195 5923.0 -216.5Q5946 -238 5958.0 -267.5Q5970 -297 5970 -333V-357Q5970 -393 5958.0 -422.0Q5946 -451 5923.0 -472.5Q5900 -494 5868.0 -505.5Q5836 -517 5795 -517H5657Z';
  const LOGO_T = 'matrix(0.033708 0 0 0.033708 -2.49 23.60)';   // el mismo que assets/logo-inbound.svg (viewBox 207.3 × 24)
  // la O: trazo exterior (centro 2836, -344; semiejes 459 × 356) y su hueco (trazo 6), en unidades de la letra
  const O = { x: 2836, y: -344, rx: 459, ry: 356 };
  const subs = D.split(/(?=M)/), HUECO_O = subs[6], SIN_HUECO = subs.filter((_, i) => i !== 6).join('');
  // el recorte empieza en x = -200 y la D termina en x = 6224: hacen falta 6424 como mínimo (21-12: con 6250 el borde derecho de la D nunca se llenaba)
  const ANCHO = 6500;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const html = document.documentElement, ns = 'http://www.w3.org/2000/svg';
  html.classList.add('entrando');

  const el = (tag, at = {}) => { const n = document.createElementNS(ns, tag); for (const k in at) n.setAttribute(k, at[k]); return n; };
  const capa = id => { const div = document.createElement('div'); div.id = id; div.setAttribute('aria-hidden', 'true'); document.body.prepend(div); return div; };
  // la cortina: div fijo > svg > zoom > posición > letra (unidades del logo), con un recorte que sigue la carga
  const cortina = (id, clip) => {
    const div = capa(id);
    const svg = el('svg'), defs = el('defs'), zoom = el('g', { class: 'en-zoom' }), pos = el('g'), letra = el('g', { transform: LOGO_T });
    const rect = el('rect', { x: -200, y: -800, width: 0, height: 1000 }), cp = el('clipPath', { id: clip });
    cp.append(rect); defs.append(cp); pos.append(letra); zoom.append(pos); svg.append(defs, zoom); div.append(svg);
    return { div, svg, zoom, pos, letra, rect };
  };
  // abajo, el negativo: toda la pantalla en blanco y «diferencia», quieto. La forma la da solo la cortina (dos capas que crecen a la vez se desfasan)
  const neg = capa('entrada-neg');
  // encima, la cortina: negro con las letras caladas; lo que falta por cargar sigue tapado de negro
  const G = 2e5;
  const cor = cortina('entrada', 'en-falta');
  cor.letra.append(
    el('path', { class: 'en-blanco', d: D }),   // el blanco del relleno: las letras siguen blancas mientras la cámara se acerca y se apagan ya de cerca
    el('path', { class: 'en-cortina', 'fill-rule': 'evenodd', d: `M${-G} ${-G}H${G}V${G}H${-G}Z${SIN_HUECO}` }),
    el('path', { class: 'en-hueco', d: HUECO_O }),   // tapa el hueco de la O hasta que la cámara entra; luego la O entera es ventana
    el('path', { class: 'en-tapa', d: D, 'clip-path': 'url(#en-falta)' }),
    el('path', { class: 'en-contorno', d: D, 'vector-effect': 'non-scaling-stroke', 'clip-path': 'url(#en-falta)' }));   // solo en lo que falta
  cor.rect.setAttribute('width', ANCHO + 400);

  // medidas: el logo ocupa el 72 % del ancho, hasta 760 px, centrado y un poco por encima del medio
  let W, H, P;
  const medir = () => {
    W = html.clientWidth; H = innerHeight;   // sin la barra de desplazamiento
    const ancho = Math.min(W * 0.72, 760), s = ancho / 207.3, x0 = (W - ancho) / 2, y0 = H * 0.46 - 12 * s, k = 0.033708 * s;
    cor.svg.setAttribute('viewBox', `0 0 ${W} ${H}`); cor.pos.setAttribute('transform', `translate(${x0} ${y0}) scale(${s})`);
    P = { x: x0 + (-2.49 + O.x * 0.033708) * s, y: y0 + (23.6 + O.y * 0.033708) * s, rx: O.rx * k, ry: O.ry * k };
  };
  medir(); addEventListener('resize', medir);

  // 1) carga real: las fotos del hero que se ven en esta pantalla, más las letras
  let objetivo = 0, mostrado = 0, fase = 1;
  const t0 = performance.now(), MIN = quieto ? 0 : 900;   // el llenado nunca dura menos de 0,9 s, para que se alcance a leer
  const cargar = () => {
    const fotos = [...document.querySelectorAll('.portada img')].filter(i => i.getClientRects().length && !(i.currentSrc || i.src).startsWith('data:'));
    const tareas = [...fotos.map(i => i.decode().catch(() => {})), document.fonts.ready];
    let hechas = 0; tareas.forEach(t => t.then(() => { objetivo = ++hechas / tareas.length; }));
    setTimeout(() => { objetivo = 1; }, 5000);   // si una foto no llega, la página entra igual
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', cargar) : cargar();

  const pintar = () => {
    if (fase !== 1) return;
    const tope = MIN ? Math.min(1, (performance.now() - t0) / MIN) : 1;
    mostrado += (Math.min(objetivo, tope) - mostrado) * 0.18;
    if (objetivo === 1 && tope === 1 && mostrado > 0.985) mostrado = 1;   // ahí la D ya se ve llena
    const x = mostrado * ANCHO;
    cor.rect.setAttribute('x', (x - 200).toFixed(1));
    mostrado === 1 ? abrir() : requestAnimationFrame(pintar);
  };
  requestAnimationFrame(pintar);

  // al terminar la carga, una pausa corta con el logo lleno y la cámara entra (sin movimiento: no hay negativo y la cortina se funde)
  const abrir = () => {
    fase = 2;
    if (quieto) { neg.remove(); setTimeout(fundir, 400); } else setTimeout(entrar, 150);
  };

  // 2 y 3) entrar por la O: escala en progresión geométrica (se siente como avanzar a velocidad constante)
  // y la O se lleva al centro mientras tanto; la página de atrás se asienta de 1,06 a 1
  let anims = [];
  const entrar = () => {
    fase = 3; html.classList.add('en-dentro');
    // la elipse de la O cubre las cuatro esquinas de la pantalla cuando (W/2)²/(rx·K)² + (H/2)²/(ry·K)² ≤ 1
    const K = 1.12 * Math.hypot(W / 2 / P.rx, H / 2 / P.ry), C = { x: W / 2, y: H / 2 }, n = 24;
    const pasos = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, k = Math.exp(t * Math.log(K)), cx = P.x + (C.x - P.x) * t, cy = P.y + (C.y - P.y) * t;
      return { transform: `translate(${cx}px,${cy}px) scale(${k}) translate(${-P.x}px,${-P.y}px)` };
    });
    const curva = { duration: 950, easing: 'cubic-bezier(.65,0,.3,1)', fill: 'forwards' };
    // la segunda O: un hueco en el negativo con la forma de la O (apagarlo con opacidad pasaba por un gris plano).
    // Va en polygon() y no en path(): Chrome no anima el path() con arcos, lo cambia de golpe
    const hueco = k => 'polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,' + Array.from({ length: 73 }, (_, i) => {
      const a = i * Math.PI / 36; return `${(C.x + P.rx * k * Math.cos(a)).toFixed(1)}px ${(C.y + P.ry * k * Math.sin(a)).toFixed(1)}px`;
    }).join() + ',0 0)';
    anims = [cor.zoom.animate(pasos, curva), neg.animate([{ clipPath: hueco(0) }, { clipPath: hueco(K) }],
      { duration: 950 * 0.55, delay: 950 * 0.45, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' })];
    const pagina = document.getElementById('contenido');
    if (pagina) anims.push(pagina.animate([{ transform: 'scale(1.06)' }, { transform: 'none' }], curva));
    anims[0].finished.then(terminar, () => {});
  };
  const fundir = () => { cor.div.classList.add('en-fuera'); setTimeout(terminar, 350); };

  const terminar = () => {
    if (fase === 4) return; fase = 4;
    anims.forEach(a => a.cancel()); cor.div.remove(); neg.remove();
    html.classList.remove('entrando', 'en-dentro');
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => removeEventListener(e, terminar, true));
  };
  // cualquier gesto la salta; la página ya está montada debajo
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(e => addEventListener(e, terminar, { capture: true, passive: true }));

  console.assert(Math.abs(Math.exp(Math.log(40)) - 40) < 1e-9 && HUECO_O.startsWith('M2836 -159') && subs.length === 11, 'escala geométrica y el séptimo trazo es el hueco de la O');
})();
