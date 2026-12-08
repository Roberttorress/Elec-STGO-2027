/* Armazón de la pantalla: pestañas, panel deslizable, ventanas, avisos y animaciones. */

const panel = $('panel');
let tab = 'hoy';
document.querySelectorAll('#tabs button').forEach(
  (b) =>
    (b.onclick = () => {
      if (street.on) return;
      if (b.dataset.t === 'hoy') goHome();
      else {
        tab = b.dataset.t;
        render();
      }
    }),
);
function stat(t, keep) {
  const g = $('gst');
  g.textContent = t;
  g.classList.remove('hide');
  clearTimeout(g._t);
  if (!keep) g._t = setTimeout(() => g.classList.add('hide'), 4000);
}
function applyHC() {
  document.documentElement.classList.toggle('hc', !!S.prefs.hc);
}
let wl = null;
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator) {
      wl = await navigator.wakeLock.request('screen');
    } else if (wl) {
      wl.release();
      wl = null;
    }
  } catch (e) {}
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && street.on) wake(true);
});
$('photo').onclick = () => ($('photo').style.display = 'none');
(function () {
  const close = () => {
    closeModal();
  };
  $('mclose').onclick = close;
  $('pclose').onclick = (e) => {
    e.stopPropagation();
    $('photo').style.display = 'none';
  };
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if ($('photo').style.display && $('photo').style.display !== 'none') {
      $('photo').style.display = 'none';
    } else if ($('modal').style.display === 'flex') {
      close();
    } else if ($('pop').style.display === 'block') {
      $('pop').style.display = 'none';
    }
  });
})();
/* hoja de abajo arrastrable (iPhone); el mapa no se estira mientras se mueve */
(function () {
  const mq = matchMedia('(max-width:999px) and (min-height:501px)'),
    side = $('side'),
    app = $('app');
  if (!side) return;
  const g = document.createElement('div');
  g.id = 'grab';
  g.setAttribute('aria-label', 'Arrastra para ver más o menos mapa');
  side.insertBefore(g, side.firstChild);
  const pts = () => {
    const H_ = app.clientHeight,
      t = $('tabs').offsetHeight;
    return { min: t + 26, mid: Math.round(H_ * 0.55), max: H_ - 110 };
  };
  let st = (S.prefs && S.prefs.sheet) || 'mid',
    tmr = 0,
    frozen = false;
  const recenter = (nh) => {
    const c = unproj(W / 2, nh / 2);
    view.lon = c[0];
    view.lat = c[1];
  };
  const freeze = () => {
    const hf = app.clientHeight;
    if (frozen && cv.clientHeight === hf) return;
    cv.style.bottom = 'auto';
    cv.style.height = hf + 'px';
    recenter(hf);
    frozen = true;
    resize();
  };
  const settle = () => {
    cv.style.height = '';
    cv.style.bottom = '';
    const nh = cv.clientHeight;
    if (nh && nh !== H) {
      recenter(nh);
    }
    frozen = false;
    resize();
  };
  const apply = (h, anim) => {
    clearTimeout(tmr);
    if (anim) {
      freeze();
      side.style.transition = 'height .26s cubic-bezier(.2,.8,.2,1)';
      side.style.height = h + 'px';
      tmr = setTimeout(settle, 300);
    } else {
      side.style.transition = 'none';
      side.style.height = h + 'px';
      settle();
    }
  };
  const snap = (s) => {
    st = s;
    S.prefs.sheet = s;
    save();
    side.classList.toggle('sheetmin', s === 'min');
    document.body.classList.toggle('sheetmax', s === 'max' && mq.matches);
    if (mq.matches) apply(pts()[s], true);
  };
  const set = () => {
    document.body.classList.toggle('sheetmax', st === 'max' && mq.matches);
    if (mq.matches) {
      side.classList.toggle('sheetmin', st === 'min');
      apply(pts()[st], false);
    } else {
      side.style.height = '';
      side.classList.remove('sheetmin');
      settle();
    }
  };
  let y0 = null,
    h0 = 0,
    moved = false,
    t0 = 0;
  const down = (e) => {
    if (!mq.matches) return;
    y0 = e.clientY;
    h0 = side.offsetHeight;
    moved = false;
    t0 = Date.now();
    side.style.transition = 'none';
    clearTimeout(tmr);
    freeze();
  };
  const move = (e) => {
    if (y0 == null) return;
    const d = y0 - e.clientY;
    if (Math.abs(d) > 4) moved = true;
    const P = pts();
    if (side.classList.contains('sheetmin') && d > 4) side.classList.remove('sheetmin');
    side.style.height = Math.max(P.min, Math.min(P.max, h0 + d)) + 'px';
    if (e.cancelable) e.preventDefault();
  };
  const up = (e) => {
    if (y0 == null) return;
    const P = pts(),
      h = side.offsetHeight,
      dt = Date.now() - t0;
    y0 = null;
    if (!moved) {
      snap(st === 'min' ? 'mid' : st === 'mid' ? 'min' : 'mid');
      return;
    }
    const v = (h - h0) / Math.max(1, dt);
    let s;
    if (Math.abs(v) > 0.6) s = v > 0 ? (h0 < P.mid - 10 ? 'mid' : 'max') : h0 > P.mid + 10 ? 'mid' : 'min';
    else s = ['min', 'mid', 'max'].reduce((a, b) => (Math.abs(P[b] - h) < Math.abs(P[a] - h) ? b : a));
    snap(s);
  };
  g.addEventListener('pointerdown', (e) => {
    try {
      g.setPointerCapture(e.pointerId);
    } catch (_) {}
    down(e);
  });
  g.addEventListener('pointermove', move);
  g.addEventListener('pointerup', up);
  g.addEventListener('pointercancel', up);
  document.querySelectorAll('#tabs button').forEach((b) =>
    b.addEventListener('click', () => {
      if (st === 'min' && mq.matches) snap('mid');
    }),
  );
  addEventListener('resize', () => setTimeout(set, 80));
  window.__sheet = snap;
  set();
})();
/* aviso de estado del mapa: se desvanece solo */
(function () {
  const g = $('gst');
  if (!g) return;
  let t = 0;
  const show = () => {
    g.style.opacity = 1;
    clearTimeout(t);
    t = setTimeout(() => (g.style.opacity = 0), 4500);
  };
  new MutationObserver(show).observe(g, { childList: true, characterData: true, subtree: true });
  show();
})();
/* transiciones */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let _mcT = 0;
function closeModal() {
  const m = $('modal'),
    b = $('mbox');
  if (m.style.display !== 'flex') return;
  if (RM()) {
    m.style.display = 'none';
    return;
  }
  const ref = b.firstElementChild;
  m.classList.add('closing');
  clearTimeout(_mcT);
  _mcT = setTimeout(() => {
    m.classList.remove('closing');
    if (b.firstElementChild === ref) m.style.display = 'none';
  }, 220);
}
new MutationObserver(() => {
  const m = $('modal');
  if (m.classList.contains('closing')) {
    clearTimeout(_mcT);
    m.classList.remove('closing');
    m.style.display = 'flex';
  }
}).observe($('mbox'), { childList: true });
const TORD = ['hoy', 'cal', 'dd', 'av', 'cap', 'mas'];
let _lt = null,
  _lc = null;
