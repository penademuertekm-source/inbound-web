// Carrito de INBOUND, compartido por la portada y el estudio 3D. Sin servidor ni pagos: el pedido se envía como mensaje
// por WhatsApp o Instagram y el precio y la entrega se confirman por chat. Se guarda en localStorage (si el navegador lo
// bloquea, el carrito funciona igual mientras la página esté abierta).
(() => {
  const WHATSAPP = '';   // número con prefijo de país, solo dígitos (p. ej. 57300…). Vacío: el botón de WhatsApp no se muestra
  const INSTAGRAM = 'https://ig.me/m/inbound.st';
  const TALLAS = ['S', 'M', 'L', 'XL'];   // provisional hasta que el cliente confirme las tallas
  const KEY = 'inbound-carrito';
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

  function message() {
    const lines = items.map(i => `• ${i.cantidad} × ${i.nombre} · ${i.corte} · ${i.color} · Talla ${i.talla}`);
    return ['INBOUND – Pedido', ...lines, `Total: ${total()} ${total() === 1 ? 'unidad' : 'unidades'}`].join('\n');
  }
  console.assert((() => { const s = items; items = [{ nombre: 'A', corte: 'Boxy fit', color: 'Negro', talla: 'M', cantidad: 2 }]; const m = message(); items = s; return m.endsWith('Total: 2 unidades'); })(), 'carrito: mensaje');

  // ---------- Estilos (los dos sitios comparten tokens: --ink, --white, --gray-text, --font) ----------
  const css = `
  .cart{position:fixed;inset:0 0 0 auto;width:min(420px,100%);height:100%;max-height:none;max-width:none;margin:0;padding:0;border:0;background:var(--white,#fff);color:var(--ink,#080808);font-family:var(--font,Arial,sans-serif)}
  .cart::backdrop{background:rgba(8,8,8,.6)}
  .cart-in{display:grid;grid-template-rows:auto 1fr auto;height:100%}
  .cart-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;border-bottom:1.5px solid var(--ink,#080808)}
  .cart-head h2{margin:0;font-family:var(--display,Archivo,sans-serif);font-stretch:125%;font-weight:900;font-size:22px;text-transform:uppercase}
  .cart-list{list-style:none;margin:0;padding:8px 20px;overflow-y:auto}
  .cart-item{display:grid;gap:8px;padding:14px 0;border-bottom:1px solid rgba(0,0,0,.14)}
  .cart-item p{margin:0}
  .cart-name{font-weight:700}
  .cart-meta{font-size:14px;color:var(--gray-text,#6E6E6E)}
  .cart-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
  .cart select,.cart-qty output{min-height:44px;border:1.5px solid var(--ink,#080808);border-radius:999px;padding:0 14px;font:inherit;background:var(--white,#fff);color:inherit}
  .cart-qty{display:inline-flex;align-items:center;gap:4px}
  .cart-qty output{display:inline-flex;align-items:center;justify-content:center;min-width:52px;font-weight:700}
  .cart-b{min-height:44px;min-width:44px;padding:0 16px;border:1.5px solid var(--ink,#080808);border-radius:999px;background:var(--white,#fff);color:var(--ink,#080808);font:inherit;font-stretch:72%;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}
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
  @media (prefers-reduced-motion:no-preference){.cart[open]{animation:cart-in .22s cubic-bezier(.2,.8,.2,1)}}
  @keyframes cart-in{from{transform:translateX(24px);opacity:.6}}`;
  const style = document.createElement('style'); style.textContent = css; document.head.append(style);

  // ---------- Panel ----------
  const dlg = document.createElement('dialog');
  dlg.className = 'cart'; dlg.setAttribute('aria-labelledby', 'cart-title');
  dlg.innerHTML = `<div class="cart-in">
    <div class="cart-head"><h2 id="cart-title">Tu pedido</h2><button class="cart-b" type="button" data-close>Cerrar</button></div>
    <ul class="cart-list" id="cart-list"></ul>
    <div class="cart-foot">
      <p class="cart-total" id="cart-total" aria-live="polite"></p>
      <p id="cart-note">El precio y la entrega te los confirmamos por chat.</p>
      ${WHATSAPP ? '<a class="cart-b solid" id="cart-wa" target="_blank" rel="noopener">Enviar por WhatsApp</a>' : ''}
      <button class="cart-b${WHATSAPP ? '' : ' solid'}" type="button" id="cart-ig">Enviar por Instagram</button>
      <p id="cart-status" role="status"></p>
    </div></div>`;
  const $ = (id) => dlg.querySelector('#' + id);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function render() {
    const list = $('cart-list');
    list.innerHTML = items.length ? items.map((i, n) => `<li class="cart-item">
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
    $('cart-note').textContent = missing ? 'Elige la talla de cada prenda para enviar el pedido.' : 'El precio y la entrega te los confirmamos por chat.';
    const off = !n || missing;
    $('cart-ig').disabled = off;
    const wa = $('cart-wa');
    if (wa) {
      if (off) { wa.removeAttribute('href'); wa.setAttribute('aria-disabled', 'true'); }
      else { wa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message())}`; wa.removeAttribute('aria-disabled'); }
    }
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = n; });
    document.querySelectorAll('[data-cart-open]').forEach(el => el.setAttribute('aria-label', `Carrito, ${n} ${n === 1 ? 'prenda' : 'prendas'}`));
  }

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

  $('cart-ig').addEventListener('click', async () => {
    const text = message(), status = $('cart-status');
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch { /* sin permiso de portapapeles */ }
    window.open(INSTAGRAM, '_blank', 'noopener');
    status.textContent = copied ? 'Pedido copiado. Pégalo en el chat de Instagram.' : 'No se pudo copiar el pedido. Cópialo de aquí y pégalo en el chat:\n' + text;
    status.style.whiteSpace = 'pre-line';
  });

  function open() { $('cart-status').textContent = ''; render(); if (!dlg.open) dlg.showModal(); }
  function add(line) {
    const l = { diseno: String(line.diseno), nombre: String(line.nombre), corte: String(line.corte), color: String(line.color || 'Negro'),
      talla: TALLAS.includes(line.talla) ? line.talla : null, cantidad: Math.min(MAX, Math.max(1, Math.round(+line.cantidad) || 1)) };
    const twin = items.find(x => same(x, l));
    if (twin) twin.cantidad = Math.min(MAX, twin.cantidad + l.cantidad); else items.push(l);
    save(); open();
  }

  function mount() {
    document.body.append(dlg);
    document.querySelectorAll('[data-cart-open]').forEach(el => el.addEventListener('click', open));
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  // otra pestaña cambió el carrito
  addEventListener('storage', (e) => { if (e.key === KEY) { items = parse(e.newValue); render(); } });
  window.InboundCart = { add, open };
})();
