/* Capa visual: resumen gráfico en Hoy, gráficas en Avance y Gestorías, mapa de calor, mapa de casillas del Día D,
   ánimo de Jorgito y pantallas vacías. Todo decora lo que ya pintó cada pestaña; no cambia datos. */

/* ---------- utilidades ---------- */
const vPc = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((100 * a) / b))) : 0);
/* proyección del municipio a un recuadro SVG de ancho w */
function vProj(w, pad) {
  pad = pad == null ? 6 : pad;
  const K = Math.cos((25.74 * Math.PI) / 180);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  OUTER.forEach(([lo, la]) => {
    x0 = Math.min(x0, lo * K);
    x1 = Math.max(x1, lo * K);
    y0 = Math.min(y0, -la);
    y1 = Math.max(y1, -la);
  });
  const s = (w - 2 * pad) / Math.max(x1 - x0, y1 - y0),
    h = Math.round((y1 - y0) * s + 2 * pad);
  const P = (lo, la) => [pad + (lo * K - x0) * s, pad + (-la - y0) * s];
  const path = (pts) => 'M' + pts.map(([lo, la]) => P(lo, la).map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
  return { P, path, h };
}
function vRing(p, c, big, small, size) {
  const r = 34,
    C = 2 * Math.PI * r;
  p = Math.max(0, Math.min(1, p || 0));
  return (
    '<svg class="vring" width="' +
    (size || 76) +
    '" height="' +
    (size || 76) +
    '" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="' +
    r +
    '" fill="none" stroke="var(--line)" stroke-width="9"/><circle class="ringp" cx="40" cy="40" r="' +
    r +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' +
    C.toFixed(1) +
    '" stroke-dashoffset="' +
    (C * (1 - p)).toFixed(1) +
    '" style="--C:' +
    C.toFixed(1) +
    '" transform="rotate(-90 40 40)"/><text x="40" y="' +
    (small ? 41 : 47) +
    '" text-anchor="middle" font-size="' +
    (String(big).length > 4 ? 15 : 19) +
    '" font-weight="800" fill="currentColor">' +
    big +
    '</text>' +
    (small ? '<text x="40" y="56" text-anchor="middle" font-size="10" fill="currentColor" opacity=".65">' + small + '</text>' : '') +
    '</svg>'
  );
}
/* recorrido en miniatura */
function vRuta(d, w) {
  const C = d.coords;
  if (!C || C.length < 2) return '';
  const K = Math.cos((25.74 * Math.PI) / 180);
  let x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  C.forEach(([lo, la]) => {
    x0 = Math.min(x0, lo * K);
    x1 = Math.max(x1, lo * K);
    y0 = Math.min(y0, -la);
    y1 = Math.max(y1, -la);
  });
  const pad = 6,
    s = (w - 2 * pad) / Math.max(x1 - x0, y1 - y0, 1e-6);
  const ox = (w - (x1 - x0) * s) / 2,
    oy = (w - (y1 - y0) * s) / 2;
  const P = ([lo, la]) => [(ox + (lo * K - x0) * s).toFixed(1), (oy + (-la - y0) * s).toFixed(1)];
  const step = Math.max(1, Math.floor(C.length / 120));
  const pts = C.filter((_, i) => i % step === 0 || i === C.length - 1).map(P);
  const o = dd(d),
    col = o.done ? '#1a9d2b' : '#c8102e';
  return (
    '<svg class="vruta" width="' +
    w +
    '" height="' +
    w +
    '" viewBox="0 0 ' +
    w +
    ' ' +
    w +
    '" aria-hidden="true"><polyline points="' +
    pts.map((p) => p.join(',')).join(' ') +
    '" fill="none" stroke="' +
    col +
    '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="' +
    pts[0][0] +
    '" cy="' +
    pts[0][1] +
    '" r="3.6" fill="#1a9d2b" stroke="#fff" stroke-width="1.5"/><circle cx="' +
    pts.at(-1)[0] +
    '" cy="' +
    pts.at(-1)[1] +
    '" r="3.6" fill="#d93025" stroke="#fff" stroke-width="1.5"/></svg>'
  );
}
function vVotos() {
  const RT = S.tally.filter((x) => !x.test),
    fav = RT.filter((x) => x.r === 'fav').length;
  const secs = [...new Set(DAYS.flatMap((d) => d.secs))],
    meta = secs.reduce((a, s) => a + (SB[s].delta || 0), 0);
  return { fav, meta, doors: RT.length };
}

/* ---------- Hoy: resumen gráfico arriba ---------- */
function vHoy() {
  if (cur) return;
  const t = todayIso(),
    nD = daysTo(DIAD),
    done = DAYS.filter((d) => dd(d).done).length,
    V = vVotos();
  const g = panel.querySelector('.hgreet');
  const hero = document.createElement('div');
  hero.className = 'vhero';
  hero.innerHTML =
    '<button class="vh1" data-go="dd"><b>' +
    (nD > 0 ? nD : nD === 0 ? '¡Hoy!' : '—') +
    '</b><span>' +
    (nD > 0 ? 'días para el Día D' : nD === 0 ? 'es el Día D' : 'después de la elección') +
    '</span></button>' +
    '<button class="vh2" data-go="av">' +
    vRing(done / DAYS.length, '#1a9d2b', done, 'de ' + DAYS.length, 68) +
    '<span>recorridos</span></button>' +
    '<button class="vh2" data-go="av">' +
    vRing(V.fav / Math.max(1, V.meta), '#c8102e', vPc(V.fav, V.meta) + '%', fmt(V.fav), 68) +
    '<span>votos a favor de la meta</span></button>';
  (g || panel.firstChild) && (g ? g.after(hero) : panel.prepend(hero));
  hero.querySelectorAll('[data-go]').forEach(
    (b) =>
      (b.onclick = () => {
        tab = b.dataset.go;
        if (tab === 'dd') ddv = 'tab';
        render();
      }),
  );
  /* las píldoras de Día D y recorridos ya están en el resumen */
  const hs = panel.querySelector('.hstat');
  if (hs) {
    const dd0 = hs.querySelector('#hdd');
    if (dd0) dd0.remove();
    [...hs.querySelectorAll('span.pill')].forEach((p) => /recorridos/.test(p.textContent) && p.remove());
    if (!hs.children.length) hs.remove();
  }
  /* miniatura de la ruta en cada recorrido */
  panel.querySelectorAll('.drow[data-d]').forEach((el) => {
    const d = DAYS.find((x) => String(x.dia) === el.dataset.d);
    if (!d || el.querySelector('.vruta')) return;
    const ic = el.querySelector('.dic');
    if (ic) {
      ic.classList.add('dicmap');
      ic.innerHTML = vRuta(d, 52) + '<span class="dicturno">' + svgIc(d.turno === 'Mañana' ? 'sun' : 'sunset') + '</span>';
    }
  });
}

/* ---------- Avance: avance por zona ---------- */
function vAv() {
  const anchor = panel.querySelector('.avburn') || panel.querySelector('.avleg');
  if (!anchor || panel.querySelector('.vzonas')) return;
  const visited = new Set([...DONESEC, ...(window.DONEPART || [])]),
    RT = S.tally.filter((x) => !x.test && x.r === 'fav');
  const Z = ZN.map((z) => {
    const secs = z.secs,
      v = secs.filter((s) => visited.has(s)).length,
      meta = secs.reduce((a, s) => a + (SB[s].delta || 0), 0),
      fav = RT.filter((x) => secs.includes(x.sec)).length;
    return { n: 'Zona ' + (z.i + 1), v, t: secs.length, meta, fav };
  });
  const box = document.createElement('div');
  box.className = 'vzonas';
  box.innerHTML =
    '<h2>Avance por zona</h2><div class="vzleg"><span><i style="background:#1a9d2b"></i>Secciones recorridas</span><span><i style="background:#c8102e"></i>Votos a favor de la meta</span></div>' +
    Z.map(
      (z) =>
        '<div class="vz"><b>' +
        z.n +
        '</b><div class="vzb"><div class="bar"><i style="width:' +
        vPc(z.v, z.t) +
        '%;background:#1a9d2b"></i></div><em>' +
        z.v +
        '/' +
        z.t +
        '</em></div><div class="vzb"><div class="bar"><i style="width:' +
        vPc(z.fav, z.meta) +
        '%;background:#c8102e"></i></div><em>' +
        vPc(z.fav, z.meta) +
        '%</em></div></div>',
    ).join('') +
    '<div class="vzmaps">' +
    ZN.map((z) => {
      const G = vProj(150, 4),
        v = z.secs.filter((s) => visited.has(s)).length;
      return (
        '<button class="vzm" data-z="' +
        z.i +
        '"><svg viewBox="0 0 150 ' +
        G.h +
        '" aria-hidden="true">' +
        Object.keys(SB)
          .map((k) => '<path d="' + G.path(SB[k].rings[0]) + '" fill="' + (z.secs.includes(+k) ? (visited.has(+k) ? '#1a9d2b' : 'var(--vzi,#c7cdd5)') : 'var(--vzo,#f1f3f5)') + '" stroke="var(--card)" stroke-width=".6"/>')
          .join('') +
        '</svg><b>Zona ' +
        (z.i + 1) +
        '</b><span>' +
        v +
        '/' +
        z.secs.length +
        ' secciones</span></button>'
      );
    }).join('') +
    '</div>';
  anchor.after(box);
  box.querySelectorAll('.vzm').forEach(
    (b) =>
      (b.onclick = () => {
        const z = ZN[+b.dataset.z],
          pts = z.secs.flatMap((s) => SB[s].rings[0]);
        try {
          __sheet('min');
        } catch (e) {}
        fitBounds(pts, 0.08);
        reqDraw();
      }),
  );
}

/* ---------- Gestorías: gráfica por tipo, íconos con color de estado y foto ---------- */
function vCap() {
  const P = S.caps.filter((c) => c.k === 'Petición' && !c.test),
    open = P.filter((c) => ETST[etOf(c)] !== 'res');
  const kpi = panel.querySelector('.kpi');
  if (kpi && open.length && !panel.querySelector('.vtipos')) {
    const by = {};
    open.forEach((c) => (by[c.cat || 'Otro'] = (by[c.cat || 'Otro'] || 0) + 1));
    const L = Object.entries(by)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6),
      mx = L[0][1];
    const box = document.createElement('div');
    box.className = 'vtipos';
    box.innerHTML =
      '<div class="vth">Abiertas por tipo</div>' +
      L.map(
        ([k, n]) =>
          '<button class="vt" style="--c:' +
          catC(k) +
          '" data-cat="' +
          esc(k) +
          '"><span><i class="vtic">' +
          svgIc(CATI[k] || 'pin') +
          '</i>' +
          esc(k) +
          '</span><div class="bar"><i style="width:' +
          Math.max(6, Math.round((100 * n) / mx)) +
          '%"></i></div><b>' +
          n +
          '</b></button>',
      ).join('');
    kpi.after(box);
    box.querySelectorAll('.vt').forEach(
      (b) =>
        (b.onclick = () => {
          capF.cat = b.dataset.cat;
          render();
        }),
    );
  }
  panel.querySelectorAll('.sgcard[data-id]').forEach((el) => {
    const c = S.caps.find((x) => x.id === el.dataset.id);
    if (!c || el.classList.contains('vok')) return;
    el.classList.add('vok');
    const e = etOf(c),
      h = el.querySelector('.h b'),
      ic = h && h.querySelector('svg');
    if (ic) {
      const chip = document.createElement('span');
      chip.className = 'vchip';
      chip.style.setProperty('--c', catC(c.cat));
      chip.style.setProperty('--e', ETC[e]);
      ic.replaceWith(chip);
      chip.appendChild(ic);
    }
    if (c.photos) {
      const ph = document.createElement('div');
      ph.className = 'vfoto';
      el.classList.add('vconfoto');
      el.prepend(ph);
      getPhoto(c.id + '_0')
        .then((b) => {
          if (b) ph.style.backgroundImage = 'url(' + URL.createObjectURL(b) + ')';
          else ph.remove();
        })
        .catch(() => ph.remove());
    }
  });
}