function animIn(el, cls) {
  if (RM()) return;
  el.classList.remove('inR', 'inL', 'inF');
  void el.offsetWidth;
  el.classList.add(cls);
}
function tabAnim() {
  let c = null;
  if (_lt !== null && _lt !== tab) c = TORD.indexOf(tab) > TORD.indexOf(_lt) ? 'inR' : 'inL';
  else if (_lt === tab && tab === 'hoy' && _lc !== cur) c = cur ? 'inR' : 'inL';
  _lt = tab;
  _lc = cur;
  if (c) animIn(panel, c);
}
/* Jorgito se esconde mientras la tarjeta de sección está abierta */
(function () {
  const p = $('pop');
  if (!p) return;
  new MutationObserver(() => document.body.classList.toggle('popopen', p.style.display === 'block')).observe(p, {
    attributes: true,
    attributeFilter: ['style'],
  });
})();
const RMO = matchMedia('(prefers-reduced-motion: reduce)').matches;
function liven(root) {
  if (RMO || !root) return;
  root.querySelectorAll('.avbig b,.kpi .big,.avk b,.avt b,.avv em b,.mvk b').forEach((el) => {
    const txt = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null;
    if (!txt) return;
    const raw = txt.textContent,
      m = raw.match(/^([\d,]+)(.*)$/);
    if (!m) return;
    const to = +m[1].replace(/,/g, '');
    if (!to || to > 99999) return;
    const t0 = performance.now(),
      dur = 650;
    const step = (n) => {
      const k = Math.min(1, (n - t0) / dur),
        e = 1 - Math.pow(1 - k, 3);
      txt.textContent = Math.round(to * e).toLocaleString('es-MX') + m[2];
      if (k < 1) requestAnimationFrame(step);
    };
    txt.textContent = '0' + m[2];
    requestAnimationFrame(step);
  });
  root.querySelectorAll('.bar i,.avbar i,.avplan i,.avt i,.pgrid i,.sgs i').forEach((el, i) => {
    const w = el.style.width;
    if (!w) return;
    el.style.transition = 'none';
    el.style.width = '0';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.style.transition = 'width .7s cubic-bezier(.2,.8,.2,1) ' + Math.min(i * 25, 300) + 'ms';
        el.style.width = w;
      }),
    );
  });
  root.querySelectorAll('.av7 i').forEach((el, i) => {
    const h = el.style.height;
    el.style.transition = 'none';
    el.style.height = '0';
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.style.transition = 'height .6s cubic-bezier(.2,.8,.2,1) ' + i * 50 + 'ms';
        el.style.height = h;
      }),
    );
  });
  [...root.children].slice(0, 14).forEach((el, i) => {
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = 'lvIn .38s ease ' + i * 35 + 'ms both';
  });
}
/* avisos con ícono según el tipo */
function toast(t, ms, onclick) {
  let s = String(t);
  if (!/<svg/.test(s)) {
    s = s.replace(/^[✓✔✅⚠️📱🔄]\s*/u, '');
    if (/guardad|list[oa]|resuelt|registrad|agregad|importad|marcad|conectad|copiad|hola|ahora la atiendes|asignada|complet/i.test(s))
      s = svgIc('checkc', 'tok') + s;
    else if (/falta|incorrect|elige|escribe|pon |sin permiso|no v[aá]lid|llena|no se|ponle/i.test(s)) s = svgIc('alert', 'twarn') + s;
  }
  /* parte 1 · viene de: base */
  parte1: {
    let t = s;
    const el = $('toast');
    el.innerHTML = t;
    el.style.display = 'block';
    el.onclick = onclick || null;
    clearTimeout(el._t);
    el._t = setTimeout(() => (el.style.display = 'none'), ms || 3500);
  }
}
function goHome() {
  dayFrom = null;
  /* parte 1 · viene de: base */
  parte1: {
    cur = null;
    sel = null;
    hl = null;
    $('pop').style.display = 'none';
    setFollow(false);
    tab = 'hoy';
    render();
    fitBounds(OUTER, 0.05);
  }
}
/* Pinta en el panel la pestaña activa. Estructura no tiene botón propio abajo: se marca «Más». */
/* los menús de pestañas que se deslizan de lado se quedan donde el usuario los dejó */
function chipsKeep(run, same = true) {
  const keepX = {};
  if (same) panel.querySelectorAll('.chips').forEach((c, i) => (keepX[c.className + '|' + i] = c.scrollLeft));
  run();
  panel.querySelectorAll('.chips').forEach((c, i) => {
    const x = keepX[c.className + '|' + i];
    if (x) c.scrollLeft = x;
    const on = c.querySelector('.on');
    if (on && c.scrollWidth > c.clientWidth) {
      const l = on.offsetLeft - c.offsetLeft,
        r = l + on.offsetWidth;
      if (l < c.scrollLeft) c.scrollLeft = l - 12;
      else if (r > c.scrollLeft + c.clientWidth) c.scrollLeft = r - c.clientWidth + 12;
    }
  });
}
function render() {
  if (tab === 'est' && !can('estructura')) tab = 'hoy';
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === (tab === 'est' ? 'mas' : tab)));
  chipsKeep(() => ({ hoy: rHoy, cal: rAg, dd: rDD, av: rAv, cap: rCap, mas: rMas, est: rEst })[tab](), render.t === tab);
  render.t = tab;
  panel.scrollTop = 0;
  if (tab !== 'est') tabAnim();
  try {
    visual(tab);
  } catch (e) {
    console.error(e);
  }
  try {
    liven(panel);
  } catch (e) {}
  lyLegend();
}
