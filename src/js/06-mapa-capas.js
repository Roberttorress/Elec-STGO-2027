/* Lo que se pinta encima del mapa: capas (resultado, avance, prioridad, gestorías, estructura), casillas, gestorías, nombres de calles y simbología. */

const STC = { pend: '#d93025', gest: '#f29900', res: '#1a9d2b' },
  STN = { pend: 'Pendiente', gest: 'En proceso', res: 'Resuelta' };
const CATI = {
  Alumbrado: 'bulb',
  Agua: 'drop',
  Drenaje: 'drain',
  Pavimento: 'road',
  Basura: 'trash',
  Seguridad: 'shield',
  Salud: 'health',
  Empleo: 'brief',
  Apoyo: 'gift',
  Regularización: 'file',
  Parques: 'tree',
  Otro: 'pin',
};
const P2 = {};
const icP = (n) => P2[n] || (P2[n] = ICN[n].split('|').map((d) => new Path2D(d)));
S.casfix = S.casfix || {};
const casKey = (g) => g.s + '|' + g.cs[0];
const casPos = (g) => S.casfix[casKey(g)] || { lon: g.lon, lat: g.lat };
let casHits = [];
const casVisible = () => (window.MAE ? todayIso() >= DIAD : S.prefs.casL || (tab === 'dd' && view.z >= 13) || view.z >= 15.5);
function casState(g) {
  const X = g.cs.map((c) => cg(g.s + '-' + c));
  if (X.some((x) => (x.inc || []).some((i) => !i.r))) return '#d93025';
  const n = X.filter((x) => x.i).length;
  return n === X.length && n ? '#1a9d2b' : n ? '#f29900' : null;
}
function drawCasillas() {
  casHits = [];
  if (!casVisible()) return;
  const r = view.z < 14 ? 8 : 10;
  CASI.forEach((g) => {
    const p = casPos(g),
      q = proj(p.lon, p.lat);
    if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20) return;
    const st = casState(g),
      conf = g.ok || S.casfix[casKey(g)];
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(q[0] - r, q[1] - r, 2 * r, 2 * r, 4);
    else ctx.rect(q[0] - r, q[1] - r, 2 * r, 2 * r);
    ctx.fillStyle = st || (conf ? '#c8102e' : '#fff');
    ctx.shadowColor = '#0004';
    ctx.shadowBlur = 3;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = conf || st ? '#fff' : '#c8102e';
    if (!conf && !st) ctx.setLineDash([3, 2]);
    ctx.stroke();
    ctx.setLineDash([]);
    const sc = (r * 1.5) / 24;
    ctx.save();
    ctx.translate(q[0] - 12 * sc, q[1] - 12 * sc);
    ctx.scale(sc, sc);
    ctx.strokeStyle = conf || st ? '#fff' : '#c8102e';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    icP('ballot').forEach((pp) => ctx.stroke(pp));
    ctx.restore();
    if (g.cs.length > 1) {
      ctx.beginPath();
      ctx.arc(q[0] + r, q[1] - r, 7, 0, 7);
      ctx.fillStyle = '#111';
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(g.cs.length, q[0] + r, q[1] - r + 0.5);
      ctx.textBaseline = 'alphabetic';
    }
    casHits.push([q[0], q[1], r, g]);
  });
}
function casTap(x, y) {
  if (!casHits.length) return false;
  const h = casHits
    .slice()
    .reverse()
    .find((a) => Math.abs(a[0] - x) < a[2] + 6 && Math.abs(a[1] - y) < a[2] + 6);
  if (!h) return false;
  casPop(h[3]);
  return true;
}
function casPop(g) {
  const p = $('pop'),
    pos = casPos(g),
    conf = g.ok || S.casfix[casKey(g)];
  sel = null;
  p.style.display = 'block';
  p.innerHTML =
    '<div class="row" style="justify-content:space-between"><b>' +
    svgIc('ballot') +
    ' Casilla' +
    (g.cs.length > 1 ? 's' : '') +
    ' · Sección ' +
    pad(g.s) +
    '</b><button class="x" id="cpx">✕</button></div><div style="font-weight:600;margin-top:2px">' +
    esc(g.lg) +
    '</div><div class="mut" style="font-size:12.5px">' +
    esc(g.d.replace(/\s+/g, ' ')) +
    '</div>' +
    (conf ? '' : '<div class="stpill" style="background:#f29900;display:inline-block;margin-top:6px">Ubicación por confirmar</div>') +
    '<div style="margin-top:8px">' +
    g.cs
      .map((c) => {
        const id = g.s + '-' + c,
          x = cg(id),
          io = (x.inc || []).filter((i) => !i.r).length;
        return (
          '<div class="casrow"><b>' +
          casName(c) +
          '</b><span class="mut">' +
          (x.i ? 'instalada ' + x.i : 'sin instalar') +
          (x.rp || x.rs ? ' · con representante' : '') +
          (io ? ' · <b style="color:#d93025">' + io + ' incidencia' + (io > 1 ? 's' : '') + '</b>' : '') +
          '</span>' +
          (can('diad') ? '<button class="btn sec sm" data-cas="' + id + '">Abrir</button>' : '') +
          '</div>'
        );
      })
      .join('') +
    '</div>' +
    '<div class="row" style="gap:6px;margin-top:8px"><a class="btn sec sm" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' +
    pos.lat +
    ',' +
    pos.lon +
    '">' +
    svgIc('map') +
    ' Cómo llegar</a>' +
    (can('diad') ? '<button class="btn sec sm" id="cpfix">' + svgIc('mappin') + ' Corregir: estoy aquí</button>' : '') +
    '</div>';
  $('cpx').onclick = () => {
    p.style.display = 'none';
  };
  p.querySelectorAll('[data-cas]').forEach((b) => (b.onclick = () => ddOpen(b.dataset.cas)));
  const fx = $('cpfix');
  if (fx)
    fx.onclick = () => {
      if (!me) {
        toast('Activa el GPS con ◎ y vuelve a intentar');
        return;
      }
      if (!confirm('¿Mover esta casilla a tu ubicación actual?')) return;
      S.casfix[casKey(g)] = { lon: +me.lon.toFixed(6), lat: +me.lat.toFixed(6), ts: Date.now() };
      save(true);
      toast('Ubicación de la casilla corregida');
      casPop(g);
      reqDraw();
    };
  reqDraw();
}
(function () {
  const gp = $('gps');
  if (!gp) return;
  const b = document.createElement('button');
  b.id = 'casbtn';
  b.setAttribute('aria-label', 'Mostrar casillas');
  b.innerHTML = svgIc('ballot');
  const up = () => b.classList.toggle('on', !!S.prefs.casL);
  up();
  b.onclick = () => {
    S.prefs.casL = !S.prefs.casL;
    save();
    up();
    toast(S.prefs.casL ? 'Casillas visibles en el mapa' : 'Casillas ocultas');
    reqDraw();
  };
  gp.insertBefore(b, gp.firstChild);
})();
let gHits = [];
function rrect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fitTxt(t, maxW) {
  if (ctx.measureText(t).width <= maxW) return t;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t.trim() + '…';
}
function gestoriaTap(x, y) {
  const h = gHits
    .slice()
    .reverse()
    .find((a) => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]);
  if (!h) return false;
  openPet(h[4]);
  return true;
}
(function () {
  const gp = $('gps');
  if (!gp) return;
  const b = document.createElement('button');
  b.id = 'gbtn';
  b.setAttribute('aria-label', 'Mostrar gestorías');
  b.innerHTML = svgIc('msg');
  const up = () => b.classList.toggle('on', !S.prefs.gOff);
  up();
  b.onclick = () => {
    S.prefs.gOff = !S.prefs.gOff;
    save();
    up();
    toast(S.prefs.gOff ? 'Gestorías ocultas en el mapa' : 'Gestorías visibles en el mapa');
    reqDraw();
  };
  gp.insertBefore(b, gp.firstChild);
})();
/* ---------- capas ---------- */
/* quién ve qué en el mapa: los resultados y metas son de la coordinación; cada nivel ve lo suyo */
const verRes = () => can('avance') || can('maestra');
const lyBase = () => {
  const l = ['ges', 'est', 'av', 'pri'].find((k) => lyOk(k));
  return verRes() ? 'res' : l || 'nada';
};
const fueraDeRama = (s) => {
  const R = typeof rama === 'function' ? rama() : null;
  return !!(R && R.s && +s !== +R.s);
};
const LYS = [
  ['res', 'Resultado 2024', 'Quién ganó cada sección', () => verRes(), 'linear-gradient(135deg,#c8102e 0 34%,#f07d00 34% 67%,#8a1538 67%)'],
  [
    'av',
    'Avance',
    'Qué ya se recorrió y qué va atrasado',
    () => can('avance') || can('recorridos'),
    'linear-gradient(135deg,#1a9d2b 0 34%,#f29900 34% 67%,#d93025 67%)',
  ],
  [
    'pri',
    'Prioridad',
    'Dónde hay más votos por sumar',
    () => can('estructura') || can('avance'),
    'linear-gradient(135deg,#fde3c0,#f29900,#8f3d00)',
  ],
  ['ges', 'Gestorías', 'Dónde hay más peticiones abiertas', () => can('gestorias_ver'), 'linear-gradient(135deg,#f3c9c5,#d93025,#8c1a12)'],
  ['est', 'Estructura', 'Secciones con y sin seccional', () => can('estructura'), 'linear-gradient(135deg,#1a9d2b 0 50%,#d93025 50%)'],
];
const PRI_C = ['#fde3c0', '#f9c27a', '#f29900', '#c96a00', '#8f3d00'],
  GES_C = ['#f3c9c5', '#e9837a', '#d93025', '#8c1a12'];
