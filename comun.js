// Tienda (desde el prototipo del 09-12-2026; en la web el 12-12): datos de las prendas, cabecera, menú del celular y pie.
// shortcut: la cabecera y el pie se pintan con JS; si la tienda crece, conviene escribirlos en cada página.
const A = 'assets/drop/';
const OVERSIZE = 'Holgada y larga, con el hombro caído.', CROP = 'Corta por encima de la cintura, ancha y de caída recta.';
window.PRODUCTOS = {
  siluetas: { nombre: 'Aurora', lema: '', codigo: 'IB-001', corte: 'Oversize', fit: OVERSIZE, seccion: 'camisetas', precio: 120000, foto: 'siluetas',
    lado: 'espalda', estampa: 'Dos siluetas difuminadas en azul y blanco ocupan la espalda; al frente, solo una etiqueta pequeña de INBOUND.' },
  destello: { nombre: 'Muse', lema: '', codigo: 'IB-002', corte: 'Crop top', fit: CROP, seccion: 'tops', precio: 80000, foto: 'destello',
    lado: 'frente', estampa: 'Una estrella blanca que gotea y el texto INBOUND, al frente. La espalda va lisa.' },
  calor: { nombre: 'Visage', lema: '', codigo: 'IB-003', corte: 'Oversize', fit: OVERSIZE, seccion: 'camisetas', precio: 120000, foto: 'anonimo',   // los archivos se llaman anonimo-*; nombres del cliente (11-12): Aurora, Muse, Visage; lemas quitados el 14-12 hasta nuevo aviso
    lado: 'frente', estampa: 'Un rostro que mira hacia arriba, en naranja y azul, entre las palabras INBOUND y STUDIOS, al frente. La espalda va lisa.' },
};
// camisetas nuevas (12-12): fotos del cliente recortadas en assets/drop/ (solo la prenda sola, de frente y de espalda).
// Nombres del cliente (14-12): Afterglow, Genesis, Midnight Creed, Providence, Heraldry, Blackout; el id y los archivos conservan el nombre provisional; cuestan lo mismo que las tres primeras (cliente, 12-12); sin código todavía; fotos puestas (modelos A y B, IA) desde el 14-12. El crop top va en Tops y las oversize en Camisetas
const nueva = (foto, nombre, corte, lado, color, estampa) => {
  const crop = corte === 'Crop top';
  return { nombre, lema: '', codigo: '', corte, fit: crop ? CROP : OVERSIZE,
    seccion: crop ? 'tops' : 'camisetas', precio: crop ? 80000 : 120000, foto, lado, color, estampa, nueva: true };
};
Object.assign(window.PRODUCTOS, {
  'own-destiny': nueva('own-destiny', 'Afterglow', 'Oversize', 'frente', 'negra', 'Un rostro verde que brilla ocupa el frente, con INBOUND STUDIOS pequeño abajo. En la espalda, OWN DESTINY e INBOUND en blanco.'),
  'part-one': nueva('part-one', 'Genesis', 'Oversize', 'espalda', 'negra', 'En la espalda, un querubín en gris con INbound en cursiva, THIS IS THE BEGINNING y Part I. Al frente, INBOUND pequeño en el pecho.'),
  coda: nueva('coda', 'Midnight Creed', 'Oversize', 'espalda', 'negra', 'En la espalda, CODA difuminado con DESIGNED IN SEOUL en rojo, Misery Worldwide en cursiva, IN INBOUND WE TRUST e IBD. Al frente, INBOUND pequeño en el pecho.'),
  'inner-world': nueva('inner-world', 'Inner World', 'Oversize', 'espalda', 'negra', 'En la espalda, Inner World en cursiva blanca con una línea de texto pequeña debajo. Al frente, INBOUND pequeño en el pecho.'),
  'gods-plan': nueva('gods-plan', 'Providence', 'Oversize', 'espalda', 'blanca', "En la espalda, GOD'S PLAN. en rojo con INBOUND debajo. Al frente, INBOUND en rojo en el pecho."),
  transcend: nueva('transcend', 'Heraldry', 'Oversize', 'espalda', 'blanca', 'En la espalda, INBOUND STUDIOS en rojo entre ornamentos barrocos, con Enter · Impact · Transcend. Al frente, INBOUND en rojo en el pecho.'),
  echo: nueva('echo', 'Blackout', 'Crop top', 'espalda', 'negra', 'En la espalda, INBOUND grande en gris de lado a lado. Al frente, INBOUND pequeño en el pecho.'),
});
window.foto = (p, tipo) => (p.ruta || A) + `${p.foto}-${tipo}.webp`;   // tipo: sola-frente, sola-espalda, modelo-frente, modelo-espalda, detalle
window.principal = p => foto(p, 'sola-' + p.lado);
window.precio = p => p.precio ? '$ ' + p.precio.toLocaleString('es-CO') : 'Precio por confirmar';   // 120000 → «$ 120.000»