/* ---------- Día D: mapa geográfico de casillas que late con cada reporte ---------- */
function vDD() {
  if (ddv !== 'tab' || panel.querySelector('.vddmap')) return;
  const h2 = [...panel.querySelectorAll('h2')].find((e) => /Mapa de casillas/.test(e.textContent));
  if (!h2) return;
  const live = /en vivo/.test(h2.textContent);
  const W = 330,
    G = vProj(W, 10);
  const COL = { n: '#a3a9b0', i: '#1a9d2b', a: '#c8102e', w: '#f29900', g: '#d93025', h: '#f2c200' };
  const ahora = Date.now();
  let dots = '';
  CASL.forEach((c) => {
    const x = cg(c.id);
    let st;
    if (live) st = casSt(x);
    else st = x.np && x.ns ? 'i' : x.np || x.ns ? 'h' : 'n';
    let lo, la;
    if (c.g && c.g.lon) {
      lo = c.g.lon;
      la = c.g.lat;
    } else {
      const R = SB[c.s].rings[0];
      lo = R.reduce((a, p) => a + p[0], 0) / R.length;
      la = R.reduce((a, p) => a + p[1], 0) / R.length;
    }
    const q = G.P(lo, la),
      ang = c.j * 2.4,
      rr = c.j ? 3 + c.j * 1.1 : 0;
    const cx = (q[0] + Math.cos(ang) * rr).toFixed(1),
      cy = (q[1] + Math.sin(ang) * rr).toFixed(1);
    const nuevo = live && x.t && ahora - x.t < 3 * 60 * 1000;
    dots +=
      (nuevo ? '<circle class="vpulso" cx="' + cx + '" cy="' + cy + '" r="4" fill="none" stroke="' + COL[st] + '" stroke-width="2"/>' : '') +
      '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="3.4" fill="' +
      COL[st] +
      '" stroke="var(--card)" stroke-width=".8"/>';
  });
  const box = document.createElement('div');
  box.className = 'vddmap';
  box.innerHTML =
    '<svg viewBox="0 0 ' +
    W +
    ' ' +
    G.h +
    '" role="img" aria-label="Mapa del municipio con las ' +
    CASL.length +
    ' casillas"><path d="' +
    G.path(OUTER) +
    '" fill="var(--card)" stroke="var(--fg)" stroke-width="1.6" stroke-linejoin="round" opacity=".9"/>' +
    ZN.flatMap((z) => z.secs)
      .map((s) => '<path d="' + G.path(SB[s].rings[0]) + '" fill="none" stroke="var(--line)" stroke-width=".6"/>')
      .join('') +
    dots +
    '</svg>';
  const leg = h2.nextElementSibling && h2.nextElementSibling.classList.contains('ddleg') ? h2.nextElementSibling : h2;
  leg.after(box);
}