const lyOk = (k) => {
  const l = LYS.find((l) => l[0] === k);
  return !!l && l[3]();
};
const LY = () => {
  if (window.MAE) return todayIso() >= DIAD ? 'res' : 'av';
  const k = S.prefs.layer || (verRes() ? 'res' : lyBase());
  return lyOk(k) ? k : lyBase();
};
const gOpen3 = (c) => c.k === 'Petición' && !c.test && !/^(res|np)$/.test(et3(c));
let lyCache = null;
function lyData() {
  const k = LY();
  if (lyCache && lyCache.k === k) return lyCache;
  const m = {},
    cnt = {};
  const add = (s, c, a, g, sub) => {
    m[s] = [c, a, sub];
    cnt[g] = (cnt[g] || 0) + 1;
  };
  if (k === 'av') {
    const t = todayIso(),
      by = {};
    DAYS.forEach((d) => d.secs.forEach((s) => (by[s] = by[s] || []).push(d)));
    SECS.forEach((x) => {
      const L = by[x.s] || [];
      if (!L.length) {
        add(x.s, '#b9bec7', 0.14, 'fuera', '');
        return;
      }
      const nx = L.find((d) => !dd(d).done);
      if (!nx) add(x.s, '#1a9d2b', 0.55, 'hecha', '✓');
      else if (L.some((d) => !dd(d).done && d.fecha < t))
        add(x.s, '#d93025', 0.5, 'atras', fdate(L.find((d) => !dd(d).done && d.fecha < t).fecha, { day: 'numeric', month: 'short' }));
      else if (window.DONEPART && DONEPART.has(x.s)) add(x.s, '#f29900', 0.5, 'parc', 'en curso');
      else add(x.s, '#8a94a6', 0.2, 'pend', fdate(nx.fecha, { day: 'numeric', month: 'short' }));
    });
  } else if (k === 'pri') {
    const D = SECS.map((x) => x.delta).sort((a, b) => a - b),
      q = (p) => D[Math.min(D.length - 1, Math.floor(D.length * p))],
      T = [q(0.2), q(0.4), q(0.6), q(0.8)];
    SECS.forEach((x) => {
      if (fueraDeRama(x.s)) return;
      const i = T.filter((t) => x.delta >= t).length;
      add(x.s, PRI_C[i], 0.74, 'p' + i, '+' + fmt(x.delta));
    });
  } else if (k === 'ges') {
    const n = {};
    S.caps.forEach((c) => {
      if (gOpen3(c) && c.sec) n[c.sec] = (n[c.sec] || 0) + 1;
    });
    SECS.forEach((x) => {
      const v = n[x.s] || 0;
      if (!v) {
        add(x.s, '#b9bec7', 0.12, 'g0', '');
        return;
      }
      const i = v >= 10 ? 3 : v >= 6 ? 2 : v >= 3 ? 1 : 0;
      add(x.s, GES_C[i], 0.74, 'g', String(v));
    });
  } else if (k === 'est') {
    SECS.forEach((x) => {
      if (fueraDeRama(x.s)) return;
      const o = S.org.p['s' + x.s],
        need = prNeed(x.s),
        pr = Math.min(prCount(x.s), need);
      if (!(o && o.n)) add(x.s, '#d93025', 0.5, 'sin', '');
      else if (need && pr / need < 0.5) add(x.s, '#f29900', 0.5, 'prom', pr + '/' + need);
      else add(x.s, '#1a9d2b', 0.5, 'ok', pr + '/' + need);
    });
  }
  return (lyCache = { k, m, cnt });
}
const secFill = (x) => {
  if (fueraDeRama(x.s)) return ['#b9bec7', 0.05];
  if (LY() === 'res') return rellenoResultado(x);
  const d = lyData().m[x.s];
  return d ? [d[0], d[1] * (dark() ? 1.12 : 1)] : ['#b9bec7', 0.14];
};
const lySub = (x) => {
  const d = lyData().m[x.s];
  return d ? d[2] : null;
};
const lyGray = () => LY() === 'res';
let lyT = 0;
function lyLegend() {
  const el = $('lylg');
  if (!el) return;
  const xb = $('lyx');
  if (xb) xb.hidden = !(cur && !cur.test) || street.on;
  const k = LY(),
    c = k === 'res' ? null : lyData().cnt,
    chip = (col, t) => '<span><i style="background:' + col + '"></i>' + t + '</span>';
  let h = '';
  if (cur && !cur.test) {
    const o = dd(cur),
      done = o.prog ? cur.cum[Math.min(o.prog, cur.cum.length - 1)] : 0,
      km = (v) => (v / 1000).toFixed(1) + ' km';
    h =
      '<b>' +
      svgIc('route') +
      ' ' +
      fdate(cur.fecha, { day: 'numeric', month: 'short' }) +
      ' · ' +
      String(cur.turno).toLowerCase() +
      '</b><span>' +
      km(cur.len) +
      (o.done ? ' · hecho' : done > 0 ? ' · faltan ' + km(Math.max(0, cur.len - done)) : '') +
      '</span>';
  } else if (k === 'res') {
    const n = {};
    SECS.forEach((x) => (n[x.cat] = (n[x.cat] || 0) + 1));
    h =
      '<b>' +
      svgIc('layers') +
      ' Ganó en 2024</b>' +
      Object.keys(CAT)
        .filter((q) => n[q])
        .sort((a, b) => n[b] - n[a])
        .map((q) => chip(CAT[q].c, (q === 'FyC' ? 'PRI-PAN-PRD' : q) + ' ' + n[q]))
        .join('');
  } else if (k === 'av')
    h =
      '<b>' +
      svgIc('layers') +
      ' Avance</b>' +
      chip('#1a9d2b', 'Recorridas ' + (c.hecha || 0)) +
      chip('#f29900', 'En proceso ' + (c.parc || 0)) +
      chip('#d93025', 'Atrasadas ' + (c.atras || 0)) +
      chip('#8a94a6', 'Pendientes ' + (c.pend || 0));
  else if (k === 'pri')
    h =
      '<b>' +
      svgIc('layers') +
      ' Votos por sumar</b><span>menos</span><span class="lygr">' +
      PRI_C.map((c) => '<i style="background:' + c + '"></i>').join('') +
      '</span><span>más</span>';
  else if (k === 'ges')
    h =
      '<b>' +
      svgIc('layers') +
      ' Gestorías abiertas</b>' +
      chip(GES_C[0], '1–2') +
      chip(GES_C[1], '3–5') +
      chip(GES_C[2], '6–9') +
      chip(GES_C[3], '10+');
  else if (k === 'est')
    h =
      '<b>' +
      svgIc('layers') +
      ' Estructura</b>' +
      chip('#1a9d2b', 'Completas ' + (c.ok || 0)) +
      chip('#f29900', 'Pocos promotores ' + (c.prom || 0)) +
      chip('#d93025', 'Sin seccional ' + (c.sin || 0));
  el.innerHTML = h;
}
function lyApply() {
  lyCache = null;
  secSub = LY() === 'res' ? null : lySub;
  lyLegend();
  const b = $('lybtn');
  if (b) b.classList.toggle('on', LY() !== 'res');
  reqDraw();
}
function lyMenu() {
  const k = LY();
  $('mbox').innerHTML =
    '<h2 style="margin:0 46px 2px 0">Capas del mapa</h2><div class="mut" style="margin-bottom:8px">Elige qué quieres ver pintado en las secciones.</div>' +
    LYS.filter((l) => l[3]())
      .map(
        (l) =>
          '<button class="lyopt' +
          (l[0] === k ? ' on' : '') +
          '" data-ly="' +
          l[0] +
          '"><i style="background:' +
          l[4] +
          '"></i><span><b>' +
          l[1] +
          '</b><em>' +
          l[2] +
          '</em></span>' +
          svgIc('checkc') +
          '</button>',
      )
      .join('') +
    '<h3>También mostrar</h3><label class="sw"><input type="checkbox" id="ly_g"' +
    (S.prefs.gOff ? '' : ' checked') +
    '> Gestorías</label><label class="sw"><input type="checkbox" id="ly_c"' +
    (S.prefs.casL ? ' checked' : '') +
    '> Casillas</label><label class="sw"><input type="checkbox" id="ly_b"' +
    (S.prefs.bardL ? ' checked' : '') +
    '> Bardas</label><label class="sw"><input type="checkbox" id="ly_e"' +
    (S.prefs.escL ? ' checked' : '') +
    '> Escuelas</label>' +
    (can('estructura')
      ? '<label class="sw"><input type="checkbox" id="ly_m"' + (S.prefs.manzL ? ' checked' : '') + '> Casas de seccionales y manzaneras</label>'
      : '') +
    '<button class="btn sec" id="ly_x" style="margin-top:10px">Listo</button>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  $('mbox')
    .querySelectorAll('.lyopt')
    .forEach(
      (b) =>
        (b.onclick = () => {
          S.prefs.layer = b.dataset.ly;
          save();
          lyApply();
          closeModal();
        }),
    );
  $('ly_g').onchange = (e) => {
    S.prefs.gOff = !e.target.checked;
    save();
    reqDraw();
  };
  $('ly_c').onchange = (e) => {
    S.prefs.casL = e.target.checked;
    save();
    reqDraw();
  };
  $('ly_e').onchange = (e) => {
    S.prefs.escL = e.target.checked;
    save();
    reqDraw();
    if (e.target.checked) toast(escuelas().length + ' escuelas que son sede de casilla');
  };
  $('ly_b').onchange = (e) => {
    S.prefs.bardL = e.target.checked;
    save();
    reqDraw();
    if (e.target.checked && !(S.bardas || []).length) toast('Todavía no hay bardas registradas');
  };
  if ($('ly_m'))
    $('ly_m').onchange = (e) => {
      S.prefs.manzL = e.target.checked;
      save();
      reqDraw();
      if (e.target.checked && !casasLista().length)
        toast(window.SRV && window.SRV.casas ? 'Todavía no hay casas marcadas' : 'Las casas aparecen al conectar el servidor seguro');
    };
  $('ly_x').onclick = closeModal;
}
/* Bardas y casas de manzaneras: por ahora sin datos. S.bardas y S.manzCasas serán listas de {lat, lon, ...}
   cuando se carguen desde el servidor. Las casas de manzaneras solo las ve quien tiene permiso de estructura. */
