/* Vista maestra para la pantalla de la oficina. */

window.MAE = false;
let mvT = 0,
  mvWake = null,
  mvLast = 0;
function openMaestra() {
  if (!can('maestra')) {
    toast('Sin permiso');
    return;
  }
  window.MAE = true;
  closeModal();
  if (window.__sheet && false) window.__sheet('mid');
  document.body.classList.add('maestra');
  let m = $('mv');
  if (!m) {
    m = document.createElement('div');
    m.id = 'mv';
    document.body.appendChild(m);
  }
  cv.style.height = '';
  cv.style.bottom = '';
  sel = null;
  cur = null;
  $('pop').style.display = 'none';
  setFollow(false);
  setTimeout(() => {
    resize();
    mvFit();
    mvRender();
  }, 60);
  addEventListener('resize', mvFitL);
  clearInterval(mvT);
  mvT = setInterval(mvRender, 15000);
  try {
    navigator.wakeLock &&
      navigator.wakeLock
        .request('screen')
        .then((w) => (mvWake = w))
        .catch(() => {});
  } catch (e) {}
}
function mvFit() {
  fitBounds(OUTER, 0.04);
  const wide = innerWidth > 820,
    pw = wide ? 410 : 0,
    ph = wide ? 0 : innerHeight * 0.46 + 10;
  const bb = () => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    OUTER.forEach((pt) => {
      const q = proj(pt[0], pt[1]);
      a = Math.min(a, q[0]);
      b = Math.min(b, q[1]);
      c = Math.max(c, q[0]);
      d = Math.max(d, q[1]);
    });
    return [a, b, c, d];
  };
  let r = bb();
  const aw = W - pw - 48,
    ah = H - ph - 48,
    k = Math.min(aw / (r[2] - r[0]), ah / (r[3] - r[1]));
  view.z = Math.min(17, view.z + Math.log2(k));
  r = bb();
  panPx((W - pw) / 2 - (r[0] + r[2]) / 2, (H - ph) / 2 - (r[1] + r[3]) / 2);
  reqDraw();
}
const mvFitL = () => {
  if (window.MAE)
    setTimeout(() => {
      resize();
      mvFit();
    }, 120);
};
function closeMaestra() {
  removeEventListener('resize', mvFitL);
  window.MAE = false;
  document.body.classList.remove('maestra');
  clearInterval(mvT);
  try {
    mvWake && mvWake.release();
  } catch (e) {}
  mvWake = null;
  const m = $('mv');
  if (m) m.remove();
  setTimeout(() => {
    resize();
    fitBounds(OUTER, 0.05);
    render();
  }, 60);
}
function mvRender() {
  const m = $('mv');
  if (!m || !window.MAE) return;
  mvLast = Date.now();
  const d = new Date(),
    P = S.caps.filter((c) => c.k === 'Petición' && !c.test),
    pend = P.filter((c) => c.st !== 'res'),
    res = P.filter((c) => c.st === 'res');
  const done = DAYS.filter((x) => dd(x).done).length,
    t = todayIso(),
    nD = daysTo(DIAD),
    cats = {};
  pend.forEach((c) => (cats[c.cat] = (cats[c.cat] || 0) + 1));
  let est = 0,
    estN = 0;
  try {
    const ot = orgTot();
    est = ot.dir[0] + ot.zon[0] + ot.sec[0] + ot.rg[0];
    estN = ot.dir[1] + ot.zon[1] + ot.sec[1] + ot.rg[1];
  } catch (e) {}
  const ev = typeof fzEvents === 'function' ? fzEvents().filter((e) => e.f === t && e.est !== 'cancel') : [];
  const rel = (ts) => {
    const s = (Date.now() - ts) / 1000;
    return s < 3600 ? Math.max(1, Math.round(s / 60)) + ' min' : s < 86400 ? Math.round(s / 3600) + ' h' : Math.round(s / 86400) + ' d';
  };
  const k = (v, l, c) =>
    '<div class="mvk"><div class="mvv"' + (c ? ' style="color:' + c + '"' : '') + '>' + v + '</div><div class="mvl">' + l + '</div></div>';
  m.innerHTML =
    '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="mvt">🗳 Santiago 2027</div><div class="mut">Jorge Espronceda · Presidencia municipal</div></div><button class="mvx" id="mvx" aria-label="Salir">✕</button></div>' +
    '<div class="row" style="justify-content:space-between;margin:8px 0 12px"><div class="mvclock">' +
    d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) +
    '</div><div class="mut" style="text-align:right">' +
    d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) +
    '<br><span class="mvlive"></span> en vivo</div></div>' +
    '<div class="mvg">' +
    k(P.filter((c) => c.st === 'pend' || !c.st).length, 'gestorías pendientes', '#d93025') +
    k(P.filter((c) => c.st === 'gest').length, 'en proceso', '#f29900') +
    k(res.length, 'gestorías resueltas', '#1a9d2b') +
    k(done + '<span class="mvs">/' + DAYS.length + '</span>', 'recorridos hechos') +
    k(DONESEC.size + '<span class="mvs">/' + SECS.length + '</span>', 'secciones recorridas') +
    (estN ? k(Math.round((100 * est) / estN) + '%', 'estructura armada') : '') +
    (nD >= 0 ? k(nD, nD === 1 ? 'día para el Día D' : 'días para el Día D', '#b3261e') : '') +
    '</div>' +
    (Object.keys(cats).length
      ? '<h3>Por resolver, por tipo</h3>' +
        Object.entries(cats)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(
            ([c, n]) =>
              '<div class="vr"><div class="vr-t"><span>' +
              (PCAT[c] || '📌') +
              ' ' +
              esc(c || 'Otro') +
              '</span><b>' +
              n +
              '</b></div><div class="vr-b"><i style="width:' +
              (100 * n) / pend.length +
              '%;background:#d93025"></i></div></div>',
          )
          .join('')
      : '') +
    '<h3>Últimas gestorías</h3>' +
    (P.length
      ? P.slice()
          .sort((a, b) => b.ts - a.ts)
          .slice(0, 6)
          .map(
            (c) =>
              '<div class="mvi"><span class="mvd" style="background:' +
              (c.st === 'res' ? '#1a9d2b' : '#d93025') +
              '"></span><div style="flex:1;min-width:0"><b>' +
              (PCAT[c.cat] || '') +
              ' ' +
              esc(c.cat || 'Gestoría') +
              '</b> <span class="mut">· ' +
              (c.sec ? 'secc. ' + pad(c.sec) : '') +
              ' ' +
              esc(gCol(c)) +
              '</span></div><span class="mut">' +
              rel(c.ts) +
              '</span></div>',
          )
          .join('')
      : '<div class="mut">Aún no hay gestorías.</div>') +
    (ev.length
      ? '<h3>Agenda de hoy</h3>' +
        ev
          .slice(0, 5)
          .map(
            (e) =>
              '<div class="mvi"><b style="flex:none;width:48px">' +
              esc(e.hi || '') +
              '</b><div style="flex:1;min-width:0">' +
              esc(String(e.n).replace(/<[^>]+>/g, '')) +
              '</div></div>',
          )
          .join('')
      : '') +
    '<div class="mvleg"><span><i style="background:#d93025"></i>Pendiente</span><span><i style="background:#f29900"></i>En proceso</span><span><i style="background:#1a9d2b"></i>Resuelta</span><span><i style="background:#a3a3a3;border-radius:3px"></i>Sección recorrida</span></div>';
  $('mvx').onclick = closeMaestra;
  reqDraw();
}
addEventListener('storage', (e) => {
  if (e.key === 'stgo27v1') {
    try {
      const n = JSON.parse(e.newValue);
      if (n) {
        Object.assign(S, n);
        recalcDone();
        if (window.MAE) mvRender();
        reqDraw();
      }
    } catch (_) {}
  }
});
setInterval(() => {
  if (window.MAE) {
    const c = document.querySelector('.mvclock');
    if (c) c.textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }
}, 10000);
(function () {
  const q = new URLSearchParams(location.search);
  if (q.has('maestra')) setTimeout(openMaestra, 700);
})();
let mvSel = null;
function mvTap(x, y) {
  const h = gHits
    .slice()
    .reverse()
    .find((a) => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]);
  let c = $('mvpop');
  if (!h) {
    mvSel = null;
    if (c) c.remove();
    reqDraw();
    return true;
  }
  mvSel = h[4];
  const k = mvSel;
  if (!c) {
    c = document.createElement('div');
    c.id = 'mvpop';
    document.body.appendChild(c);
  }
  const age = Math.floor((Date.now() - k.ts) / 864e5);
  c.innerHTML =
    '<div class="row" style="justify-content:space-between"><b>' +
    svgIc(CATI[k.cat] || 'pin') +
    ' ' +
    esc(k.cat || 'Gestoría') +
    '</b><span class="stpill" style="background:' +
    stcK(k) +
    '">' +
    (typeof ETN !== 'undefined' ? ETN[etOf(k)] : STN[k.st]) +
    '</span></div><div class="mut">' +
    (k.sec ? 'Sección ' + pad(k.sec) : '') +
    (typeof gCol === 'function' && gCol(k) ? ' · ' + esc(gCol(k)) : '') +
    '</div>' +
    (k.t ? '<div style="margin-top:4px">' + esc(k.t) + '</div>' : '') +
    '<div class="mut" style="margin-top:4px">' +
    new Date(k.ts).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) +
    (k.st !== 'res' && age >= 1 ? ' · ' + age + ' día' + (age > 1 ? 's' : '') + ' abierta' : '') +
    (k.urg === 'urgente' ? ' · <b style="color:#d93025">Urgente</b>' : '') +
    '</div>';
  const r = cv.getBoundingClientRect();
  c.style.left = Math.max(8, Math.min(innerWidth - 268, r.left + (h[0] + h[2]) / 2 - 130)) + 'px';
  c.style.top = Math.max(8, r.top + h[1] - 8) + 'px';
  c.style.transform = 'translateY(-100%)';
  reqDraw();
  return true;
}
