/* Resumen diario y semanal en PDF, para mandarlo por WhatsApp.
   Solo el candidato y la coordinación (C1, C2). Se arma en el teléfono, sin internet:
   cada página se dibuja en un lienzo y se guarda como imagen dentro de un PDF sencillo. */
const RES_W = 1240,
  RES_H = 1754;
const resPuede = () => {
  const u = curUser();
  return !u || u.rol === 'c1' || u.rol === 'c2';
};

/* ---------- datos del periodo ---------- */
function resDatos(modo, hasta) {
  const fin = hasta || todayIso(),
    ini = modo === 'sem' ? isoAdd(fin, -6) : fin,
    t0 = new Date(ini + 'T00:00:00').getTime(),
    t1 = new Date(fin + 'T23:59:59').getTime(),
    enT = (ts) => ts >= t0 && ts <= t1,
    enF = (f) => f && f >= ini && f <= fin,
    diaDe = (ts) => isoOf(new Date(ts));
  const dias = [];
  for (let f = ini; f <= fin; f = isoAdd(f, 1)) dias.push(f);
  /* recorridos */
  const prog = DAYS.filter((d) => enF(d.fecha)),
    hechos = DAYS.filter((d) => dd(d).done && enT(dd(d).at || 0)),
    progHechos = prog.filter((d) => dd(d).done),
    atras = DAYS.filter((d) => !dd(d).done && d.fecha < todayIso()),
    totHechos = DAYS.filter((d) => dd(d).done).length,
    km = hechos.reduce((a, d) => a + (d.len || 0), 0) / 1000,
    secsV = new Set(hechos.flatMap((d) => d.secs));
  /* puertas */
  const T = S.tally.filter((x) => !x.test && enT(x.ts)),
    pu = { fav: 0, ind: 0, con: 0, na: 0 };
  T.forEach((x) => (pu[x.r] = (pu[x.r] || 0) + 1));
  const V = vVotos();
  /* gestorías */
  const G = S.caps.filter((c) => c.k === 'Petición' && !c.test),
    cuando = (c, sts) => {
      const h = (c.hist || []).filter((x) => sts.includes(x.st));
      return h.length ? h[h.length - 1].ts : 0;
    },
    nuevas = G.filter((c) => enT(c.ts)),
    resueltas = G.filter((c) => /^(res|cer)$/.test(etOf(c)) && enT(cuando(c, ['res', 'cer']))),
    abiertas = G.filter((c) => gOpen3(c)),
    urg = abiertas.filter((c) => c.urg === 'urgente'),
    viejas = abiertas.filter((c) => Date.now() - c.ts > 3 * 864e5),
    porCat = {};
  nuevas.forEach((c) => (porCat[c.cat || 'Otra'] = (porCat[c.cat || 'Otra'] || 0) + 1));
  /* estructura */
  let pvN = 0;
  Object.values(S.org.mz || {}).forEach((L) =>
    (L || []).forEach((m) => {
      if (enT(m.at || 0)) pvN += 0;
      (m.pt || []).forEach((p) => (p.pr || []).forEach((v) => enT(v.at || 0) && pvN++));
    }),
  );
  const ptN = Object.values(S.org.mz || {}).reduce((a, L) => a + (L || []).reduce((b, m) => b + (m.pt || []).filter((p) => enT(p.at || 0)).length, 0), 0),
    OT = orgTot();
  /* agenda y gastos */
  let evs = [];
  try {
    evs = fzEvents().filter((e) => !e.del);
  } catch (e) {}
  const evP = evs.filter((e) => enF(e.f) && e.est !== 'cancel'),
    evHechos = evP.filter((e) => e.est === 'hecho'),
    manana = isoAdd(fin, 1),
    sigue = evs.filter((e) => e.f === manana && e.est !== 'cancel' && !e.auto),
    recSigue = DAYS.filter((d) => d.fecha === manana);
  let gas = 0,
    gasTot = 0,
    tope = 0;
  try {
    gas = (S.fz.g || []).filter((g) => enF(g.f)).reduce((a, g) => a + (+g.m || 0), 0);
    gasTot = fzSpent().s;
    tope = +S.fz.cfg.tope || 0;
  } catch (e) {}
  /* por día, para la semana */
  const serie = dias.map((f) => ({
    f,
    pu: S.tally.filter((x) => !x.test && diaDe(x.ts) === f).length,
    g: G.filter((c) => diaDe(c.ts) === f).length,
    r: DAYS.filter((d) => dd(d).done && dd(d).at && diaDe(dd(d).at) === f).length,
  }));
  return {
    modo,
    ini,
    fin,
    dias,
    rec: { prog: prog.length, progHechos: progHechos.length, hechos: hechos.length, atras: atras.length, tot: totHechos, de: DAYS.length, km, secs: secsV.size },
    pu: Object.assign(pu, { tot: T.length }),
    V,
    ges: { nuevas: nuevas.length, resueltas: resueltas.length, abiertas: abiertas.length, urg: urg.length, viejas: viejas.length, porCat, urgL: urg.slice(0, 4) },
    est: { pv: pvN, pt: ptN, OT },
    ag: { evP, evHechos: evHechos.length, sigue, recSigue },
    gas: { gas, gasTot, tope },
    serie,
  };
}
function isoOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function isoAdd(f, n) {
  const d = new Date(f + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return isoOf(d);
}

/* ---------- dibujo ---------- */
function resPaginas(D) {
  const css = (v, d) => getComputedStyle(document.documentElement).getPropertyValue(v).trim() || d,
    MARCA = css('--b', '#c8102e'),
    BANDA = MARCA.toLowerCase() === '#c8102e' ? ['#1a9d2b', '#e9e9e9', '#c8102e'] : [MARCA, '#e9e9e9', '#1c86d9'],
    ROJO = '#c8102e',
    VERDE = '#1a9d2b',
    TX = '#1d1f23',
    MU = '#6b7079',
    LN = '#e4e6ea',
    FF = '-apple-system, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
  const pages = [];
  let c, x, y;
  const M = 80,
    AW = RES_W - 2 * M;
  const nueva = () => {
    const cv = document.createElement('canvas');
    cv.width = RES_W;
    cv.height = RES_H;
    c = cv.getContext('2d');
    c.fillStyle = '#fff';
    c.fillRect(0, 0, RES_W, RES_H);
    BANDA.forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect((i * RES_W) / 3, 0, RES_W / 3, 12);
    });
    pages.push(cv);
    y = 90;
    pie();
  };
  const font = (s, w) => (c.font = (w || 400) + ' ' + s + 'px ' + FF);
  const txt = (t, X, Y, s, w, col, al) => {
    font(s, w);
    c.fillStyle = col || TX;
    c.textAlign = al || 'left';
    c.fillText(t, X, Y);
    c.textAlign = 'left';
  };
  const corta = (t, max, s, w) => {
    font(s, w);
    if (c.measureText(t).width <= max) return t;
    while (t.length > 1 && c.measureText(t + '…').width > max) t = t.slice(0, -1);
    return t + '…';
  };
  const pie = () => {
    const quien = (S.users.find((u) => u.rol === 'c1') || {}).n || '';
    txt(
      'Generado ' + new Date().toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + document.title + (quien ? ' · ' + quien : '') + ' · uso interno',
      M,
      RES_H - 50,
      20,
      400,
      MU,
    );
    txt(String(pages.length), RES_W - M, RES_H - 50, 20, 500, MU, 'right');
  };
  const cabe = (h) => {
    if (y + h > RES_H - 110) nueva();
  };
  const titulo = (t) => {
    cabe(120);
    y += 30;
    txt(t, M, y + 34, 34, 700, TX);
    y += 56;
  };
  const caja = (X, Y, w, h, fill) => {
    c.fillStyle = fill || '#f6f7f9';
    c.beginPath();
    c.roundRect(X, Y, w, h, 18);
    c.fill();
  };
  /* fila de cifras: [valor, etiqueta, color] */
  const cifras = (L) => {
    const n = L.length,
      g = 18,
      w = (AW - g * (n - 1)) / n,
      h = 150;
    cabe(h + 10);
    L.forEach((k, i) => {
      const X = M + i * (w + g);
      caja(X, y, w, h);
      txt(String(k[0]), X + 26, y + 74, 54, 700, k[2] || TX);
      font(22, 400);
      const ws = String(k[1]).split(' '),
        ls = [''];
      ws.forEach((p) => {
        const t = (ls[ls.length - 1] + ' ' + p).trim();
        if (c.measureText(t).width > w - 44 && ls[ls.length - 1]) ls.push(p);
        else ls[ls.length - 1] = t;
      });
      ls.slice(0, 2).forEach((l, j) => txt(l, X + 26, y + 108 + j * 26, 22, 400, MU));
    });
    y += h + 18;
  };
  const barra = (lab, v, max, col, sub) => {
    cabe(52);
    txt(corta(lab, 300, 24, 500), M, y + 28, 24, 500, TX);
    const bx = M + 320,
      bw = AW - 320 - 120;
    caja(bx, y + 10, bw, 22, '#eef0f3');
    if (max > 0 && v > 0) caja(bx, y + 10, Math.max(22, (bw * Math.min(v, max)) / max), 22, col);
    txt(sub || String(v), RES_W - M, y + 30, 24, 600, TX, 'right');
    y += 50;
  };
  const linea = (t, col, peso) => {
    cabe(42);
    c.fillStyle = col || ROJO;
    c.beginPath();
    c.arc(M + 8, y + 20, 7, 0, 7);
    c.fill();
    txt(corta(t, AW - 30, 24, peso || 400), M + 28, y + 29, 24, peso || 400, TX);
    y += 42;
  };
  const nota = (t) => {
    cabe(40);
    txt(t, M, y + 26, 22, 400, MU);
    y += 40;
  };
  const sep = () => {
    c.fillStyle = LN;
    c.fillRect(M, y + 8, AW, 2);
    y += 18;
  };
  const fmtF = (f, o) => fdate(f, o || { weekday: 'long', day: 'numeric', month: 'long' });
  const pc = (a, b) => (b ? Math.round((100 * a) / b) : 0) + '%';
  const $$ = (n) => '$' + Math.round(n).toLocaleString('es-MX');

  nueva();
  /* encabezado */
  const sem = D.modo === 'sem';
  txt(sem ? 'Resumen de la semana' : 'Resumen del día', M, y + 50, 60, 800, TX);
  y += 92;
  const rango = sem
    ? fdate(D.ini, { day: 'numeric', month: 'long' }) + ' al ' + fdate(D.fin, { day: 'numeric', month: 'long', year: 'numeric' })
    : fmtF(D.fin, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  txt(rango.charAt(0).toUpperCase() + rango.slice(1), M, y + 30, 30, 400, MU);
  const nD = daysTo(DIAD);
  if (nD >= 0) {
    font(28, 700);
    const t = nD ? 'Faltan ' + nD + ' días para el Día D' : 'Hoy es el Día D',
      w = c.measureText(t).width + 48;
    caja(RES_W - M - w, y - 14, w, 60, MARCA + '18');
    txt(t, RES_W - M - 24, y + 26, 28, 700, MARCA, 'right');
  }
  y += 60;
  sep();

  /* lo más importante */
  titulo('Lo más importante');
  const R = D.rec,
    Gs = D.ges;
  const claves = [];
  if (R.prog) claves.push([R.progHechos + ' de ' + R.prog + ' recorridos programados se hicieron', R.progHechos >= R.prog ? VERDE : ROJO]);
  if (D.pu.tot) claves.push([fmt(D.pu.tot) + ' puertas tocadas, ' + fmt(D.pu.fav) + ' a favor (' + pc(D.pu.fav, D.pu.tot) + ')', VERDE]);
  claves.push([Gs.nuevas + ' gestorías nuevas y ' + Gs.resueltas + ' resueltas; quedan ' + Gs.abiertas + ' abiertas', Gs.urg ? ROJO : VERDE]);
  if (Gs.urg) claves.push([Gs.urg + ' urgentes sin resolver', ROJO]);
  if (R.atras) claves.push([R.atras + ' recorridos atrasados en total', ROJO]);
  if (D.est.pv || D.est.pt) claves.push([D.est.pv + ' promovidos y ' + D.est.pt + ' promotores nuevos en la estructura', VERDE]);
  if (D.gas.tope && D.gas.gasTot / D.gas.tope >= 0.8) claves.push(['Gastos al ' + pc(D.gas.gasTot, D.gas.tope) + ' del tope', ROJO]);
  claves.forEach((k) => linea(k[0], k[1], 500));

  /* recorridos y puertas */
  titulo('Recorridos y puertas');
  cifras([
    [R.hechos, sem ? 'recorridos hechos en la semana' : 'recorridos hechos hoy', VERDE],
    [R.km.toFixed(1), 'kilómetros caminados'],
    [R.secs, 'secciones visitadas'],
    [R.atras, 'atrasados en total', R.atras ? ROJO : TX],
  ]);
  cifras([
    [fmt(D.pu.tot), 'puertas tocadas'],
    [fmt(D.pu.fav), 'a favor', VERDE],
    [fmt(D.pu.ind), 'indecisos', '#b08600'],
    [fmt(D.pu.con), 'en contra', ROJO],
  ]);
  barra('Recorridos de campaña', R.tot, R.de, VERDE, R.tot + ' de ' + R.de);
  barra('A favor identificados', D.V.fav, D.V.meta, ROJO, fmt(D.V.fav) + ' de ' + fmt(D.V.meta));

  /* semana día por día */
  if (sem) {
    titulo('Día por día');
    const mx = Math.max(1, ...D.serie.map((s) => s.pu)),
      mg = Math.max(1, ...D.serie.map((s) => s.g)),
      h = 260,
      w = AW / 7;
    cabe(h + 90);
    D.serie.forEach((s, i) => {
      const X = M + i * w,
        bh = (h - 40) * (s.pu / mx),
        gh = (h - 40) * (s.g / mg);
      caja(X + w * 0.16, y + h - bh, w * 0.3, Math.max(bh, 4), VERDE);
      caja(X + w * 0.54, y + h - gh, w * 0.3, Math.max(gh, 4), ROJO);
      txt(String(s.pu), X + w * 0.31, y + h - bh - 10, 20, 600, TX, 'center');
      txt(String(s.g), X + w * 0.69, y + h - gh - 10, 20, 600, TX, 'center');
      txt(fdate(s.f, { weekday: 'short' }).replace('.', ''), X + w / 2, y + h + 34, 22, 600, TX, 'center');
      txt(fdate(s.f, { day: 'numeric' }), X + w / 2, y + h + 62, 20, 400, MU, 'center');
    });
    y += h + 84;
    c.fillStyle = VERDE;
    c.fillRect(M, y + 10, 22, 22);
    txt('Puertas tocadas', M + 34, y + 29, 22, 400, MU);
    c.fillStyle = ROJO;
    c.fillRect(M + 260, y + 10, 22, 22);
    txt('Gestorías nuevas', M + 294, y + 29, 22, 400, MU);
    y += 50;
  }

  /* gestorías */
  titulo('Gestorías');
  cifras([
    [Gs.nuevas, 'nuevas'],
    [Gs.resueltas, 'resueltas', VERDE],
    [Gs.abiertas, 'abiertas en total'],
    [Gs.urg, 'urgentes abiertas', Gs.urg ? ROJO : TX],
  ]);
  const cats = Object.entries(Gs.porCat).sort((a, b) => b[1] - a[1]);
  if (cats.length) {
    nota('Nuevas por tipo');
    const mxc = cats[0][1];
    cats.slice(0, 6).forEach((k) => barra(k[0], k[1], mxc, (CAT_GC && CAT_GC[k[0]]) || ROJO));
  }
  if (Gs.urgL.length) {
    nota('Urgentes por atender');
    Gs.urgL.forEach((g) => linea((g.cat || 'Gestoría') + ' · ' + (g.t || '') + (g.sec ? ' · secc. ' + pad(g.sec) : ''), ROJO));
  }
  if (Gs.viejas) nota(Gs.viejas + ' abiertas tienen más de 3 días');

  /* estructura */
  const OT = D.est.OT;
  titulo('Estructura');
  cifras([
    [D.est.pv, 'promovidos nuevos', VERDE],
    [D.est.pt, 'promotores nuevos'],
    [OT.sec[0] + '/' + OT.sec[1], 'secciones con seccional'],
    [pc(OT.pv[0], OT.pv[1]), 'de los promovidos de la meta'],
  ]);
  barra('Promovidos', OT.pv[0], OT.pv[1], VERDE, fmt(OT.pv[0]) + ' de ' + fmt(OT.pv[1]));
  barra('Promotores', OT.pro[0], OT.pro[1], VERDE, fmt(OT.pro[0]) + ' de ' + fmt(OT.pro[1]));

  /* agenda y gastos */
  titulo('Agenda y gastos');
  cifras([
    [D.ag.evP.length, sem ? 'eventos en la semana' : 'eventos del día'],
    [D.ag.evHechos, 'realizados', VERDE],
    [$$(D.gas.gas), sem ? 'gastado en la semana' : 'gastado hoy'],
    [D.gas.tope ? pc(D.gas.gasTot, D.gas.tope) : '—', D.gas.tope ? 'del tope de gastos' : 'tope sin capturar', D.gas.tope && D.gas.gasTot / D.gas.tope >= 0.8 ? ROJO : TX],
  ]);
  const evL = D.ag.evP.filter((e) => !e.auto),
    evMax = sem ? 5 : 6;
  evL.slice(0, evMax).forEach((e) =>
    linea((sem ? fdate(e.f, { weekday: 'short', day: 'numeric' }) + ' · ' : '') + (e.hi ? e.hi + ' · ' : '') + (e.n || 'Evento') + (e.lug ? ' · ' + e.lug : ''), e.est === 'hecho' ? VERDE : MU),
  );
  if (evL.length > evMax) nota('y ' + (evL.length - evMax) + ' eventos más');

  /* lo que sigue */
  if (!sem && (D.ag.sigue.length || D.ag.recSigue.length)) {
    titulo('Mañana');
    D.ag.recSigue.forEach((d) => linea('Recorrido ' + String(d.turno).toLowerCase() + ' · secciones ' + d.secs.map(pad).join(', '), VERDE));
    D.ag.sigue.slice(0, 6).forEach((e) => linea((e.hi ? e.hi + ' · ' : '') + (e.n || 'Evento') + (e.lug ? ' · ' + e.lug : ''), MU));
  }
  return pages;
}
const CAT_GC = typeof CATC !== 'undefined' ? CATC : null;