function drawPuntosExtra() {
  const capas = [];
  if (S.prefs.bardL) capas.push([S.bardas || [], '#C8102E', 'B']);
  if (S.prefs.manzL && can('estructura')) {
    const L = casasLista();
    capas.push([L.filter((c) => c.tipo === 's'), '#7b4fa0', 'S']);
    capas.push([L.filter((c) => c.tipo !== 's'), '#006847', 'M']);
  }
  capas.forEach(([lista, color, letra]) =>
    lista.forEach((g) => {
      if (g.lat == null || g.lon == null) return;
      const q = proj(g.lon, g.lat);
      if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20) return;
      ctx.beginPath();
      ctx.arc(q[0], q[1], 9, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px system-ui,sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(letra, q[0], q[1] + 0.5);
    }),
  );
}
(function () {
  const gp = $('gps'),
    mw = $('mapwrap');
  if (!gp || !mw) return;
  const b = document.createElement('button');
  b.id = 'lybtn';
  b.setAttribute('aria-label', 'Capas del mapa');
  b.innerHTML = svgIc('layers');
  b.onclick = lyMenu;
  gp.insertBefore(b, gp.firstChild);
  const w = document.createElement('div');
  w.id = 'lyleg';
  w.innerHTML =
    '<button id="lylg" aria-label="Simbología: toca para cambiar de capa"></button><button id="lyx" hidden>' +
    svgIc('x') +
    ' Quitar recorrido</button>';
  mw.appendChild(w);
  $('lylg').onclick = lyMenu;
  $('lyx').onclick = () => dayBack();
})();
/* ---------- recorridos de hoy: vista previa y vista inicial ---------- */
const todayDays = () => {
  if (window.MAE || !can('recorridos')) return [];
  const t = todayIso();
  return DAYS.filter((d) => d.fecha === t && !dd(d).done);
};
function drawOver(s) {
  if (street.on) return;
  const L = todayDays();
  if (!L.length) return;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  L.forEach((d) => {
    const p = routePath(d);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 6.5 / s;
    ctx.stroke(p);
    ctx.strokeStyle = CM[d.f];
    ctx.lineWidth = 3.4 / s;
    ctx.setLineDash([7 / s, 7 / s]);
    ctx.stroke(p);
    ctx.setLineDash([]);
  });
}
/* ---------- nombres de calles cuando no hay internet ---------- */
let STL = null;
function stLabels() {
  if (STL) return STL;
  const seen = {},
    out = [];
  DAYS.forEach((d) => {
    const C = d.coords,
      N = d.nm;
    if (!N || !C || C.length < 2) return;
    let i = 0;
    while (i < C.length - 1) {
      let j = i;
      while (j < C.length - 2 && N[j + 1] === N[i]) j++;
      const nm = NT[N[i]],
        len = d.cum[j + 1] - d.cum[i];
      if (nm && len >= 40) {
        const half = d.cum[i] + len / 2;
        let m = i;
        while (m < j && d.cum[m + 1] < half) m++;
        const a = C[m],
          b = C[m + 1],
          t = (half - d.cum[m]) / (d.cum[m + 1] - d.cum[m] || 1),
          lon = a[0] + (b[0] - a[0]) * t,
          lat = a[1] + (b[1] - a[1]) * t,
          key = nm + '|' + Math.round(lon * 500) + '|' + Math.round(lat * 500);
        if (!seen[key] || seen[key].len < len) {
          const o = { n: tcase(String(nm)), lon, lat, a, b, len };
          if (seen[key]) Object.assign(seen[key], o);
          else {
            seen[key] = o;
            out.push(o);
          }
        }
      }
      i = j + 1;
    }
  });
  return (STL = out.sort((x, y) => y.len - x.len));
}
function drawTop() {
  if (useTiles || view.z < 15.6) return;
  const L = stLabels(),
    fs = view.z >= 17 ? 12 : 11,
    placed = [],
    dk = dark(),
    mp = mPerPx(),
    A = unproj(-80, -80),
    B = unproj(W + 80, H + 80);
  ctx.font = '600 ' + fs + 'px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  for (const l of L) {
    if (placed.length >= 48) break;
    if (l.lon < A[0] || l.lon > B[0] || l.lat > A[1] || l.lat < B[1]) continue;
    const w = ctx.measureText(l.n).width;
    if (l.len / mp < w * 0.9) continue;
    const q = proj(l.lon, l.lat);
    if (
      placed.some((p) => {
        const dq = Math.hypot(p[0] - q[0], p[1] - q[1]);
        return dq < Math.max(w, p[2]) * 0.55 + 8 || (p[3] === l.n && dq < 190);
      })
    )
      continue;
    placed.push([q[0], q[1], w, l.n]);
    const a = proj(l.a[0], l.a[1]),
      b = proj(l.b[0], l.b[1]);
    let ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (ang > Math.PI / 2) ang -= Math.PI;
    if (ang < -Math.PI / 2) ang += Math.PI;
    ctx.save();
    ctx.translate(q[0], q[1]);
    ctx.rotate(ang);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = dk ? '#000c' : '#ffffffe6';
    ctx.strokeText(l.n, 0, -8);
    ctx.fillStyle = dk ? '#d5d8de' : '#3f444c';
    ctx.fillText(l.n, 0, -8);
    ctx.restore();
  }
  ctx.textBaseline = 'alphabetic';
}
/* ---------- gestorías agrupadas cuando el mapa está lejos ---------- */
let clHits = [];
/* Gestorías estables al acercar y alejar:
   · gCards: las tarjetas aparecen al pasar de 13.6 y se quitan hasta bajar de 13.4 (no parpadean en el límite).
   · gClCache: los grupos se calculan por nivel de zoom (cada medio nivel) y no en cada cuadro, así no brincan.
   · lblPrev: una tarjeta ya visible conserva su lugar mientras se mueve el mapa; al soltar se reacomoda por prioridad. */
