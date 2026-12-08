/* Animaciones discretas: números que cuentan, anillos y barras que se llenan,
   tarjetas que entran en cascada, botones que se hunden y una chispa al terminar algo.
   Todo se apaga si el teléfono pide "reducir movimiento". */

const ANI_NUM = '.vh1 b,.dvst b,.kpi .big,.ddk b,.avbn b,.avbig b,.agsum b,.ddhero b,.dvnd b,.dvlate > b,.dvucd';
const ANI_IN = '.card,.srow,.sgcard,.dvr,.dvrt,.agi,.ozc,.vz,.vzm,.agnx,.ozona,.osec.item,.vt,.ddal button';

/* cuenta de 0 al número que ya está escrito, conservando lo que lo rodea (%, /102, km) */
function aniCount(el) {
  if (el.dataset.cu) return;
  el.dataset.cu = 1;
  const node = [...el.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.nodeValue));
  if (!node) return;
  const m = node.nodeValue.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/s);
  if (!m) return;
  const dec = (m[2].split('.')[1] || '').length,
    to = parseFloat(m[2].replace(/,/g, ''));
  if (!(to > 1)) return;
  const t0 = performance.now(),
    dur = Math.min(900, 450 + to * 4),
    put = (v) => (node.nodeValue = m[1] + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-US')) + m[3]);
  put(0);
  const step = (now) => {
    const k = Math.max(0, Math.min(1, (now - t0) / dur)),
      e = 1 - Math.pow(1 - k, 3);
    put(to * e);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
/* anillos: el trazo arranca vacío y se llena hasta su valor */
function aniRing(c) {
  if (c.dataset.cu) return;
  c.dataset.cu = 1;
  const to = c.getAttribute('stroke-dashoffset'),
    C = parseFloat(c.getAttribute('stroke-dasharray'));
  if (to == null || !C) return;
  c.style.transition = 'none';
  c.setAttribute('stroke-dashoffset', C);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      c.style.transition = 'stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)';
      c.setAttribute('stroke-dashoffset', to);
    }),
  );
}
function vLiven(root) {
  if (!root || RM()) return;
  root.querySelectorAll(ANI_NUM).forEach(aniCount);
  root.querySelectorAll('circle.ringp').forEach(aniRing);
  root.classList.remove('aniin');
  void root.offsetWidth;
  root.classList.add('aniin');
  let i = 0;
  root.querySelectorAll(ANI_IN).forEach((el) => {
    if (el.closest('[hidden]') || i > 14) return;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = 'lvIn .34s ease ' + Math.min(i * 40, 560) + 'ms both';
    i++;
  });
  setTimeout(() => root.classList.remove('aniin'), 1200);
}
/* solo al entrar a una pestaña o abrir una ventana, no en cada refresco */
let aniLast = '';
function aniTab(t) {
  if (t === aniLast) return;
  aniLast = t;
  vLiven(panel);
}
(function () {
  const box = $('mbox');
  if (!box || typeof MutationObserver === 'undefined') return;
  let open = false;
  new MutationObserver(() => {
    const vis = $('modal').style.display === 'flex';
    if (vis && !open) setTimeout(() => vLiven(box), 0);
    open = vis;
  }).observe($('modal'), { attributes: true, attributeFilter: ['style'] });
})();

/* chispa: un estallido pequeño de puntos verdes y blancos desde donde se tocó */
let aniPt = null;
addEventListener('pointerdown', (e) => (aniPt = [e.clientX, e.clientY, Date.now()]), true);
function spark(x, y) {
  if (RM()) return;
  if (x == null) {
    const p = aniPt && Date.now() - aniPt[2] < 4000 ? aniPt : [innerWidth / 2, innerHeight * 0.55];
    x = p[0];
    y = p[1];
  }
  const w = document.createElement('div');
  w.className = 'spark';
  w.style.left = x + 'px';
  w.style.top = y + 'px';
  const C = ['#1a9d2b', '#00923f', '#f2f2f2', '#ce1126', '#1a9d2b', '#7bd389'];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement('i'),
      a = (i / 14) * Math.PI * 2 + Math.random() * 0.4,
      d = 38 + Math.random() * 34;
    s.style.background = C[i % C.length];
    s.style.setProperty('--x', Math.cos(a) * d + 'px');
    s.style.setProperty('--y', Math.sin(a) * d + 'px');
    w.appendChild(s);
  }
  document.body.appendChild(w);
  setTimeout(() => w.remove(), 900);
  try {
    navigator.vibrate && navigator.vibrate(18);
  } catch (e) {}
}
/* gestoría que pasa a resuelta */
(function () {
  const f0 = setEt;
  setEt = function (c, et, txt) {
    const was = typeof et3 === 'function' ? et3(c) : '';
    const r = f0.apply(this, arguments);
    try {
      if (ETST[et] === 'res' && was !== 'res') spark();
    } catch (e) {}
    return r;
  };
})();
