// Aviso de carga del visor 3D: una pasada de racleta de serigrafía. La hoja (raya vertical) avanza con lo descargado
// y deja tinta detrás; si el servidor no dice el tamaño, repite pasadas. Va en una franja al pie de la vista, así la
// prenda que ya se veía sigue a la vista (atenuada) mientras llega la nueva.
const CSS = `
.carga{position:absolute;left:0;right:0;bottom:0;z-index:3;display:grid;gap:8px;padding:12px 12px 14px;background:#EEEBE6;color:#080808;
  font:500 12px/1.3 "Martian Mono",ui-monospace,Consolas,monospace;font-stretch:75%;letter-spacing:.02em;text-transform:uppercase;
  font-variant-numeric:tabular-nums;pointer-events:none;transition:opacity .2s cubic-bezier(.23,1,.32,1)}
.carga[hidden]{display:none}
.carga.fuera{opacity:0}
.carga-txt{display:flex;justify-content:space-between;gap:12px;margin:0}
.carga-pista{position:relative;height:4px;background:rgba(8,8,8,.1)}
.carga-tinta{position:absolute;inset:0;background:#080808;transform-origin:left;transform:scaleX(var(--p,0));transition:transform .3s cubic-bezier(.23,1,.32,1)}
.carga-carro{position:absolute;top:-6px;bottom:-6px;left:0;width:100%;transform:translateX(calc(var(--p,0) * 100%));transition:transform .3s cubic-bezier(.23,1,.32,1)}
.carga-carro::before{content:"";position:absolute;top:0;bottom:0;left:-1.5px;width:3px;background:#080808}
.sin-total .carga-tinta{animation:carga-tinta 1.3s cubic-bezier(.65,0,.35,1) infinite}
.sin-total .carga-carro{animation:carga-carro 1.3s cubic-bezier(.65,0,.35,1) infinite}
@keyframes carga-tinta{0%{transform:scaleX(0);opacity:1}80%{transform:scaleX(1);opacity:1}100%{transform:scaleX(1);opacity:0}}
@keyframes carga-carro{0%{transform:translateX(0)}80%,100%{transform:translateX(100%)}}
.carga-atenua>canvas{opacity:.45!important;transition:opacity .25s cubic-bezier(.23,1,.32,1)}
@media (prefers-reduced-motion:reduce){.carga,.carga *{animation:none!important;transition:none!important}}
`;
const MIN = 400;   // una vez a la vista, se queda al menos esto: si no, parpadea

export function crearCarga(stage) {
  if (!document.getElementById('carga-css')) document.head.insertAdjacentHTML('beforeend', `<style id="carga-css">${CSS}</style>`);
  stage.insertAdjacentHTML('beforeend', '<div class="carga" role="status" hidden><div class="carga-pista" aria-hidden="true"><i class="carga-tinta"></i><i class="carga-carro"></i></div><p class="carga-txt"><span class="carga-que"></span><span class="carga-pct" aria-hidden="true"></span></p></div>');
  const el = stage.lastElementChild, que = el.querySelector('.carga-que'), pct = el.querySelector('.carga-pct');
  let espera = 0, cierre = 0, desde = 0;
  const visible = () => !el.hidden && !el.classList.contains('fuera');
  // p de 0 a 1; null si no se sabe el tamaño
  function pintar(p) {
    el.classList.toggle('sin-total', p == null);
    if (p != null) el.style.setProperty('--p', p);
    pct.textContent = p == null ? '' : `${Math.round(p * 100)} %`;
  }
  return {
    // Muestra el aviso si la carga sigue pasados `tras` ms. `atenuar`: hay una prenda a la vista que va a cambiar
    esperar(texto, { tras = 150, p = null, atenuar = false } = {}) {
      clearTimeout(espera); clearTimeout(cierre);
      que.textContent = texto;
      const mostrar = () => {
        if (!visible()) { el.style.setProperty('--p', 0); desde = performance.now(); }
        el.classList.remove('fuera'); el.hidden = false;
        stage.classList.toggle('carga-atenua', atenuar);
        pintar(p);
      };
      visible() || tras <= 0 ? mostrar() : (espera = setTimeout(mostrar, tras));
    },
    progreso(p) { if (!el.hidden) pintar(p); },
    // Terminó. `ya`: sin pasada final (hubo un error y la página pone su mensaje)
    fin(ya = false) {
      clearTimeout(espera); clearTimeout(cierre);
      if (el.hidden) return;
      const quitar = () => { el.hidden = true; el.classList.remove('fuera'); stage.classList.remove('carga-atenua'); };
      if (ya) { quitar(); return; }
      pintar(1);
      cierre = setTimeout(() => {
        el.classList.add('fuera'); stage.classList.remove('carga-atenua');
        cierre = setTimeout(quitar, 200);
      }, Math.max(150, MIN - (performance.now() - desde)));
    },
  };
}