var gCards = false,
  gClCache = null,
  lblPrev = new Set(),
  lblT = 0,
  lblSettle = false;
function gClusters() {
  let zq = gClCache ? gClCache.zq : -1;
  if (Math.abs(view.z - zq) > 0.35) zq = Math.round(view.z * 2) / 2;
  if (gClCache && gClCache.zq === zq && gClCache.n === S.caps.length) return gClCache.G;
  const K = (256 * Math.pow(2, zq)) / 360,
    D = 54,
    G = [];
  S.caps
    .filter((k) => k.k === 'Petición' && k.lon && !k.test && et3(k) !== 'np')
    .sort((a, b) => a.ts - b.ts)
    .forEach((k) => {
      const x = k.lon * K,
        y = (k.lat * K) / 0.9;
      let g = G.find((g) => Math.hypot(g.sx - x, g.sy - y) < D);
      if (!g) G.push((g = { sx: x, sy: y, L: [] }));
      g.L.push(k);
    });
  gClCache = { zq, n: S.caps.length, G };
  return G;
}
function drawCallouts() {
  clHits = [];
  if (window.MAE && todayIso() >= DIAD) {
    gHits = [];
    return;
  }
  if (view.z >= 13.6) gCards = true;
  else if (view.z < 13.4) gCards = false;
  if (window.MAE || S.prefs.gOff || gCards) {
    /* parte 1 · viene de: casillas y gestorías en el mapa */
    parte1: {
      if (!window.MAE && S.prefs.gOff) {
        gHits = [];
        break parte1;
      }
      /* parte 2 · viene de: casillas y gestorías en el mapa */
      parte2: {
        gHits = [];
        const mae = !!window.MAE;
        if (!mae && !gCards) break parte2;
        const dk = dark(),
          big = mae ? 1.12 : 1;
        const L = S.caps
          .filter((k) => k.k === 'Petición' && k.lon && !k.test)
          .map((k) => {
            const q = proj(k.lon, k.lat);
            return { k, q };
          })
          .filter((o) => o.q[0] > -120 && o.q[0] < W + 120 && o.q[1] > -20 && o.q[1] < H + 90);
        const keep = lblSettle ? new Set() : lblPrev;
        const pr = (o) =>
          (o.k === mvSel ? -20 : 0) +
          (keep.has(o.k) ? -8 : 0) +
          (o.k.urg === 'urgente' && o.k.st !== 'res' ? 0 : 1) +
          ({ pend: 0, gest: 1, res: 2 }[o.k.st] || 0) * 2;
        L.sort((a, b) => pr(a) - pr(b) || b.k.ts - a.k.ts);
        const boxes = [],
          labeled = [],
          dots = [];
        let xmax = W - 4;
        if (mae) {
          const m = document.getElementById('mv');
          if (m) {
            const mr = m.getBoundingClientRect(),
              cr = cv.getBoundingClientRect();
            if (mr.left > cr.left + 100) xmax = mr.left - cr.left - 8;
          }
        }
        const H1 = Math.round(46 * big),
          R = Math.round(15 * big);
        ctx.font = '700 ' + Math.round(13 * big) + 'px system-ui';
        L.forEach((o) => {
          const k = o.k,
            t1 = (k.cat || 'Gestoría') + (k.urg === 'urgente' && k.st !== 'res' ? ' · Urgente' : '');
          ctx.font = '700 ' + Math.round(13 * big) + 'px system-ui';
          const w1 = ctx.measureText(t1).width;
          ctx.font = Math.round(12 * big) + 'px system-ui';
          const t2raw = (k.t || '').replace(/\s+/g, ' ').trim() || (typeof gCol === 'function' ? gCol(k) : '') || STN[k.st] || '';
          const w = Math.min(
            Math.round(230 * big),
            Math.max(w1, Math.min(ctx.measureText(t2raw).width, Math.round(170 * big))) + R * 2 + 30,
          );
          const dentro = o.q[0] > 22 && o.q[0] < xmax - 22 && o.q[1] > 0 && o.q[1] < H + 40;
          const x = dentro ? Math.max(4, Math.min(xmax - w, o.q[0] - w / 2)) : o.q[0] - w / 2,
            y = o.q[1] - 12 - H1;
          const bx = [x - 4, y - 4, x + w + 4, o.q[1] + 4];
          if (
            (!mae && y < 58) ||
            x < 4 ||
            x + w > xmax ||
            boxes.some((b) => !(bx[2] < b[0] || bx[0] > b[2] || bx[3] < b[1] || bx[1] > b[3]))
          ) {
            dots.push(o);
            return;
          }
          boxes.push(bx);
          labeled.push({ o, x, y, w, t1, t2raw });
        });
        lblPrev = new Set(labeled.map((a) => a.o.k));
        if (lblSettle) lblSettle = false;
        else {
          clearTimeout(lblT);
          lblT = setTimeout(() => {
            lblSettle = true;
            reqDraw();
          }, 450);
        }
        dots.forEach((o) => {
          const c = stcK(o.k);
          ctx.beginPath();
          ctx.arc(o.q[0], o.q[1], 7 * big, 0, 7);
          ctx.fillStyle = c;
          ctx.shadowColor = '#0005';
          ctx.shadowBlur = 4;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          gHits.push([o.q[0] - 10, o.q[1] - 10, o.q[0] + 10, o.q[1] + 10, o.k]);
        });
        labeled.reverse().forEach(({ o, x, y, w, t1, t2raw }) => {
          const k = o.k,
            c = stcK(k),
            sel = k === mvSel;
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,.28)';
          ctx.shadowBlur = 14;
          ctx.shadowOffsetY = 4;
          rrect(x, y, w, H1, 12);
          ctx.fillStyle = dk ? '#2c2c2e' : '#fff';
          ctx.fill();
          ctx.restore();
          ctx.beginPath();
          ctx.moveTo(o.q[0] - 7, y + H1 - 0.5);
          ctx.lineTo(o.q[0], o.q[1] - 3);
          ctx.lineTo(o.q[0] + 7, y + H1 - 0.5);
          ctx.closePath();
          ctx.fillStyle = dk ? '#2c2c2e' : '#fff';
          ctx.fill();
          if (sel) {
            rrect(x, y, w, H1, 12);
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = c;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(o.q[0], o.q[1], 4, 0, 7);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
          const cx = x + 8 + R,
            cy = y + H1 / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, R, 0, 7);
          ctx.fillStyle = catC(k.cat);
          ctx.fill();
          const sc = (R * 1.15) / 24;
          ctx.save();
          ctx.translate(cx - 12 * sc, cy - 12 * sc);
          ctx.scale(sc, sc);
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          icP(CATI[k.cat] || 'pin').forEach((pp) => ctx.stroke(pp));
          ctx.restore();
          /* estado: punto en la esquina del ícono */
          ctx.beginPath();
          ctx.arc(cx + R * 0.72, cy + R * 0.72, R * 0.38, 0, 7);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = dk ? '#2c2c2e' : '#fff';
          ctx.stroke();
          const tx = x + R * 2 + 16,
            tw = w - (R * 2 + 24);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.font = '700 ' + Math.round(13 * big) + 'px system-ui';
          ctx.fillStyle = dk ? '#f2f2f2' : '#111';
          const u = k.urg === 'urgente' && k.st !== 'res';
          if (u) {
            const base = k.cat || 'Gestoría';
            ctx.fillText(fitTxt(base, tw), tx, y + H1 / 2 - 3);
            const bw = ctx.measureText(base).width;
            if (bw < tw - 10) {
              ctx.fillStyle = '#d93025';
              ctx.fillText(fitTxt(' · Urgente', tw - bw), tx + bw, y + H1 / 2 - 3);
            }
          } else ctx.fillText(fitTxt(t1, tw), tx, y + H1 / 2 - 3);
          ctx.font = Math.round(12 * big) + 'px system-ui';
          ctx.fillStyle = dk ? '#b0b0b5' : '#5f6368';
          ctx.fillText(fitTxt(t2raw, tw), tx, y + H1 / 2 + 13);
          gHits.push([x, y, x + w, o.q[1] + 4, k]);
        });
      }
    }
    return;
  }
  gHits = [];
  gClusters().forEach((g) => {
    let lon = 0,
      lat = 0,
      op = 0,
      w = 2;
    g.L.forEach((k) => {
      lon += k.lon;
      lat += k.lat;
      const e = et3(k);
      if (e !== 'res') op++;
      const r = e === 'res' ? 2 : e === 'pro' ? 1 : 0;
      if (r < w) w = r;
    });
    const n = g.L.length,
      q = proj(lon / n, lat / n),
      x = q[0],
      y = q[1];
    if (x < -30 || x > W + 30 || y < -30 || y > H + 30) return;
    const c = ['#d93025', '#f29900', '#1a9d2b'][w];
    if (n === 1) {
      /* una sola: punto del color de su estado; al tocarlo se abre la gestoría */
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 7);
      ctx.fillStyle = c;
      ctx.shadowColor = '#0005';
      ctx.shadowBlur = 4;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      gHits.push([x - 14, y - 14, x + 14, y + 14, g.L[0]]);
      return;
    }
    const v = op || n,
      r = 12 + Math.min(10, Math.sqrt(v) * 2.4);
    ctx.beginPath();
    ctx.arc(x, y, r + 5, 0, 7);
    ctx.fillStyle = c + '38';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = c;
    ctx.shadowColor = '#0005';
    ctx.shadowBlur = 5;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = '700 ' + (v > 99 ? 11 : 13) + 'px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(v, x, y + 0.5);
    ctx.textBaseline = 'alphabetic';
    clHits.push([x, y, r + 7, g.L]);
  });
}
function gTap(x, y) {
  const h = clHits.find((a) => Math.hypot(a[0] - x, a[1] - y) < a[2]);
  if (!h) return gestoriaTap(x, y);
  setFollow(false);
  fitBounds(
    h[3].map((k) => [k.lon, k.lat]),
    0.5,
  );
  if (view.z > 16) view.z = 16;
  if (view.z < 13.6) view.z = 13.6;
  _auto = null;
  reqDraw();
  return true;
}
/* lyApply() se llama al final del arranque (99-arranque): las capas de gestorías y estructura usan funciones de módulos posteriores. */

/* casas de seccionales (S, morado) y manzaneras (M, verde): vienen solo del servidor */
function casasLista() {
  try {
    return (window.SRV && window.SRV.casas && window.SRV.casas.lista()) || [];
  } catch (e) {
    return [];
  }
}