/* ---------- Jorgito: ánimo según cómo va el día ---------- */
function dvMood() {
  const box = $('mbox'),
    home = box && box.querySelector('.dvhome');
  if (!home) return;
  const D = dvData(),
    late = D.late.length,
    urg = D.urg.length;
  const m = !D.att ? 'ok' : late >= 3 || urg >= 5 ? 'mal' : 'ojo';
  home.classList.remove('m-ok', 'm-ojo', 'm-mal');
  home.classList.add('m-' + m);
  const big = home.querySelector('.dvbig');
  if (big && !big.querySelector('.dvmood')) {
    const b = document.createElement('span');
    b.className = 'dvmood';
    b.setAttribute('role', 'img');
    b.setAttribute('aria-label', m === 'ok' ? 'Todo al corriente' : m === 'mal' ? 'Hay atrasos importantes' : 'Hay pendientes');
    b.innerHTML = svgIc(m === 'ok' ? 'check' : 'alert');
    big.appendChild(b);
  }
  if (!RM())
    home.querySelectorAll('.dvst > div, .dvr').forEach((el, i) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = 'lvIn .35s ease ' + Math.min(i * 45, 600) + 'ms both';
    });
}

/* ---------- pantallas vacías ---------- */
function vVacio(sel, ic, titulo, texto, boton, accion) {
  const p = [...panel.querySelectorAll(sel)].find((e) => !e.closest('.vvacio'));
  if (!p) return;
  const box = document.createElement('div');
  box.className = 'vvacio';
  box.innerHTML =
    '<div class="vvi">' +
    svgIc(ic) +
    '</div><b>' +
    titulo +
    '</b><p>' +
    texto +
    '</p>' +
    (boton ? '<button class="btn sm">' + boton + '</button>' : '');
  p.replaceWith(box);
  if (boton) box.querySelector('button').onclick = accion;
}
function vVacios() {
  if (tab === 'cap' && !S.caps.length)
    vVacio(
      'p.mut',
      'inbox',
      'Todavía no hay gestorías',
      'Cuando un vecino pida algo en un recorrido, regístralo aquí con foto y ubicación.',
      'Registrar la primera',
      () => openCap(),
    );
}