// cifra que rueda: la nueva entra desde abajo si sube (s = 1) y desde arriba si baja (s = -1); la anterior sale por el otro lado.
// La usan las medidas y el número del carrito; sus estilos (.dg) están en base.css
window.rodar = (dg, era, va, s) => {
  dg.innerHTML = `<i>${va}</i>`; dg.dataset.era = era;
  if (era === va || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const o = { duration: 380, easing: 'cubic-bezier(.23,1,.32,1)' };
  dg.firstChild.animate([{ transform: `translateY(${s * 105}%)` }, { transform: 'none' }], o);
  dg.animate([{ visibility: 'visible', transform: 'none' }, { visibility: 'visible', transform: `translateY(${s * -105}%)` }], { ...o, pseudoElement: '::after' });
};

// medidas de la talla en el bloque B (ficha y Mesa de corte); el taller escribe lo mismo cuando carga el 3D
// shortcut: copia de la tabla de taller.js; en la tienda real sale de un solo archivo de datos
// el crop top usa las mismas medidas que el oversize (dato del cliente, 09-12)
const TABLA = { S: [72, 55, 20, 19], M: [74, 57, 21, 20], L: [76, 59, 22, 21], XL: [79, 62, 24, 23] };
// al cambiar de talla rueda solo el dígito que cambia (25-12); el lector de pantalla lee la medida entera
let tallaAntes = null;
window.pintarMedidas = talla => {
  const era = tallaAntes || talla, s = TABLA[talla][0] < TABLA[era][0] ? -1 : 1;
  ['t-largo', 't-ancho', 't-mlargo', 't-mancho'].forEach((id, k) => {
    const v = String(TABLA[talla][k]), a = String(TABLA[era][k]), dd = document.getElementById(id);
    dd.innerHTML = `<span class="sr-only">${v} cm</span><span aria-hidden="true"><span class="dg"></span><span class="dg"></span><span class="cm">cm</span></span>`;
    dd.querySelectorAll('.dg').forEach((dg, i) => rodar(dg, a[i], v[i], s));
  });
  const btn = document.getElementById('estudio-add');
  btn.innerHTML = 'Añadir en talla&nbsp;<span class="dg"></span>'; rodar(btn.lastChild, era, talla, s);
  tallaAntes = talla;
};
console.assert(TABLA.XL[0] === 79 && TABLA.XL[1] === 62 && Object.values(TABLA).flat().every(n => n > 9 && n < 100) && (120000).toLocaleString('es-CO') === '120.000', 'tabla de tallas y formato de precio');

// tarjeta de producto: la prenda sola sobre beige claro; con ratón, la foto puesta
window.tarjeta = (id, conPrecio = true) => {
  const p = PRODUCTOS[id];
  return `<li class="card"><a href="producto.html?d=${id}">
    <span class="card-foto"><img src="${principal(p)}" alt="${p.nombre}, ${p.corte.toLowerCase()} ${p.color || 'negra'}, vista de ${p.lado}." loading="lazy" width="1000" height="1250"><img class="puesta" src="${foto(p, 'modelo-' + p.lado)}" alt="" loading="lazy" width="1000" height="1250"></span>
    <span class="card-pie"><span class="card-n">${p.nombre}</span>${conPrecio ? `<span class="card-p">${precio(p)}</span>` : ''}</span>
  </a></li>`;
};

document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="logo-inbound" viewBox="0 0 207.3 24"><path fill="currentColor" transform="matrix(0.033708 0 0 0.033708 -2.49 23.60)" d="M74 0V-688H321V0ZM469 0V-688H684L1024 -401Q1030 -396 1041.0 -386.0Q1052 -376 1064.0 -365.0Q1076 -354 1086 -345H1096Q1096 -359 1096.0 -382.5Q1096 -406 1096 -428V-688H1328V0H1115L792 -271Q771 -288 747.5 -309.0Q724 -330 710 -343H701Q701 -329 701.0 -303.5Q701 -278 701 -252V0ZM1476 0V-688H2070Q2126.647887323944 -688.0 2173.323943661972 -666.5Q2220 -645 2247.5 -607.0Q2275 -569 2275 -519Q2275 -469 2258.0 -437.0Q2241 -405 2212.5421686746986 -386.5Q2184.0843373493976 -368.0 2150 -359V-355Q2189.1020408163267 -347.0 2221.0510204081634 -327.5Q2253 -308 2272.0 -273.0Q2291 -238 2291 -183Q2291 -128 2262.5 -87.0Q2234 -46 2185.0 -23.0Q2136 0 2076 0ZM1723 -160H1977Q2004.3617021276596 -160.0 2021.1808510638298 -176.0Q2038 -192 2038 -224Q2038 -239 2030.2799239098624 -251.5Q2022.5598478197248 -264.0 2008.5642376353526 -271.0Q1994.5686274509803 -278.0 1977 -278H1723ZM1723 -420H1961Q1980.380281690141 -420.0 1993.6901408450703 -427.5Q2007 -435 2014.5 -449.0Q2022 -463 2022 -484Q2022 -506 2004.235294117647 -521.5Q1986.4705882352941 -537.0 1961 -537H1723ZM2835.598382749326 12.0Q2695.4690026954177 12.0 2592.234501347709 -31.0Q2489 -74 2433.0 -153.5Q2377 -233 2377.0 -343.52697095435684Q2377 -455 2433.0 -535.0Q2489 -615 2592.234501347709 -657.5Q2695.4690026954177 -700.0 2835.598382749326 -700.0Q2978 -700 3080.5 -657.5Q3183 -615 3239.0 -535.0Q3295 -455 3295.0 -343.52697095435684Q3295 -233 3239.0 -153.5Q3183 -74 3080.5 -31.0Q2978 12 2835.598382749326 12.0ZM2836 -159Q2883 -159 2921.0 -171.5Q2959 -184 2986.0 -207.5Q3013 -231 3027.0 -263.08333333333337Q3041.0 -295.1666666666667 3041 -333V-357Q3041.0 -394.63013698630135 3027.0 -426.31506849315065Q3013 -458 2986.0 -481.0Q2959 -504 2921.0 -516.5Q2883 -529 2836 -529Q2789 -529 2751.0 -516.5Q2713 -504 2686.0 -481.0Q2659 -458 2645.0 -426.31506849315065Q2631.0 -394.63013698630135 2631 -357V-333Q2631.0 -295.1666666666667 2645.0 -263.08333333333337Q2659 -231 2686.0 -207.5Q2713 -184 2751.0 -171.5Q2789 -159 2836 -159ZM3834 12Q3692 12 3599.0 -27.5Q3506 -67 3460.0 -143.5Q3414 -220 3414 -331V-688H3661V-342Q3661 -256 3706.5 -208.0Q3752 -160 3834 -160Q3917 -160 3962.5 -208.0Q4008 -256 4008 -342V-688H4255V-331Q4255 -220 4209.0 -143.5Q4163 -67 4069.5 -27.5Q3976 12 3834 12ZM4403 0V-688H4618L4958 -401Q4964 -396 4975.0 -386.0Q4986 -376 4998.0 -365.0Q5010 -354 5020 -345H5030Q5030 -359 5030.0 -382.5Q5030 -406 5030 -428V-688H5262V0H5049L4726 -271Q4705 -288 4681.5 -309.0Q4658 -330 4644 -343H4635Q4635 -329 4635.0 -303.5Q4635 -278 4635 -252V0ZM5410 0V-688H5810Q5938 -688 6031.0 -648.0Q6124 -608 6174.0 -531.0Q6224 -454 6224 -344Q6224 -234 6174.0 -157.0Q6124 -80 6031.0 -40.0Q5938 0 5810 0ZM5657 -171H5795Q5836 -171 5868.0 -183.0Q5900 -195 5923.0 -216.5Q5946 -238 5958.0 -267.5Q5970 -297 5970 -333V-357Q5970 -393 5958.0 -422.0Q5946 -451 5923.0 -472.5Q5900 -494 5868.0 -505.5Q5836 -517 5795 -517H5657Z"/></symbol></svg>');
(() => {
  const aqui = document.body.dataset.pagina, q = new URLSearchParams(location.search);
  const logo = '<svg viewBox="0 0 207.3 24" aria-hidden="true"><use href="#logo-inbound"/></svg>';
  const enlaces = [['seccion.html?g=camisetas', 'Camisetas', 'camisetas'], ['seccion.html?g=tops', 'Tops', 'tops']];   // Mesa de corte fuera del menú y del pie hasta nuevo aviso (14-12); mesa.html sigue en el repo
  const nav = cls => enlaces.map(([h, t, k]) => `<a class="${cls}" href="${h}"${k === aqui ? ' aria-current="page"' : ''}>${t}</a>`).join('');

  const tiles = Object.entries(PRODUCTOS).filter(([, p]) => !p.nueva).map(([id, p]) => `<a class="menu-foto" href="producto.html?d=${id}"><img src="${principal(p)}" alt="" loading="lazy" width="1000" height="1250"><span class="data">${p.nombre}</span></a>`).join('');
  document.querySelector('[data-cab]').outerHTML = `
  <a class="skip" href="#contenido">Saltar al contenido</a>
  <header class="cab" id="cab">
    <button class="menu-btn barra-txt" type="button" aria-expanded="false" aria-controls="menu">Menú</button>
    <a class="logo" href="index.html" aria-label="INBOUND, inicio">${logo}</a>
    <button class="cart-btn barra-txt" type="button" data-cart-open><span>Carrito</span><span class="cart-n" data-cart-count hidden>(<span class="dg"></span>)</span></button>
  </header>
  <dialog class="menu" id="menu" aria-label="Menú">
    <div class="menu-cab"><a class="logo" href="index.html" aria-label="INBOUND, inicio">${logo}</a><button class="menu-cerrar barra-txt" type="button">Cerrar</button></div>
    <nav class="menu-nav" aria-label="Tienda">${nav('menu-a data')}</nav>
    <div class="menu-fotos">${tiles}</div>
    <p class="menu-pie data"><a href="legal/cambios-y-garantia.html">Cambios</a><a href="legal/terminos.html">Términos</a><a href="https://www.instagram.com/inbound.st/" target="_blank" rel="noopener">Instagram</a><a href="https://wa.me/573176898786" target="_blank" rel="noopener">WhatsApp</a></p>
  </dialog>`;

  // pie (13-12): una sola pieza con la galería del inicio (composición DR1); el lema cruza el borde de las fotos. Ver PLAN-FOOTER.md
  const avisoDrop = 'https://wa.me/573176898786?text=' + encodeURIComponent('Hola INBOUND, quiero que me avisen cuando salga el próximo drop.');
  document.querySelector('[data-pie]').outerHTML = `
  <footer class="pie">
    <p class="pie-lema" lang="en">Own your style</p>
    <div class="pie-aviso"><h2>Próximo drop</h2><p>Te escribimos por WhatsApp el día que salga.</p><a class="btn pie-btn" href="${avisoDrop}" target="_blank" rel="noopener">Avisarme por WhatsApp</a></div>
    <div class="pie-cols">
      <nav class="pie-nav" aria-label="Secciones de la tienda"><h2>Tienda</h2><ul>${enlaces.map(([h, t, k]) => `<li><a href="${h}"${k === aqui ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
      <div><h2>Pedidos</h2><ul>
        <li><a href="https://wa.me/573176898786" target="_blank" rel="noopener">WhatsApp +57 317 689 8786</a></li>
        <li><a href="https://www.instagram.com/inbound.st/" target="_blank" rel="noopener">Instagram @inbound.st</a></li>
        <li><a href="mailto:inboundstudios1@gmail.com">inboundstudios1@gmail.com</a></li></ul></div>
      <div><h2>Legal</h2><ul>
        <li><a href="legal/terminos.html">Términos y envíos</a></li>
        <li><a href="legal/cambios-y-garantia.html">Cambios y garantía</a></li>
        <li><a href="legal/privacidad.html">Datos personales</a></li>
        <li><span class="pie-nota"><mark class="pend">Vendedor: nombre, NIT y dirección</mark></span></li></ul></div>
    </div>
    <p class="pie-base data"><svg class="pie-logo" viewBox="0 0 207.3 24" role="img" aria-label="INBOUND"><use href="#logo-inbound"/></svg><span>Hecho en Colombia</span><span>© 2026</span><a class="pie-subir" href="#contenido" aria-label="Volver arriba" title="Volver arriba"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V2M3 7l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.75"/></svg></a></p>
  </footer>`;

  // menú: cajón lateral (dialog modal: Esc, foco atrapado y fondo inerte los da el navegador)
  const btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  btn.addEventListener('click', () => { menu.showModal(); btn.setAttribute('aria-expanded', 'true'); });
  menu.querySelector('.menu-cerrar').addEventListener('click', () => menu.close());
  menu.addEventListener('click', e => { if (e.target === menu) menu.close(); });   // clic en el fondo oscuro
  menu.addEventListener('close', () => btn.setAttribute('aria-expanded', 'false'));
  // tinta de los enlaces (la misma de la nav de escritorio de la landing): sale hacia la derecha y vuelve sin animar
  menu.querySelectorAll('.menu-a').forEach(a => {
    const out = () => a.classList.add('out');
    a.addEventListener('pointerleave', out); a.addEventListener('blur', out);
    a.addEventListener('transitionend', () => {
      if (!a.classList.contains('out') || a.matches(':hover, :focus-visible')) return;
      a.classList.add('reset'); a.classList.remove('out'); void a.offsetWidth; a.classList.remove('reset');
    });
  });
})();