/* ---------- PDF con una imagen por página ---------- */
function resPDF(pages) {
  const enc = new TextEncoder(),
    partes = [],
    offs = [];
  let len = 0;
  const put = (b) => {
    if (typeof b === 'string') b = enc.encode(b);
    partes.push(b);
    len += b.length;
  };
  const PW = 595.28,
    PH = 841.89;
  const n = pages.length,
    obj = (i) => {
      offs[i] = len;
    };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  obj(1);
  put('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  obj(2);
  put('2 0 obj\n<< /Type /Pages /Count ' + n + ' /Kids [' + pages.map((_, i) => 3 + i * 3 + ' 0 R').join(' ') + '] >>\nendobj\n');
  pages.forEach((cv, i) => {
    const p = 3 + i * 3,
      im = p + 1,
      ct = p + 2;
    const b64 = cv.toDataURL('image/jpeg', 0.86).split(',')[1],
      bin = atob(b64),
      jpg = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k++) jpg[k] = bin.charCodeAt(k);
    obj(p);
    put(
      p +
        ' 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
        PW +
        ' ' +
        PH +
        '] /Resources << /XObject << /Im' +
        i +
        ' ' +
        im +
        ' 0 R >> >> /Contents ' +
        ct +
        ' 0 R >>\nendobj\n',
    );
    obj(im);
    put(im + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n');
    put(jpg);
    put('\nendstream\nendobj\n');
    const s = 'q ' + PW + ' 0 0 ' + PH + ' 0 0 cm /Im' + i + ' Do Q';
    obj(ct);
    put(ct + ' 0 obj\n<< /Length ' + s.length + ' >>\nstream\n' + s + '\nendstream\nendobj\n');
  });
  const tot = 3 + n * 3,
    xref = len;
  let x = 'xref\n0 ' + tot + '\n0000000000 65535 f \n';
  for (let i = 1; i < tot; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  put(x + 'trailer\n<< /Size ' + tot + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  const out = new Uint8Array(len);
  let o = 0;
  partes.forEach((b) => {
    out.set(b, o);
    o += b.length;
  });
  return out;
}
function resumenPDF(modo, hasta) {
  if (!resPuede()) return;
  const D = resDatos(modo, hasta),
    pdf = resPDF(resPaginas(D)),
    nom = (modo === 'sem' ? 'resumen_semana_' : 'resumen_dia_') + document.title.replace(/\W+/g, '') + '_' + D.fin + '.pdf';
  shareFile(nom, pdf, 'application/pdf');
  return pdf;
}

/* ---------- botones en Más y en Avance ---------- */
(function () {
  const tarjeta = () =>
    '<div class="card rescard"><b>' +
    svgIc('file') +
    ' Resúmenes en PDF</b><span class="mut">Recorridos, puertas, gestorías, estructura, agenda y gastos. Para mandar por WhatsApp.</span><div class="row"><button class="btn sec" data-resu="dia">' +
    svgIc('share') +
    ' Del día</button><button class="btn sec" data-resu="sem">' +
    svgIc('share') +
    ' De la semana</button></div></div>';
  const pega = () => {
    if (!resPuede() || panel.querySelector('.rescard')) return;
    const h = panel.querySelector('#musers') || panel.querySelector('h1');
    if (!h) return;
    h.insertAdjacentHTML('afterend', tarjeta());
    panel.querySelectorAll('[data-resu]').forEach((b) => (b.onclick = () => resumenPDF(b.dataset.resu)));
  };
  const m0 = rMas;
  rMas = function () {
    m0.apply(this, arguments);
    pega();
  };
  const a0 = rAv;
  rAv = function () {
    a0.apply(this, arguments);
    pega();
  };
})();
