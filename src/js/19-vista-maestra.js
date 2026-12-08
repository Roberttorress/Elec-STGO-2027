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
  lyCache = null;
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
function mvPlace() {
  const hole = document.querySelector('#mv .mvmap'),
    mw = $('mapwrap');
  if (!hole || !mw) return;
  const r = hole.getBoundingClientRect();
  const v = { top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px', right: 'auto', bottom: 'auto' };
  Object.keys(v).forEach((k) => mw.style.setProperty(k, v[k], 'important'));
}
function mvFit() {
  mvPlace();
  resize();
  fitBounds(OUTER, 0.04);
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
  const k = Math.min((W - 40) / (r[2] - r[0]), (H - 56) / (r[3] - r[1]));
  view.z = Math.min(17, view.z + Math.log2(k));
  r = bb();
  panPx(W / 2 - (r[0] + r[2]) / 2, (H + 16) / 2 - (r[1] + r[3]) / 2);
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
  lyCache = null;
  document.body.classList.remove('maestra');
  clearInterval(mvT);
  try {
    mvWake && mvWake.release();
  } catch (e) {}
  mvWake = null;
  const m = $('mv');
  if (m) m.remove();
  const mw = $('mapwrap');
  if (mw) ['top', 'left', 'width', 'height', 'right', 'bottom'].forEach((k) => mw.style.removeProperty(k));
  setTimeout(() => {
    resize();
    fitBounds(OUTER, 0.05);
    render();
  }, 60);
}
function mvRender() {
  const m = $('mv');
  if (!m || !window.MAE) return;
  const first = !m.querySelector('.mvmap');
  mvLast = Date.now();
  const d = new Date(),
    t = todayIso(),
    nD = daysTo(DIAD),
    diaD = t >= DIAD,
    P = S.caps.filter((c) => c.k === 'Petición' && !c.test),
    open = P.filter((c) => c.st !== 'res'),
    age = (c) => Math.floor((Date.now() - c.ts) / 864e5),
    done = DAYS.filter((x) => dd(x).done).length,
    vis = new Set([...DONESEC, ...(window.DONEPART || [])]),
    AL = [],
    al = (c, ic, txt) => AL.push([c, ic, txt]);
  const card = (h, body, cls) => '<section class="card mvc ' + (cls || '') + '">' + (h ? '<h2>' + h + '</h2>' : '') + body + '</section>';
  let left, right;

  if (!diaD) {
    /* lo que hay que atender, con las mismas filas que el tablero del Día D */
    open
      .filter((c) => c.urg === 'urgente')
      .sort((a, b) => a.ts - b.ts)
      .forEach((c) => al('#d93025', CATI[c.cat] || 'alert', '<b>' + esc(c.cat || 'Gestoría') + ' urgente</b> · ' + age(c) + ' días · secc. ' + pad(c.sec || 0)));
    ZN.forEach((z) => {
      const late = z.secs.filter((s) => !vis.has(s) && DAYS.some((x) => x.fecha < t && x.secs.includes(s))).length;
      if (late) al(late >= 5 ? '#d93025' : '#f29900', 'map', '<b>Zona ' + (z.i + 1) + '</b> · ' + late + (late > 1 ? ' secciones atrasadas' : ' sección atrasada'));
    });
    const sinMarcar = DAYS.filter((x) => x.fecha < t && !dd(x).done).length;
    if (sinMarcar) al('#f29900', 'cal', sinMarcar + (sinMarcar > 1 ? ' recorridos pasados sin marcar' : ' recorrido pasado sin marcar'));
    if (can('gastos') && typeof fzAlerts === 'function')
      try {
        fzAlerts().forEach((x) => al(x.l === 'r' ? '#d93025' : '#f29900', x.ic || 'receipt', esc(x.t)));
      } catch (e) {}
    if (can('estructura'))
      try {
        const ot = orgTot(),
          f = ot.sec[1] - ot.sec[0];
        if (f) al('#5f6670', 'users', f + (f > 1 ? ' secciones sin seccional' : ' sección sin seccional'));
      } catch (e) {}
    const old = open.filter((c) => c.urg !== 'urgente' && age(c) > 3).length;
    if (old) al('#5f6670', 'clock', old + (old > 1 ? ' gestorías con más de 3 días' : ' gestoría con más de 3 días'));

    /* estado del plan, igual que en Avance */
    const due = DAYS.filter((x) => x.fecha < t).length,
      diff = done - due,
      V = vVotos();
    const avv =
      diff >= 0
        ? ['#1a9d2b', 'Vamos al día', done + ' de ' + DAYS.length + ' recorridos' + (diff > 0 ? ' · ' + diff + ' adelantados' : '')]
        : ['#d93025', 'Vamos atrasados ' + -diff + ' recorrido' + (diff === -1 ? '' : 's'), done + ' hechos de ' + due + ' que tocaban a la fecha'];
    left =
      '<div class="vhero"><button type="button" class="vh1"><b>' +
      (nD > 0 ? nD : nD === 0 ? '¡Hoy!' : '—') +
      '</b><span>' +
      (nD > 0 ? 'días para el Día D' : 'es el Día D') +
      '</span></button><button type="button" class="vh2">' +
      vRing(done / DAYS.length, '#1a9d2b', done, 'de ' + DAYS.length, 68) +
      '<span>recorridos</span></button><button type="button" class="vh2">' +
      vRing(V.fav / Math.max(1, V.meta), '#c8102e', vPc(V.fav, V.meta) + '%', fmt(V.fav), 68) +
      '<span>votos a favor de la meta</span></button></div>' +
      '<div class="avv" style="--c:' +
      avv[0] +
      '"><div><b>' +
      avv[1] +
      '</b><span>' +
      avv[2] +
      '</span></div></div>';
    /* zonas, como en Avance */
    const RT = S.tally.filter((x) => !x.test && x.r === 'fav');
    const zon =
      '<div class="vzleg"><span><i style="background:#1a9d2b"></i>Secciones recorridas</span><span><i style="background:#c8102e"></i>Votos a favor de la meta</span></div>' +
      ZN.map((z) => {
        const v = z.secs.filter((s) => vis.has(s)).length,
          meta = z.secs.reduce((a, s) => a + (SB[s].delta || 0), 0),
          fav = RT.filter((x) => z.secs.includes(x.sec)).length;
        return (
          '<div class="vz"><b>Zona ' +
          (z.i + 1) +
          '</b><div class="vzb"><div class="bar"><i style="width:' +
          vPc(v, z.secs.length) +
          '%;background:#1a9d2b"></i></div><em>' +
          v +
          '/' +
          z.secs.length +
          '</em></div><div class="vzb"><div class="bar"><i style="width:' +
          vPc(fav, meta) +
          '%;background:#c8102e"></i></div><em>' +
          vPc(fav, meta) +
          '%</em></div></div>'
        );
      }).join('');
    left += card('Avance por zona', zon, 'vzonas');
    /* gestorías, como en Gestorías */
    const n = (st) => P.filter((c) => (st === 'pend' ? c.st === 'pend' || !c.st : c.st === st)).length;
    const by = {};
    open.forEach((c) => (by[c.cat || 'Otro'] = (by[c.cat || 'Otro'] || 0) + 1));
    const L = Object.entries(by)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6),
      mx = L.length ? L[0][1] : 1;
    right =
      '<div class="kpi"><div class="card"><div class="big" style="color:#d93025">' +
      n('pend') +
      '</div><div class="mut">pendientes</div></div><div class="card"><div class="big" style="color:#f29900">' +
      n('gest') +
      '</div><div class="mut">en proceso</div></div><div class="card"><div class="big" style="color:#1a9d2b">' +
      n('res') +
      '</div><div class="mut">resueltas</div></div></div>' +
      (L.length
        ? '<div class="vtipos"><div class="vth">Abiertas por tipo</div>' +
          L.map(
            ([k, c]) =>
              '<div class="vt" style="--c:' +
              catC(k) +
              '"><span><i class="vtic">' +
              svgIc(CATI[k] || 'pin') +
              '</i>' +
              esc(k) +
              '</span><div class="bar"><i style="width:' +
              Math.max(6, Math.round((100 * c) / mx)) +
              '%"></i></div><b>' +
              c +
              '</b></div>',
          ).join('') +
          '</div>'
        : '') +
      card(
        'Últimas gestorías',
        P.slice()
          .sort((a, b) => b.ts - a.ts)
          .slice(0, 5)
          .map(
            (c) =>
              '<div class="mvi"><span class="vchip" style="--c:' +
              catC(c.cat) +
              ';--e:' +
              ETC[etOf(c)] +
              '">' +
              svgIc(CATI[c.cat] || 'pin') +
              '</span><div class="mvit"><b>' +
              esc(c.cat || 'Gestoría') +
              '</b><span class="mut">' +
              (c.sec ? 'Secc. ' + pad(c.sec) + ' · ' : '') +
              esc(gCol(c)) +
              '</span></div><span class="stpill" style="background:' +
              ETC[etOf(c)] +
              '">' +
              (typeof ETN !== 'undefined' ? ETN[etOf(c)] : STN[c.st]) +
              '</span></div>',
          )
          .join('') || '<div class="mut">Aún no hay gestorías.</div>',
        'mvlast',
      );
  } else {
    const r = ddTot(),
      hr = d.getHours() * 60 + d.getMinutes();
    if (hr >= 495 && r.inst < r.cas) al('#f29900', 'clock', r.cas - r.inst + ' sin reporte de instalación');
    if (r.incG) al('#d93025', 'alert', r.incG + ' incidencia' + (r.incG > 1 ? 's graves' : ' grave') + ' sin resolver');
    if (r.err) al('#d93025', 'receipt', r.err + ' acta' + (r.err > 1 ? 's' : '') + ' con números que no cuadran');
    if (r.rep < r.cas) al('#5f6670', 'users', r.cas - r.rep + ' casillas sin representante');
    if (r.inc - r.incG > 0) al('#f29900', 'alert', r.inc - r.incG + ' incidencia' + (r.inc - r.incG > 1 ? 's' : '') + ' sin resolver');
    left =
      '<div class="ddk"><div><b>' +
      r.inst +
      '</b><span>instaladas</span></div><div><b>' +
      r.rep +
      '</b><span>con representante</span></div><div class="' +
      (r.incG ? 'bad' : r.inc ? 'wrn' : '') +
      '"><b>' +
      r.inc +
      '</b><span>incidencias</span></div><div><b>' +
      r.act +
      '</b><span>actas</span></div></div>' +
      (r.act ? vTermo(r, vMeta()) : card('', '<div class="mut">Las actas empiezan a llegar al cierre de casillas.</div>'));
    right = card(
      'Por zona',
      ZN.map((z) => {
        const zr = ddTot(CASL.filter((c) => z.secs.includes(c.s)));
        return '<div class="mvzt"><b>Zona ' + (z.i + 1) + '</b>' + (zr.act ? vTermo(zr, vMeta(z.secs), 1) : '<div class="mut">Sin actas aún · ' + zr.inst + '/' + zr.cas + ' instaladas</div>') + '</div>';
      }).join(''),
    );
  }
  const MAXA = 6,
    alerts = AL.length
      ? '<div class="ddal">' +
        AL.slice(0, MAXA)
          .map((a) => '<button type="button" class="mval" style="--c:' + a[0] + '"><i>' + svgIc(a[1]) + '</i><span>' + a[2] + '</span></button>')
          .join('') +
        '</div>' +
        (AL.length > MAXA ? '<div class="mut mvmas">y ' + (AL.length - MAXA) + ' más</div>' : '')
      : '<div class="avv" style="--c:#1a9d2b"><div><b>Todo en orden</b><span>No hay nada urgente por atender</span></div></div>';
  m.innerHTML =
    '<header class="mvhd"><div><h1>Santiago 2027 <span class="mvlive"></span><small>en vivo</small></h1><div class="mut">Jorge Espronceda · Presidencia municipal</div></div><div class="mvnow"><b class="mvclock">' +
    d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) +
    '</b><span class="mut mvdate">' +
    d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }) +
    '</span></div><button class="btn sec sm mvx" id="mvx">Salir</button></header>' +
    '<div class="mvmap"><div class="card mvmapleg vzleg">' +
    (diaD
      ? '<span><i style="background:#d93025"></i>Con incidencia</span><span><i style="background:#1a9d2b"></i>Instaladas</span><span><i style="background:#f29900"></i>Faltan por instalar</span>'
      : '<span><i style="background:#1a9d2b"></i>Recorrida</span><span><i style="background:#d93025"></i>Atrasada</span><span><i style="background:#f29900"></i>En curso</span><span><i style="background:#8a94a6"></i>Por recorrer</span>') +
    '</div></div><div class="mvbody"><div class="mvcol mvleft">' +
    left +
    '<h2 class="mvh">Atender ahora</h2>' +
    alerts +
    '</div><div class="mvcol mvright">' +
    right +
    '</div></div>';
  $('mvx').onclick = closeMaestra;
  try {
    lyLegend();
  } catch (e) {}
  if (first) setTimeout(mvFit, 30);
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
    if (Date.now() - mvLast > 60000) mvRender();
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