/* ---------- mapa de calor de gestorías abiertas ---------- */
function drawCalor() {
  return; /* mapa de calor de gestorías retirado */
  const L = S.caps.filter((c) => c.k === 'Petición' && !c.test && c.lon && ETST[etOf(c)] !== 'res');
  if (!L.length) return;
  const r = Math.max(26, Math.min(80, 18 * Math.pow(1.35, view.z - 12)));
  ctx.save();
  L.forEach((c) => {
    const q = proj(c.lon, c.lat);
    if (q[0] < -r || q[0] > W + r || q[1] < -r || q[1] > H + r) return;
    const g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
    g.addColorStop(0, 'rgba(217,48,37,.5)');
    g.addColorStop(0.5, 'rgba(242,153,0,.24)');
    g.addColorStop(1, 'rgba(242,153,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(q[0], q[1], r, 0, 7);
    ctx.fill();
  });
  ctx.restore();
}

/* ---------- entrada: se llama desde render() ---------- */
function visual(t) {
  setTimeout(() => {
    try {
      aniTab(t);
    } catch (e) {}
  }, 0);
  if (t === 'hoy') vHoy();
  else if (t === 'av') vAv();
  else if (t === 'cap') vCap();
  else if (t === 'dd') vDD();
  vVacios();
}

/* ---------- escuelas: las que son sede de casilla, tomadas del listado del INE ---------- */
let ESCU = null;
function escuelas() {
  if (ESCU) return ESCU;
  const re = /escuela|jard[ií]n de ni|primaria|secundaria|preparatoria|colegio|instituto|kinder|cendi|centro de desarrollo infantil|centro de atenci[oó]n m[uú]ltiple|universidad|facultad|preescolar|bachiller|cbtis|conalep|cecati/i;
  const L = [];
  CASI.forEach((g) => {
    if (!g.lg || !re.test(g.lg) || g.lon == null) return;
    const n = g.lg.replace(/\s+turno\s+\w+$/i, '').trim();
    const k = L.find((e) => e.n.toLowerCase() === n.toLowerCase() || Math.hypot((e.lon - g.lon) * 100000, (e.lat - g.lat) * 111000) < 40);
    if (k) {
      k.cas += g.cs.length;
      if (!k.secs.includes(g.s)) k.secs.push(g.s);
    } else L.push({ n, lon: g.lon, lat: g.lat, cas: g.cs.length, secs: [g.s] });
  });
  return (ESCU = L);
}
const escCorto = (n) =>
  n
    .replace(/^Escuela Primaria\s+/i, 'Prim. ')
    .replace(/^Escuela Secundaria( T[ée]cnica)?\s+/i, 'Sec. ')
    .replace(/^Jard[ií]n de Ni[ñn]os\s+/i, 'J. de N. ')
    .replace(/^Escuela\s+/i, 'Esc. ');
function drawEscuelas() {
  if (!S.prefs.escL || window.MAE) return;
  const L = escuelas(),
    lab = view.z >= 16,
    off = casVisible() ? 13 : 0;
  ctx.save();
  L.forEach((e) => {
    const q = proj(e.lon, e.lat),
      x = q[0] - off,
      y = q[1] - off;
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return;
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 10, 20, 20, 6);
    ctx.fillStyle = '#6a3fb5';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    /* libro abierto */
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x, y + 5);
    ctx.moveTo(x, y - 4);
    ctx.quadraticCurveTo(x - 3, y - 6, x - 6, y - 5);
    ctx.lineTo(x - 6, y + 4);
    ctx.quadraticCurveTo(x - 3, y + 3, x, y + 5);
    ctx.moveTo(x, y - 4);
    ctx.quadraticCurveTo(x + 3, y - 6, x + 6, y - 5);
    ctx.lineTo(x + 6, y + 4);
    ctx.quadraticCurveTo(x + 3, y + 3, x, y + 5);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    if (lab) {
      const t = escCorto(e.n),
        s2 = e.cas + ' casilla' + (e.cas > 1 ? 's' : '');
      ctx.font = '600 12px system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255,255,255,.95)';
      ctx.strokeText(t, x + 14, y - 5);
      ctx.fillStyle = '#3b1f6e';
      ctx.fillText(t, x + 14, y - 5);
      ctx.font = '11px system-ui,sans-serif';
      ctx.strokeText(s2, x + 14, y + 9);
      ctx.fillStyle = '#5f6368';
      ctx.fillText(s2, x + 14, y + 9);
    }
  });
  ctx.restore();
}

