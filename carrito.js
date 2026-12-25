// Carrito de INBOUND, compartido por la portada y el estudio 3D. Sin servidor ni pagos: el pedido se envía como mensaje
// por WhatsApp o Instagram y el precio y la entrega se confirman por chat. Se guarda en localStorage (si el navegador lo
// bloquea, el carrito funciona igual mientras la página esté abierta).
(() => {
  const WHATSAPP = '573176898786';   // número con prefijo de país, solo dígitos (p. ej. 57300…). Vacío: el botón de WhatsApp no se muestra
  const INSTAGRAM = 'https://www.instagram.com/inbound.st/';   // el perfil, no ig.me: Meta no admite ig.me en Instagram Web y responde con error
  const LEGAL = new URL('legal/', document.currentScript.src).href;   // la portada y el estudio lo cargan desde carpetas distintas
  const TALLAS = ['S', 'M', 'L', 'XL'];   // provisional hasta que el cliente confirme las tallas
  const KEY = 'inbound-carrito';
  const KEY_DATOS = 'inbound-datos';   // nombre y ciudad, solo si la persona marca «Recordar»
  const MAX = 50;

  // el almacenamiento es de cada visitante y lo puede editar: se descarta lo que no tenga forma de línea de pedido
  const parse = (raw) => {
    try { const a = JSON.parse(raw); return Array.isArray(a) ? a.filter(i => i && typeof i.nombre === 'string' && Number.isInteger(i.cantidad) && i.cantidad > 0).slice(0, 30) : []; }
    catch { return []; }
  };
  let items = [];
  try { items = parse(localStorage.getItem(KEY)); } catch { /* almacenamiento bloqueado */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* modo privado o bloqueado */ } };
  const same = (a, b) => a.diseno === b.diseno && a.corte === b.corte && a.color === b.color && a.talla === b.talla;
  const total = () => items.reduce((n, i) => n + i.cantidad, 0);

  // mensaje ya escrito para el DM: saludo, cada prenda con corte, color y talla, y los datos para cotizar el envío.
  // Nombre y ciudad son opcionales; solo salen del navegador en el mensaje que la persona decide enviar
  function message({ nombre, ciudad } = datos()) {
    const n = total();
    const lines = items.map(i => `- ${i.cantidad} ${i.nombre}, ${i.corte.toLowerCase()}, ${i.color.toLowerCase()}, talla ${i.talla}`);
    const quien = nombre && ciudad ? `Me llamo ${nombre} y estoy en ${ciudad}.` : nombre ? `Me llamo ${nombre}.` : ciudad ? `Estoy en ${ciudad}.` : '';
    return ['¡Hola, INBOUND! Quiero hacer este pedido:', '', ...lines, '', `Total: ${n} ${n === 1 ? 'prenda' : 'prendas'}`,
      ...(quien ? [quien] : []), '¿Me confirman precio, envío y forma de pago?'].join('\n');
  }
  console.assert((() => { const s = items; items = [{ nombre: 'A', corte: 'Boxy fit', color: 'Negro', talla: 'M', cantidad: 2 }];
    const m = message({ nombre: 'Ana', ciudad: '' }), v = message({}); items = s;
    return m.includes('- 2 A, boxy fit, negro, talla M\n\nTotal: 2 prendas\nMe llamo Ana.\n¿Me') && !v.includes('Me llamo') && !v.includes('Estoy en'); })(), 'carrito: mensaje');

  // ---------- Estilos (los dos sitios comparten tokens: --ink, --white, --gray-text, --font) ----------
  const css = `
  .cart{position:fixed;inset:0 0 0 auto;width:min(420px,100%);height:100%;max-height:none;max-width:none;margin:0;padding:0;border:0;background:var(--white,#fff);color:var(--ink,#080808);font-family:var(--font,Arial,sans-serif)}
  .cart::backdrop{background:rgba(8,8,8,.6)}
  .cart-in{display:grid;grid-template-rows:auto 1fr auto;height:100%}
  .cart-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1.5px solid var(--ink,#080808)}
  .cart-head h2{margin:0;font-family:var(--display,Archivo,sans-serif);font-stretch:125%;font-weight:900;font-size:22px;text-transform:uppercase}
  .cart-list{list-style:none;margin:0;padding:8px 20px;overflow-y:auto}
  .cart-item{position:relative;display:grid;grid-template-columns:84px minmax(0,1fr);gap:8px 14px;align-content:start;padding:14px 0;border-bottom:1px solid rgba(0,0,0,.14)}
  .cart-item>*{grid-column:2}
  .cart-item .cart-foto{grid-area:1/1/4;width:84px;height:105px;object-fit:cover}
  .cart-item [data-act=quitar]{position:absolute;top:3px;right:-8px}
  .cart-item p{margin:0}
  .cart-name{padding-right:64px;font-weight:700}
  .cart-meta{font-size:14px;color:var(--gray-text,#6E6E6E)}
  .cart-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  .cart-datos{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .cart-datos label{display:grid;gap:4px;font-size:14px;color:var(--gray-text,#6E6E6E)}
  .cart-datos input{min-width:0}
  .cart-datos .cart-recordar{grid-column:1/-1;display:flex;align-items:center;gap:10px;min-height:44px;cursor:var(--c-toca,pointer)}
  .cart-recordar input{width:20px;height:20px;margin:0;accent-color:var(--ink,#080808)}
  .cart select,.cart input[type=text],.cart-qty output{min-height:44px;border:1.5px solid var(--ink,#080808);border-radius:999px;padding:0 14px;font:inherit;background:var(--white,#fff);color:inherit}
  .cart-qty{display:inline-flex;align-items:center;gap:4px}
  .cart-qty output{display:inline-flex;align-items:center;justify-content:center;min-width:52px;font-weight:700}
  .cart-b{min-height:44px;min-width:44px;padding:0 16px;border:1.5px solid var(--ink,#080808);border-radius:999px;background:var(--white,#fff);color:var(--ink,#080808);font:inherit;font-stretch:72%;font-weight:700;font-size:15px;cursor:var(--c-toca,pointer);text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
  .cart-b:hover{background:rgba(133,133,133,.16)}
  .cart-b.solid{background:var(--ink,#080808);color:var(--white,#fff)}
  .cart-b.solid:hover{opacity:.82}
  .cart-b:disabled{opacity:.4;cursor:not-allowed}
  .cart-b.link{border-color:transparent;padding:0 8px;text-decoration:underline}
  .cart-foot{display:grid;gap:10px;padding:16px 20px 20px;border-top:1.5px solid var(--ink,#080808)}
  .cart-foot p{margin:0;font-size:14px;color:var(--gray-text,#6E6E6E)}
  .cart-total{font-weight:700;color:var(--ink,#080808)!important;font-size:16px!important}
  .cart :focus-visible{outline:2px solid var(--ink,#080808);outline-offset:3px}
  .cart .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
  .cart-empty{padding:24px 0;color:var(--gray-text,#6E6E6E)}
  @media (pointer:coarse){html:has(.cart[open]){overflow:hidden}}   /* solo táctil: con ratón, quitar la barra de desplazamiento corre la página 15 px */
  /* entra y sale por la derecha, como el menú por la izquierda; sale más rápido */
  @media (prefers-reduced-motion:no-preference){
    .cart,.cart::backdrop{transition:translate .22s cubic-bezier(.23,1,.32,1),opacity .22s,display .22s allow-discrete,overlay .22s allow-discrete}
    .cart[open],.cart[open]::backdrop{transition-duration:.34s;transition-timing-function:cubic-bezier(.32,.72,0,1)}
    .cart:not([open]){translate:100% 0}
    .cart:not([open])::backdrop{opacity:0}
    @starting-style{.cart[open]{translate:100% 0}.cart[open]::backdrop{opacity:0}}
  }
  .c-in{display:inline-grid}
  .c-in>span{grid-area:1/1;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition:opacity .2s cubic-bezier(.23,1,.32,1),transform .2s cubic-bezier(.23,1,.32,1)}
  .c-hecho{opacity:0;transform:translateY(6px)}
  .c-ok .c-pedir{opacity:0;transform:translateY(-6px)}
  .c-ok .c-hecho{opacity:1;transform:none}
  .c-reg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5}
  .c-reg *{stroke-dasharray:1;stroke-dashoffset:1}
  .c-ok .c-reg *{stroke-dashoffset:0;transition:stroke-dashoffset .3s cubic-bezier(.23,1,.32,1) .08s}
  .c-ok .c-reg circle{transition-delay:.18s}
  @media (prefers-reduced-motion:reduce){.c-in>span,.c-reg *{transform:none!important;transition:opacity .2s!important;stroke-dashoffset:0}}
  .cart-paso{display:none;gap:12px}
  .cart.en-paso .cart-foot>:not(.cart-paso):not(.cart-total):not(.cart-legal){display:none}
  .cart.en-paso .cart-paso{display:grid}
  .cart-paso-t{display:flex;align-items:center;gap:10px;margin:0;font-family:var(--display,Archivo,sans-serif);font-stretch:125%;font-weight:900;font-size:18px;text-transform:uppercase;color:var(--ink,#080808)!important;outline:0}
  .cart-paso-t .c-reg{width:22px;height:22px;flex:none}
  .cart:not(.c-ok) .cart-paso-t .c-reg{display:none}
  .cart-paso ol{margin:0;padding-left:22px;display:grid;gap:6px;font-size:15px;color:var(--ink,#080808)}
  .cart-paso textarea{width:100%;box-sizing:border-box;border:1.5px solid var(--ink,#080808);border-radius:12px;padding:10px 12px;font:inherit;font-size:13px;line-height:1.4;resize:none;background:rgba(133,133,133,.08);color:inherit}
  .cart-paso-b{display:flex;flex-wrap:wrap;gap:8px}
  .cart-paso-b .solid{flex:1 1 100%}
  /* aparece como respuesta al toque: corto, sin hacer esperar. La marca de registro se dibuja como en «Añadido» */
  @media (prefers-reduced-motion:no-preference){.cart.en-paso .cart-paso{animation:paso-in .2s cubic-bezier(.23,1,.32,1)}}
  @keyframes paso-in{from{opacity:0;transform:translateY(6px)}}`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  // ---------- Panel ----------
  const dlg = document.createElement('dialog');
  dlg.className = 'cart'; dlg.setAttribute('aria-labelledby', 'cart-title');
  dlg.innerHTML = `<div class="cart-in">
    <div class="cart-head"><h2 id="cart-title">Tu pedido</h2><button class="cart-b" type="button" data-close>Cerrar</button></div>
    <ul class="cart-list" id="cart-list"></ul>
    <div class="cart-foot">
      <p class="cart-total" id="cart-total" aria-live="polite"></p>
      <div class="cart-datos">
        <label>Tu nombre (opcional)<input type="text" id="cart-nombre" autocomplete="given-name" maxlength="40"></label>
        <label>Ciudad (opcional)<input type="text" id="cart-ciudad" autocomplete="address-level2" maxlength="40"></label>
        <label class="cart-recordar"><input type="checkbox" id="cart-recordar">Recordar mi nombre y ciudad en este navegador</label>
      </div>
      <p id="cart-note">El pedido va escrito en el mensaje. El precio y el envío te los confirmamos por chat.</p>
      ${WHATSAPP ? '<a class="cart-b solid" id="cart-wa" target="_blank" rel="noopener">Enviar por WhatsApp</a>' : ''}
      <button class="cart-b${WHATSAPP ? '' : ' solid'}" type="button" id="cart-ig">Enviar por Instagram</button>
      <p id="cart-status" role="status"></p>
      <div class="cart-paso" id="cart-paso">
        <p class="cart-paso-t" id="cart-paso-t" tabindex="-1"><svg class="c-reg" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1v16M1 9h16" pathLength="1"/><circle cx="9" cy="9" r="5" pathLength="1"/></svg><span id="cart-paso-txt"></span></p>
        <ol>
          <li id="cart-paso-1"></li>
          <li>En nuestro perfil toca <strong>Mensaje</strong>.</li>
          <li id="cart-paso-3"></li>
        </ol>
        <label class="sr-only" for="cart-texto">Tu pedido</label>
        <textarea id="cart-texto" rows="5" readonly></textarea>
        <div class="cart-paso-b">
          <a class="cart-b solid" id="cart-ig-ir" href="${INSTAGRAM}" target="_blank" rel="noopener">Abrir Instagram</a>
          <button class="cart-b" type="button" id="cart-copiar">Copiar de nuevo</button>
          <button class="cart-b link" type="button" id="cart-volver">Volver al pedido</button>
        </div>
        <p id="cart-paso-status" role="status"></p>
      </div>
      <p class="cart-legal">Al enviarlo aceptas los <a href="${LEGAL}terminos.html">términos</a> y la <a href="${LEGAL}privacidad.html">política de datos personales</a>.</p>
    </div></div>`;
  const $ = (id) => dlg.querySelector('#' + id);
  const limpio = (id) => $(id).value.replace(/\s+/g, ' ').trim();
  const datos = () => ({ nombre: limpio('cart-nombre'), ciudad: limpio('cart-ciudad') });
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function render() {
    const list = $('cart-list');
    list.innerHTML = items.length ? items.map((i, n) => `<li class="cart-item">
      ${PRODUCTOS[i.diseno] ? `<img class="cart-foto" src="${principal(PRODUCTOS[i.diseno])}" alt="" width="1000" height="1250">` : ''}
      <p class="cart-name">${esc(i.nombre)}</p>
      <p class="cart-meta">${esc(i.corte)} · ${esc(i.color)}</p>
      <div class="cart-row">
        <label class="sr-only" for="cart-t${n}">Talla de ${esc(i.nombre)}</label>
        <select id="cart-t${n}" data-i="${n}" data-act="talla">
          ${i.talla ? '' : '<option value="" selected>Elige talla</option>'}
          ${TALLAS.map(t => `<option${t === i.talla ? ' selected' : ''}>${t}</option>`).join('')}
        </select>
        <span class="cart-qty" role="group" aria-label="Cantidad de ${esc(i.nombre)}">
          <button class="cart-b" type="button" data-i="${n}" data-act="menos" aria-label="Una menos">−</button>
          <output aria-live="polite">${i.cantidad}</output>
          <button class="cart-b" type="button" data-i="${n}" data-act="mas" aria-label="Una más"${i.cantidad >= MAX ? ' disabled' : ''}>+</button>
        </span>
        <button class="cart-b link" type="button" data-i="${n}" data-act="quitar">Quitar</button>
      </div></li>`).join('') : '<li class="cart-empty">Aún no has añadido nada.</li>';
    const n = total(), missing = items.some(i => !i.talla);
    $('cart-total').textContent = n ? `${n} ${n === 1 ? 'prenda' : 'prendas'}` : '';
    $('cart-note').textContent = missing ? 'Elige la talla de cada prenda para enviar el pedido.' : 'El pedido va escrito en el mensaje. El precio y el envío te los confirmamos por chat.';
    $('cart-ig').disabled = !n || missing;
    paso(false);
    syncWa();
    contar(n);
    document.querySelectorAll('[data-cart-open]').forEach(el => el.setAttribute('aria-label', `Carrito, ${n} ${n === 1 ? 'prenda' : 'prendas'}`));
  }

  // la barra dice «Carrito» a secas hasta la primera prenda (25-12): la palabra se corre, le hace sitio al número y después este rueda con cada cambio
  let antes = null;
  function contar(n) {
    const el = document.querySelector('[data-cart-count]'), palabra = el.previousElementSibling;
    if (n === antes) return;
    const era = antes, x = palabra.getBoundingClientRect().left;
    antes = n; el.hidden = !n;
    rodar(el.firstElementChild, era || n, n, n > era ? 1 : -1);
    if (era === null || (era && n) || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const o = { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' };
    palabra.animate([{ transform: `translateX(${x - palabra.getBoundingClientRect().left}px)` }, { transform: 'none' }], o);
    if (n) el.animate([{ opacity: 0, transform: 'translateY(70%)' }, { opacity: 1, transform: 'none' }], { ...o, delay: 110, fill: 'backwards' });
  }

  // WhatsApp sí acepta el texto en el enlace (wa.me/?text=): se rehace con cada cambio del pedido o de los datos
  function syncWa() {
    const wa = $('cart-wa'); if (!wa) return;
    if (!total() || items.some(i => !i.talla)) { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); }
    else { wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`; wa.removeAttribute('aria-disabled'); }
  }
  // «Recordar»: se guardan en este navegador solo con la casilla marcada; al desmarcarla se borran
  const recordar = () => { try {
    if ($('cart-recordar').checked) localStorage.setItem(KEY_DATOS, JSON.stringify(datos())); else localStorage.removeItem(KEY_DATOS);
  } catch { /* almacenamiento bloqueado */ } };
  try {
    const d = JSON.parse(localStorage.getItem(KEY_DATOS));
    if (d && typeof d === 'object') {
      ['nombre', 'ciudad'].forEach(k => { if (typeof d[k] === 'string') $('cart-' + k).value = d[k].slice(0, 40); });
      $('cart-recordar').checked = true;
    }
  } catch { /* nada guardado o almacenamiento bloqueado */ }
  dlg.addEventListener('input', (e) => { if (e.target.closest('.cart-datos')) { syncWa(); recordar(); } });

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg || e.target.closest('[data-close]')) { dlg.close(); return; }
    const b = e.target.closest('[data-act]'); if (!b || b.tagName === 'SELECT') return;
    const i = items[+b.dataset.i]; if (!i) return;
    if (b.dataset.act === 'mas') i.cantidad = Math.min(MAX, i.cantidad + 1);
    if (b.dataset.act === 'menos') i.cantidad -= 1;
    if (b.dataset.act === 'quitar' || i.cantidad < 1) items.splice(items.indexOf(i), 1);
    save(); render();
    // el foco no se pierde al redibujar la lista
    (dlg.querySelector(`[data-i="${b.dataset.i}"][data-act="${b.dataset.act}"]`) || $('cart-title').closest('.cart-head').querySelector('[data-close]')).focus();
  });
  dlg.addEventListener('change', (e) => {
    const s = e.target.closest('select[data-act=talla]'); if (!s) return;
    const i = items[+s.dataset.i]; i.talla = s.value;
    // si ya había una línea igual con esa talla, se suman
    const twin = items.find(x => x !== i && same(x, i));
    if (twin) { twin.cantidad = Math.min(MAX, twin.cantidad + i.cantidad); items.splice(items.indexOf(i), 1); }
    save(); render();
  });

  // Instagram no acepta el texto en el enlace: el pedido se copia y la persona lo pega en el DM. Antes de llevarla
  // a Instagram se le explica cómo, y ella abre Instagram con su propio toque (un enlace, no window.open tras una
  // espera: los navegadores del celular bloquean abrir otra app si no viene directo de un toque)
  const copiar = async (text) => { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } };
  function paso(on, copied) {
    if (!on) { dlg.classList.remove('en-paso', 'c-ok'); return; }
    $('cart-texto').value = message();
    $('cart-paso-txt').textContent = copied ? 'Tu pedido está copiado' : 'Copia tu pedido';
    // en el celular se mantiene pulsado; en el computador, teclado
    const tactil = matchMedia('(pointer: coarse)').matches;
    $('cart-paso-1').innerHTML = copied ? 'Toca <strong>Abrir Instagram</strong>.'
      : tactil ? 'Mantén pulsado el texto de abajo, elige <strong>Copiar</strong> y toca <strong>Abrir Instagram</strong>.'
      : 'Copia el texto de abajo (ya está seleccionado) con <strong>Ctrl+C</strong> o <strong>⌘C</strong> y abre Instagram.';
    $('cart-paso-3').innerHTML = tactil ? 'Mantén pulsado el campo de texto, elige <strong>Pegar</strong> y envíalo.'
      : 'Pega el pedido con <strong>Ctrl+V</strong> o <strong>⌘V</strong> y envíalo.';
    $('cart-paso-status').textContent = '';
    dlg.classList.remove('c-ok'); dlg.classList.add('en-paso');
    void dlg.offsetWidth; if (copied) dlg.classList.add('c-ok');   // la marca se dibuja solo si de verdad se copió
    $('cart-paso-t').focus();
    if (!copied) $('cart-texto').select();
  }
  $('cart-ig').addEventListener('click', async () => { paso(true, await copiar(message())); });
  $('cart-copiar').addEventListener('click', async () => {
    const ok = await copiar($('cart-texto').value);
    if (!ok) $('cart-texto').select();
    $('cart-paso-status').textContent = ok ? 'Copiado otra vez.' : (matchMedia('(pointer: coarse)').matches ? 'No se pudo copiar. Mantén pulsado el texto y elige Copiar.' : 'No se pudo copiar. El texto ya está seleccionado: cópialo con Ctrl+C o ⌘C.');
  });
  $('cart-volver').addEventListener('click', () => { paso(false); $('cart-ig').focus(); });

  function open() { $('cart-status').textContent = ''; render(); if (!dlg.open) dlg.showModal(); }
  // El botón que añadió dice «Añadido» y dibuja una marca de registro; el carrito no se abre solo (25-12): el número de la barra sube
  function confirmar(btn) {
    const label = btn.querySelector('.c-pedir')?.textContent ?? btn.textContent;
    btn.innerHTML = `<span class="c-in"><span class="c-pedir"></span><span class="c-hecho" aria-hidden="true"><svg class="c-reg" viewBox="0 0 18 18"><path d="M9 1v16M1 9h16" pathLength="1"/><circle cx="9" cy="9" r="5" pathLength="1"/></svg>Añadido</span></span>`;
    const pedir = btn.querySelector('.c-pedir'); pedir.textContent = label;
    void btn.offsetWidth; btn.classList.add('c-ok');
    clearTimeout(btn._vuelta);
    // si la página cambió el texto mientras tanto (talla nueva), ya no hay nada que devolver
    btn._vuelta = setTimeout(() => { btn.classList.remove('c-ok'); if (btn.contains(pedir)) setTimeout(() => { if (!btn.classList.contains('c-ok') && btn.contains(pedir)) btn.textContent = pedir.textContent; }, 220); }, 2000);
  }
  function add(line, btn) {
    const l = { diseno: String(line.diseno), nombre: String(line.nombre), corte: String(line.corte), color: String(line.color || 'Negro'),
      talla: TALLAS.includes(line.talla) ? line.talla : null, cantidad: Math.min(MAX, Math.max(1, Math.round(+line.cantidad) || 1)) };
    const twin = items.find(x => same(x, l));
    if (twin) twin.cantidad = Math.min(MAX, twin.cantidad + l.cantidad); else items.push(l);
    save(); render(); confirmar(btn);
    aviso.textContent = ''; setTimeout(() => { aviso.textContent = `${l.nombre}, talla ${l.talla}, en tu carrito`; }, 60);   // vacío antes, para que se lea también al repetir
  }

  const aviso = document.createElement('p'); aviso.className = 'sr-only'; aviso.setAttribute('role', 'status');
  function mount() {
    document.body.append(dlg, aviso);
    document.querySelectorAll('[data-cart-open]').forEach(el => el.addEventListener('click', open));
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // otra pestaña cambió el carrito
  addEventListener('storage', (e) => { if (e.key === KEY) { items = parse(e.newValue); render(); } });
  window.InboundCart = { add, open };
})();