/* ---------- color propio por tipo de gestoría (el estado va aparte, como punto) ---------- */
const CATC = {
  Alumbrado: '#e0a000',
  Agua: '#1e88e5',
  Drenaje: '#6d4c41',
  Pavimento: '#78909c',
  Basura: '#7cb342',
  Seguridad: '#283593',
  Salud: '#e91e63',
  Empleo: '#00897b',
  Apoyo: '#8e24aa',
  Regularización: '#f57c00',
  Parques: '#2e7d32',
  Otro: '#9e9e9e',
};
const catC = (k) => CATC[k] || '#9e9e9e';

/* ---------- termómetro de votos del Día D (actas capturadas contra la meta) ---------- */
const vMeta = (secs) => (secs || Object.keys(SB)).reduce((a, s) => a + ((SB[s] && SB[s].meta) || 0), 0);
function vTermo(r, meta, sm) {
  const cap = r.b.d || 0,
    est = r.act >= Math.ceil(r.cas * 0.1) && r.lnA ? Math.round((cap * r.lnT) / r.lnA) : null,
    top = Math.max(meta * 1.15, est || 0, cap) || 1,
    pc = (v) => Math.min(100, (100 * v) / top).toFixed(1),
    k = est == null ? null : est / meta,
    cl = k == null ? '' : k >= 1 ? ' ok' : k >= 0.85 ? ' ojo' : ' mal';
  return (
    '<div class="vtermo' + (sm ? ' sm' : '') + cl + '">' +
    '<div class="vtt"><b>' + fmt(cap) + '</b><span>votos de Jorge en ' + r.act + ' de ' + r.cas + ' actas</span></div>' +
    '<div class="vtb"><i class="vcap" style="width:' + pc(cap) + '%"></i>' +
    (est != null ? '<i class="vest" style="width:' + pc(est) + '%"></i>' : '') +
    '<u style="left:' + pc(meta) + '%"><em>Meta ' + fmt(meta) + '</em></u></div>' +
    '<div class="vtl">' +
    (est != null
      ? (r.act === r.cas ? 'Todas las actas · <b>' : '≈ <b>' + fmt(est) + '</b> estimado al cierre · <b>') + Math.round(100 * k) + '%</b> de la meta' + (k >= 1 ? ' ✅' : '')
      : 'El estimado aparece con 10% de actas') +
    '</div></div>'
  );
}
