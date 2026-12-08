/* Fiscalización: eventos y su registro, gastos, tope y avisos. */

S.fz = S.fz || {};
S.fz.ev = S.fz.ev || {};
S.fz.ea = S.fz.ea || {};
S.fz.g = S.fz.g || [];
S.fz.cfg = Object.assign({ tope: 0, uma: 117.31, wa: '' }, S.fz.cfg || {});
const ETP = {
  rec: '🚶 Recorrido casa por casa',
  merc: '🛒 Domingo de mercadito',
  reu: '🏠 Reunión vecinal',
  mit: '📣 Mitin o evento masivo',
  pri: '🤝 Reunión privada',
  med: '🎙️ Entrevista o medios',
  deb: '⚖️ Debate',
  cie: '🎉 Cierre de campaña',
  otr: '📌 Otro',
};
const GCAT = {
  prop: 'Propaganda impresa (volantes, lonas, carteles)',
  util: 'Propaganda utilitaria (gorras, playeras, etc.)',
  bar: 'Bardas',
  esp: 'Espectaculares y vía pública',
  ev: 'Eventos (renta, sonido, templete, sillas)',
  tra: 'Transporte y combustible',
  ali: 'Alimentos y bebidas',
  dig: 'Redes sociales y publicidad digital',
  med: 'Producción de audio, foto y video',
  per: 'Personal y estructura',
  dd: 'Día D (representantes)',
  ofi: 'Oficina y servicios',
  otr: 'Otros',
};
const GPAGO = { tr: 'Transferencia', ch: 'Cheque nominativo', tc: 'Tarjeta', ef: 'Efectivo', esp: 'Aportación en especie' };
const lim90 = () => 90 * (+S.fz.cfg.uma || 117.31);
let agSeg = 'rec',
  evFil = 'prox';
function fzAuto() {
  const L = [];
  DAYS.forEach((d) =>
    L.push({
      id: 'r' + d.dia,
      auto: 1,
      tp: 'rec',
      n: 'Recorrido casa por casa · ' + d.turno,
      f: d.fecha,
      hi: d.turno === 'Mañana' ? '09:00' : '16:30',
      hf: d.turno === 'Mañana' ? '13:00' : '20:00',
      lug: 'Secciones ' + d.secs.map(pad).join(', ') + ' · ' + esc((SB[d.secs[0]].col || '').split(',').slice(0, 2).join(',')),
      sec: d.secs[0],
      pub: 1,
      on: 0,
      est: 'prog',
    }),
  );
  MERC.forEach((m) =>
    L.push({
      id: 'm' + m.fecha,
      auto: 1,
      tp: 'merc',
      n: 'Domingo de mercadito',
      f: m.fecha,
      hi: '09:00',
      hf: '13:00',
      lug: m.cols.slice(0, 2).join(', '),
      sec: m.secs[0],
      pub: 1,
      on: 0,
      est: 'prog',
    }),
  );
  return L;
}
function fzEventosGuardados() {
  return fzAuto()
    .map((e) => Object.assign(e, S.fz.ea[e.id] || {}))
    .concat(Object.values(S.fz.ev))
    .filter((e) => !e.del)
    .sort((a, b) => (a.f + a.hi).localeCompare(b.f + b.hi));
}
function evGet(id) {
  return fzEvents().find((e) => e.id === id);
}
function evSet(e) {
  const keep = Object.assign({}, e);
  if (e.auto) {
    const o = {};
    ['n', 'f', 'hi', 'hf', 'lug', 'sec', 'pub', 'on', 'resp', 'asis', 'est', 'sif', 'sifF', 'cr', 'ph', 'nt', 'tp'].forEach((k) => {
      if (e[k] !== undefined) o[k] = e[k];
    });
    S.fz.ea[e.id] = o;
  } else S.fz.ev[e.id] = keep;
  save(true);
}
function evSt(e) {
  const t = todayIso(),
    due = addD(e.f, -7);
  if (e.est === 'cancel')
    return e.cr
      ? ['Cancelación reportada', '#5f6368']
      : t > addD(e.f, 2)
        ? ['Cancelación vencida', '#b3261e']
        : ['Reportar cancelación', '#b58900'];
  if (e.sif) return ['Registrado en SIF', '#1a9d2b'];
  if (t > due) return ['Registro tardío', '#b3261e'];
  if (daysTo(due) <= 7) return ['Registrar antes del ' + fdate(due, { day: 'numeric', month: 'short' }), '#b58900'];
  return ['Registrar antes del ' + fdate(due, { day: 'numeric', month: 'short' }), '#5f6368'];
}
function gReq(g) {
  const m = [];
  if (g.pl) return m;
  if (g.pago === 'ef' && +g.m > lim90())
    m.push(['r', 'Pago en efectivo mayor a 90 UMA (' + money(lim90()) + '): debe ser transferencia o cheque nominativo']);
  if (!g.sif)
    m.push([
      todayIso() > addD(g.f, 3) ? 'r' : 'a',
      'Registrar en SIF a más tardar el ' + fdate(addD(g.f, 3), { day: 'numeric', month: 'short' }),
    ]);
  if (g.pago === 'esp') {
    if (!g.ctr) m.push(['a', 'Falta contrato y recibo de la aportación en especie']);
    if (!g.ap) m.push(['a', 'Falta nombre del aportante']);
  } else {
    if (!g.fac) m.push(['a', 'Falta factura (CFDI PDF y XML)']);
    if (g.fac && g.uuid && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(g.uuid.trim()))
      m.push(['a', 'El folio fiscal (UUID) no tiene el formato correcto']);
  }
  if (!g.evi) m.push(['a', 'Falta evidencia (foto o muestra)']);
  if (g.cat === 'bar' && !g.per) m.push(['a', 'Falta permiso por escrito del dueño de la barda']);
  if (g.cat === 'per' && !g.ctr) m.push(['a', 'Falta contrato de prestación de servicios']);
  if (g.rfc && !/^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/i.test(g.rfc.trim())) m.push(['a', 'El RFC del proveedor no tiene el formato correcto']);
  return m;
}
function fzSpent() {
  let s = 0,
    p = 0;
  S.fz.g.forEach((g) => {
    if (g.pl) p += +g.m || 0;
    else s += +g.m || 0;
  });
  return { s, p };
}
function bindAg() {
  const q = (s, f) => panel.querySelectorAll(s).forEach(f);
  q(
    '[data-ag]',
    (b) =>
      (b.onclick = () => {
        agSeg = b.dataset.ag;
        chipsKeep(rAg);
        panel.scrollTop = 0;
        animIn(panel, 'inF');
      }),
  );
  q(
    '[data-ef]',
    (b) =>
      (b.onclick = () => {
        evFil = b.dataset.ef;
        chipsKeep(rAg);
      }),
  );
  q(
    '.fzal',
    (e) =>
      (e.onclick = () => {
        const g = e.dataset.go.split(':');
        agSeg = g[0];
        if (g[1]) evFil = g[1];
        tab = 'cal';
        render();
      }),
  );
  q('.fzev', (e) => (e.onclick = () => evOpen(e.dataset.e)));
  q('.fzg', (e) => (e.onclick = () => gOpen(e.dataset.g)));
  const ea = $('evadd');
  if (ea) ea.onclick = () => evOpen(null);
  const ga = $('gadd');
  if (ga) ga.onclick = () => gOpen(null);
  const fw = $('fzwa');
  if (fw)
    fw.onclick = () => {
      const t = todayIso(),
        E = fzEvents().filter((e) => e.est !== 'cancel' && !e.sif && e.f >= t && addD(e.f, -7) <= addD(t, 13));
      const m =
        '📒 STGO 2027 · Agenda por registrar en SIF (' +
        E.length +
        ')\n' +
        E.map(
          (e) =>
            '• ' +
            fdate(e.f) +
            ' ' +
            e.hi +
            '-' +
            e.hf +
            ' · ' +
            e.n.replace(/<[^>]+>/g, '') +
            ' · ' +
            String(e.lug).replace(/&amp;/g, '&') +
            (t > addD(e.f, -7) ? ' ⚠️ TARDE' : ''),
        ).join('\n');
      openLink(
        'https://wa.me/' + (S.fz.cfg.wa ? '52' + String(S.fz.cfg.wa).replace(/\D/g, '').slice(-10) : '') + '?text=' + encodeURIComponent(m),
      );
    };
  const fc = $('fzcsv');
  if (fc) fc.onclick = evCsv;
  const fm = $('fzmark');
  if (fm)
    fm.onclick = () => {
      const t = todayIso(),
        d = new Date(t + 'T12:00:00'),
        mon = addD(t, d.getDay() === 1 ? 0 : (8 - d.getDay()) % 7);
      const B = fzEvents().filter((e) => e.est !== 'cancel' && !e.sif && addD(e.f, -7) <= addD(mon, 6) && e.f >= t);
      if (!confirm('¿Marcar ' + B.length + ' eventos como registrados en el SIF hoy?')) return;
      B.forEach((e) => {
        e.sif = true;
        e.sifF = t;
        evSet(e);
      });
      toast('✔ ' + B.length + ' eventos marcados');
      rAg();
    };
  const gc = $('gcsv');
  if (gc) gc.onclick = gCsv;
  const gw = $('gwa');
  if (gw)
    gw.onclick = () => {
      const P = S.fz.g.filter((g) => gReq(g).length);
      const m =
        '💰 STGO 2027 · Gastos con pendientes (' +
        P.length +
        ')\n' +
        P.map(
          (g) =>
            '• ' +
            fdate(g.f) +
            ' ' +
            money(g.m) +
            ' ' +
            (g.con || '') +
            ': ' +
            gReq(g)
              .map((r) => r[1])
              .join('; '),
        ).join('\n') +
        '\n💵 Total ejercido: ' +
        money(fzSpent().s) +
        ' de ' +
        money(S.fz.cfg.tope);
      openLink(
        'https://wa.me/' + (S.fz.cfg.wa ? '52' + String(S.fz.cfg.wa).replace(/\D/g, '').slice(-10) : '') + '?text=' + encodeURIComponent(m),
      );
    };
  const fs = $('fsave');
  if (fs)
    fs.onclick = () => {
      S.fz.cfg.tope = Math.max(0, +$('ftope').value || 0);
      S.fz.cfg.uma = Math.max(1, +$('fuma').value || 117.31);
      S.fz.cfg.wa = $('fwa').value.trim();
      save(true);
      toast('✅ Guardado');
      rAg();
    };
}
function fzThumbs(el, pre, n) {
  const t = $(el);
  if (!t) return;
  t.innerHTML = '';
  for (let i = 0; i < n; i++)
    getPhoto(pre + '_' + i).then((b) => {
      if (!b) return;
      const im = document.createElement('img');
      im.className = 'thumb';
      im.src = URL.createObjectURL(b);
      im.onclick = () => {
        $('photoimg').src = im.src;
        $('photo').style.display = 'flex';
      };
      t.appendChild(im);
    });
}
function evCsv() {
  const R = [
    [
      'fecha',
      'inicio',
      'fin',
      'tipo',
      'nombre',
      'lugar',
      'seccion',
      'publico',
      'oneroso',
      'responsable',
      'asistentes',
      'estado',
      'registrado_sif',
      'fecha_registro',
      'fecha_limite_registro',
      'cancelacion_reportada',
    ],
  ];
  fzEvents().forEach((e) =>
    R.push([
      e.f,
      e.hi,
      e.hf,
      ETP[e.tp].replace(/^\S+ /, ''),
      e.n,
      String(e.lug || '').replace(/&amp;/g, '&'),
      e.sec ? pad(e.sec) : '',
      e.pub ? 'si' : 'no',
      e.on ? 'si' : 'no',
      e.resp || '',
      e.asis || '',
      { prog: 'programado', hecho: 'realizado', cancel: 'cancelado' }[e.est || 'prog'],
      e.sif ? 'si' : 'no',
      e.sifF || '',
      addD(e.f, -7),
      e.est === 'cancel' ? (e.cr ? 'si' : 'no') : '',
    ]),
  );
  csvOut('agenda_STGO2027.csv', R);
}
function gCsv() {
  const R = [
    [
      'fecha',
      'concepto',
      'categoria',
      'monto',
      'forma_pago',
      'proveedor',
      'rfc',
      'folio_fiscal',
      'aportante',
      'evento',
      'factura',
      'evidencia',
      'contrato',
      'permiso_barda',
      'registrado_sif',
      'fecha_registro',
      'presupuestado',
      'pendientes',
    ],
  ];
  S.fz.g.forEach((g) => {
    const e = g.ev ? evGet(g.ev) : null;
    R.push([
      g.f,
      g.con,
      GCAT[g.cat] || '',
      (+g.m).toFixed(2),
      GPAGO[g.pago] || '',
      g.prov,
      g.rfc,
      g.uuid,
      g.ap,
      e ? e.f + ' ' + e.n : '',
      g.fac ? 'si' : 'no',
      g.evi ? 'si' : 'no',
      g.ctr ? 'si' : 'no',
      g.per ? 'si' : 'no',
      g.sif ? 'si' : 'no',
      g.sifF || '',
      g.pl ? 'si' : 'no',
      gReq(g)
        .map((r) => r[1])
        .join(' | '),
    ]);
  });
  csvOut('gastos_STGO2027.csv', R);
}
/* el botón Agenda de abajo siempre abre Recorridos */
document.addEventListener(
  'click',
  (e) => {
    const b = e.target.closest && e.target.closest('#tabs button[data-t="cal"]');
    if (b) agSeg = 'rec';
  },
  true,
);
/* un recorrido marcado como hecho cuenta como evento realizado */
function fzEvents() {
  const m = {};
  DAYS.forEach((d) => {
    if (dd(d).done) m['r' + d.dia] = 1;
  });
  return fzEventosGuardados().map((e) => {
    if (m[e.id] && (e.est || 'prog') === 'prog') e.est = 'hecho';
    return e;
  });
}
function fzAlerts() {
  const t = todayIso(),
    A = [],
    E = fzEvents(),
    pl = (n, s, p) => n + ' ' + (n > 1 ? p : s);
  const late = E.filter((e) => e.est !== 'cancel' && !e.sif && t > addD(e.f, -7) && e.f >= t);
  if (late.length)
    A.push({
      l: 'r',
      ic: 'cal',
      t: pl(late.length, 'evento próximo', 'eventos próximos') + ' sin registrar en el SIF (debía ser 7 días antes)',
      go: 'ev:sif',
    });
  const wk = E.filter((e) => e.est !== 'cancel' && !e.sif && t <= addD(e.f, -7) && daysTo(addD(e.f, -7)) <= 7);
  if (wk.length) A.push({ l: 'a', ic: 'cal', t: pl(wk.length, 'evento', 'eventos') + ' por registrar esta semana', go: 'ev:sif' });
  const canc = E.filter((e) => e.est === 'cancel' && !e.cr);
  if (canc.length)
    A.push({
      l: canc.some((e) => t > addD(e.f, 2)) ? 'r' : 'a',
      ic: 'ban',
      t: pl(canc.length, 'cancelación', 'cancelaciones') + ' por reportar (48 h después de la fecha)',
      go: 'ev:canc',
    });
  const past = E.filter((e) => e.f < t && (e.est || 'prog') === 'prog');
  if (past.length && t >= DAYS[0].fecha)
    A.push({ l: 'a', ic: 'help', t: pl(past.length, 'evento pasado', 'eventos pasados') + ' sin confirmar si se hizo', go: 'ev:past' });
  const noev = E.filter((e) => e.est === 'hecho' && !e.ph && e.tp !== 'rec' && e.tp !== 'merc');
  if (noev.length)
    A.push({
      l: 'a',
      ic: 'camera',
      t: pl(noev.length, 'evento realizado', 'eventos realizados') + ' sin foto de evidencia',
      go: 'ev:past',
    });
  const G = S.fz.g.filter((g) => !g.pl);
  const gl = G.filter((g) => !g.sif && t > addD(g.f, 3));
  if (gl.length)
    A.push({ l: 'r', ic: 'receipt', t: pl(gl.length, 'gasto', 'gastos') + ' sin registrar en el SIF después de 3 días', go: 'g' });
  const ef = G.filter((g) => g.pago === 'ef' && +g.m > lim90());
  if (ef.length)
    A.push({ l: 'r', ic: 'money', t: pl(ef.length, 'pago en efectivo mayor', 'pagos en efectivo mayores') + ' a 90 UMA', go: 'g' });
  const doc = G.filter((g) => gReq(g).some((r) => r[0] === 'a' && !/SIF/.test(r[1])));
  if (doc.length) A.push({ l: 'a', ic: 'file', t: pl(doc.length, 'gasto', 'gastos') + ' con documentos incompletos', go: 'g' });
  const sp = fzSpent(),
    T = +S.fz.cfg.tope || 0;
  if (T) {
    const k = sp.s / T,
      kp = (sp.s + sp.p) / T;
    if (k >= 1) A.push({ l: 'r', ic: 'alert', t: 'Rebase del tope de gastos: ' + Math.round(100 * k) + '%', go: 'g' });
    else if (k >= 0.8)
      A.push({ l: k >= 0.9 ? 'r' : 'a', ic: 'alert', t: 'Llevas ' + Math.round(100 * k) + '% del tope de gastos', go: 'g' });
    else if (kp >= 0.9)
      A.push({ l: 'a', ic: 'alert', t: 'Con lo presupuestado llegarías al ' + Math.round(100 * kp) + '% del tope', go: 'g' });
  }
  return A;
}
const FZV = [
  ['fz', 'chart', 'Resumen'],
  ['ev', 'cal', 'Eventos'],
  ['g', 'money', 'Gastos'],
  ['cfg', 'gear', 'Ajustes'],
];
function agSegH() {
  if (agSeg === 'rec') return '<h1>Agenda</h1>';
  return (
    '<div class="ddh"><h1>Fiscalización</h1><span>' +
    svgIc('lock') +
    'Solo candidato y administradores</span></div><div class="chips ddseg">' +
    FZV.map(
      (a) => '<button data-ag="' + a[0] + '" class="' + (agSeg === a[0] ? 'on' : '') + '">' + svgIc(a[1]) + ' ' + a[2] + '</button>',
    ).join('') +
    '</div>'
  );
}
function fzAl(A) {
  return A.length
    ? '<div class="ddal">' +
        A.map(
          (a) =>
            '<button class="fzal" data-go="' +
            a.go +
            '" style="--c:' +
            (a.l === 'r' ? '#d93025' : '#f29900') +
            '"><i>' +
            svgIc(a.ic || 'alert') +
            '</i><span>' +
            esc(a.t) +
            '</span>' +
            svgIc('chev') +
            '</button>',
        ).join('') +
        '</div>'
    : '<div class="fzok">' + svgIc('checkc') + ' Todo en regla</div>';
}
const alertBox = fzAl;
function fzGauge(sp, T) {
  const k = T ? sp.s / T : 0,
    kp = T ? (sp.s + sp.p) / T : 0,
    col = k >= 0.9 ? '#d93025' : k >= 0.8 ? '#f29900' : '#1a9d2b';
  return {
    col,
    k,
    h:
      '<div class="fzgw"><div class="fzgb"><i style="width:' +
      Math.min(100, 100 * k) +
      '%;background:' +
      col +
      '"></i>' +
      (sp.p
        ? '<i class="p" style="left:' +
          Math.min(100, 100 * k) +
          '%;width:' +
          Math.max(0, Math.min(100, 100 * kp) - Math.min(100, 100 * k)) +
          '%"></i>'
        : '') +
      '<s style="left:80%"></s><s style="left:90%"></s></div><div class="fzgl"><span style="left:80%">80%</span><span style="left:100%;transform:translateX(-100%)">Tope</span></div></div>',
  };
}
function rAg() {
  if (agSeg === 'rec' || !fzBoss() || agSeg === 'cfg') {
    /* parte 1 · viene de: agenda por semana */
    parte1: {
      if (agSeg !== 'rec' && !fzBoss()) agSeg = 'rec';
      if (agSeg === 'rec') {
        agRender();
        break parte1;
      }
      /* parte 2 · viene de: fiscalización aparte */
      parte2: {
        if (agSeg !== 'rec' && !fzBoss()) agSeg = 'rec';
        /* parte 3 · viene de: agenda y fiscalización */
        parte3: {
          if (agSeg === 'rec') {
            rCal();
            const h1 = panel.querySelector('h1');
            if (h1) h1.remove();
            const dz = panel.querySelector('.diad');
            if (dz) dz.remove();
            panel.insertAdjacentHTML('afterbegin', agSegH());
            bindAg();
            break parte3;
          }
          let h = agSegH();
          const t = todayIso();
          if (agSeg === 'ev') {
            const E = fzEvents(),
              A = fzAlerts();
            h += alertBox(A.filter((a) => a.go.indexOf('ev') === 0));
            const mon = (() => {
              const d = new Date(t + 'T12:00:00');
              const k = (8 - d.getDay()) % 7;
              return addD(t, d.getDay() === 1 ? 0 : k);
            })();
            const batch = E.filter((e) => e.est !== 'cancel' && !e.sif && addD(e.f, -7) <= addD(mon, 6) && e.f >= t);
            h +=
              '<div class="card"><b>📤 Carga de agenda del ' +
              fdate(mon, { weekday: 'long', day: 'numeric', month: 'short' }) +
              '</b><div class="mut">El Reglamento de Fiscalización pide registrar la agenda el primer día hábil de cada semana y con 7 días de anticipación a cada evento. Esta carga incluye ' +
              batch.length +
              ' evento' +
              (batch.length === 1 ? '' : 's') +
              '.</div><div class="row"><button class="btn sec" id="fzwa">💬 Mandar al contador</button><button class="btn sec" id="fzcsv">📊 CSV de agenda</button></div>' +
              (batch.length
                ? '<button class="btn sec" id="fzmark">✔ Marcar esos ' + batch.length + ' como registrados en SIF</button>'
                : '') +
              '</div>';
            h +=
              '<div class="chips">' +
              [
                ['prox', 'Próximos'],
                ['sif', 'Por registrar'],
                ['past', 'Pasados'],
                ['canc', 'Cancelados'],
                ['all', 'Todos'],
              ]
                .map((a) => '<button data-ef="' + a[0] + '" class="' + (evFil === a[0] ? 'on' : '') + '">' + a[1] + '</button>')
                .join('') +
              '</div><button class="btn" id="evadd">＋ Nuevo evento</button>';
            const L = E.filter(
              (e) =>
                evFil === 'all' ||
                (evFil === 'prox' && e.f >= t && e.est !== 'cancel') ||
                (evFil === 'sif' && !e.sif && e.est !== 'cancel' && e.f >= t) ||
                (evFil === 'past' && e.f < t && e.est !== 'cancel') ||
                (evFil === 'canc' && e.est === 'cancel'),
            );
            const Lv = evFil === 'past' ? L.slice().reverse() : L;
            let wk = '';
            h += Lv.length
              ? Lv.slice(0, 150)
                  .map((e) => {
                    const st = evSt(e),
                      d = new Date(e.f + 'T12:00:00'),
                      mo = addD(e.f, -((d.getDay() + 6) % 7));
                    let hd = '';
                    if (mo !== wk) {
                      wk = mo;
                      hd = '<h3>Semana del ' + fdate(mo, { day: 'numeric', month: 'long' }) + '</h3>';
                    }
                    return (
                      hd +
                      '<div class="item fzev" data-e="' +
                      e.id +
                      '"><div class="chk" style="' +
                      (e.est === 'hecho'
                        ? 'background:var(--ok);border-color:var(--ok);color:#fff'
                        : e.est === 'cancel'
                          ? 'border-color:#999;color:#999'
                          : '') +
                      '">' +
                      (e.est === 'cancel' ? '✕' : '✓') +
                      '</div><div style="flex:1;min-width:0"><div class="t">' +
                      fdate(e.f) +
                      ' ' +
                      esc(e.hi || '') +
                      ' · ' +
                      esc(e.n) +
                      '</div><div class="m">' +
                      esc(e.lug || '') +
                      '</div><div class="m" style="color:' +
                      st[1] +
                      ';font-weight:600">' +
                      esc(st[0]) +
                      '</div></div></div>'
                    );
                  })
                  .join('') + (Lv.length > 150 ? '<p class="mut">Mostrando 150 de ' + Lv.length + '.</p>' : '')
              : '<p class="mut">Sin eventos en este filtro.</p>';
          } else if (agSeg === 'g') {
            const sp = fzSpent(),
              T = +S.fz.cfg.tope || 0,
              k = T ? sp.s / T : 0,
              col = k >= 0.9 ? '#b3261e' : k >= 0.8 ? '#b58900' : 'var(--ok)';
            h += alertBox(fzAlerts().filter((a) => a.go === 'g'));
            h +=
              '<div class="card"><div class="row" style="justify-content:space-between"><b>Tope de gastos de campaña</b><span class="mut">' +
              money(T) +
              '</span></div><div class="big" style="color:' +
              col +
              '">' +
              money(sp.s) +
              ' <span class="mut" style="font-size:15px">' +
              (T ? (100 * k).toFixed(1) + '%' : '') +
              '</span></div><div class="bar" style="height:14px;position:relative"><i style="width:' +
              Math.min(100, 100 * k) +
              '%;background:' +
              col +
              '"></i></div>' +
              (sp.p
                ? '<div class="mut">Presupuestado sin pagar: ' +
                  money(sp.p) +
                  ' → total ' +
                  (T ? ((100 * (sp.s + sp.p)) / T).toFixed(1) + '%' : '') +
                  '</div>'
                : '') +
              '<div class="mut">Disponible: ' +
              money(Math.max(0, T - sp.s)) +
              '. La Constitución (art. 41) prevé anular la elección si se rebasa el tope en 5% o más y la diferencia entre 1º y 2º lugar es menor a 5%. Captura en Ajustes el tope de gastos de campaña para el Ayuntamiento de Santiago que apruebe el IEEPCNL para 2027.';
            const bc = {};
            S.fz.g.filter((g) => !g.pl).forEach((g) => (bc[g.cat] = (bc[g.cat] || 0) + (+g.m || 0)));
            const bk = Object.keys(bc).sort((a, b) => bc[b] - bc[a]);
            if (bk.length)
              h +=
                '<h3>Por categoría</h3>' +
                bk
                  .map(
                    (c) =>
                      '<div class="row" style="justify-content:space-between;padding:4px 0;border-bottom:1px solid var(--line)"><span>' +
                      esc(GCAT[c] || c) +
                      '</span><b>' +
                      money(bc[c]) +
                      '</b></div>',
                  )
                  .join('');
            h +=
              '<button class="btn" id="gadd">＋ Nuevo gasto</button><div class="row"><button class="btn sec" id="gcsv">📊 CSV para el contador</button><button class="btn sec" id="gwa">💬 Pendientes al contador</button></div>';
            const G = S.fz.g.slice().sort((a, b) => b.f.localeCompare(a.f));
            h += G.length
              ? G.map((g) => {
                  const r = gReq(g),
                    bad = r.some((x) => x[0] === 'r');
                  return (
                    '<div class="item fzg" data-g="' +
                    g.id +
                    '"><div class="chk" style="' +
                    (r.length
                      ? 'border-color:' + (bad ? '#b3261e' : '#b58900') + ';color:' + (bad ? '#b3261e' : '#b58900')
                      : 'background:var(--ok);border-color:var(--ok);color:#fff') +
                    '">' +
                    (r.length ? '!' : '✓') +
                    '</div><div style="flex:1;min-width:0"><div class="t">' +
                    money(g.m) +
                    ' · ' +
                    esc(g.con || '(sin concepto)') +
                    '</div><div class="m">' +
                    fdate(g.f) +
                    ' · ' +
                    esc(GCAT[g.cat] || '') +
                    ' · ' +
                    esc(GPAGO[g.pago] || '') +
                    (g.pl ? ' · presupuestado' : '') +
                    '</div>' +
                    (r.length
                      ? '<div class="m" style="color:' +
                        (bad ? '#b3261e' : '#b58900') +
                        '">' +
                        esc(r[0][1]) +
                        (r.length > 1 ? ' (+' + (r.length - 1) + ')' : '') +
                        '</div>'
                      : '') +
                    '</div></div>'
                  );
                }).join('')
              : '<p class="mut">Aún no hay gastos. Registra cada uno el mismo día: el SIF da 3 días.</p>';
          } else if (agSeg === 'cfg') {
            h +=
              '<h3>Tope de gastos de campaña (MXN)</h3><input id="ftope" type="number" inputmode="decimal" value="' +
              esc(S.fz.cfg.tope) +
              '"><div class="mut">Pon el tope 2027 del Ayuntamiento de Santiago cuando lo apruebe el IEEPCNL.</div><h3>Valor diario de la UMA</h3><input id="fuma" type="number" inputmode="decimal" value="' +
              esc(S.fz.cfg.uma) +
              '"><div class="mut">2026: $117.31. Se actualiza cada febrero. Límite para pagos en efectivo: 90 UMA = ' +
              money(lim90()) +
              '.</div><h3>WhatsApp del contador o enlace de finanzas</h3><input id="fwa" type="tel" inputmode="tel" placeholder="10 dígitos" value="' +
              esc(S.fz.cfg.wa || '') +
              '"><button class="btn" id="fsave">Guardar</button>' +
              '<h3>Reglas que vigila la app</h3><div class="card" style="font-size:14px">• Agenda de eventos: registrar en el SIF el primer día hábil de la semana y con 7 días de anticipación a cada evento.<br>• Cancelaciones: reportarlas a más tardar 48 h después de la fecha del evento.<br>• Gastos: registrarlos en el SIF en tiempo real, a más tardar 3 días después de la operación.<br>• Pagos mayores a 90 UMA: con cheque nominativo o transferencia, nunca en efectivo.<br>• Cada gasto con factura (CFDI PDF y XML) y evidencia; aportaciones en especie con contrato; bardas con permiso del dueño.<br>• Tope de gastos con alertas al 80%, 90% y 100%.<div class="mut" style="margin-top:6px">Es una ayuda de control interno; el responsable de finanzas debe confirmar cada registro en el SIF del INE.</div></div>';
          }
          panel.innerHTML = h;
          bindAg();
        }
      }
    }
    return;
  }
  const t = todayIso(),
    A = fzAlerts(),
    sp = fzSpent(),
    T = +S.fz.cfg.tope || 0,
    E = fzEvents(),
    G = S.fz.g;
  let h = agSegH();
  if (agSeg === 'fz') {
    const g = fzGauge(sp, T),
      evP = E.filter((e) => e.est !== 'cancel' && !e.sif && e.f >= t && addD(e.f, -7) <= addD(t, 7)).length,
      real = G.filter((x) => !x.pl),
      gP = real.filter((x) => gReq(x).length).length,
      red = A.some((a) => a.l === 'r');
    h +=
      '<div class="fzhero"><div class="fzh1"><span>Gastado de campaña</span><b style="color:' +
      g.col +
      '">' +
      money(sp.s) +
      '</b><em>' +
      (T ? (100 * g.k).toFixed(1) + '% del tope de ' + money(T) : 'Sin tope capturado') +
      '</em></div>' +
      g.h +
      '<div class="fzh2"><div><span>Disponible</span><b>' +
      money(Math.max(0, T - sp.s)) +
      '</b></div><div><span>Presupuestado</span><b>' +
      money(sp.p) +
      '</b></div></div></div>' +
      '<div class="fzsem"><button data-ag="ev" class="' +
      (A.some((a) => a.go.indexOf('ev') === 0 && a.l === 'r') ? 'r' : evP ? 'a' : 'g') +
      '"><i>' +
      svgIc('cal') +
      '</i><b>' +
      evP +
      '</b><span>eventos por registrar</span></button><button data-ag="g" class="' +
      (A.some((a) => a.go === 'g' && a.l === 'r') ? 'r' : gP ? 'a' : 'g') +
      '"><i>' +
      svgIc('receipt') +
      '</i><b>' +
      gP +
      '</b><span>gastos con pendientes</span></button><button data-ag="g" class="g"><i>' +
      svgIc('checkc') +
      '</i><b>' +
      (real.length - gP) +
      '</b><span>gastos completos</span></button></div>' +
      '<h2>' +
      (A.length ? 'Qué hay que atender' : 'Estado') +
      '</h2>' +
      fzAl(A) +
      '<div class="row" style="margin-top:10px"><button class="btn" id="gadd">' +
      svgIc('plus') +
      ' Gasto</button><button class="btn sec" id="evadd">' +
      svgIc('plus') +
      ' Evento</button></div><button class="btn sec" id="gwa">' +
      svgIc('msg') +
      ' Mandar pendientes al contador</button>' +
      '<details class="sgfold"><summary>' +
      svgIc('book') +
      ' Reglas que vigila la app' +
      svgIc('chev') +
      '</summary><div class="fzrules"><p><b>Agenda:</b> cada evento se registra en el SIF el primer día hábil de la semana y con 7 días de anticipación.</p><p><b>Cancelaciones:</b> se reportan a más tardar 48 horas después.</p><p><b>Gastos:</b> se registran a más tardar 3 días después de la operación.</p><p><b>Efectivo:</b> pagos mayores a 90 UMA (' +
      money(lim90()) +
      ') van con transferencia o cheque nominativo.</p><p><b>Documentos:</b> factura (PDF y XML) y evidencia en cada gasto; contrato en aportaciones en especie y personal; permiso del dueño en bardas.</p><p><b>Tope:</b> la Constitución (art. 41) prevé anular la elección si se rebasa en 5% o más y la diferencia entre 1.º y 2.º lugar es menor a 5%.</p><p class="mut">Es un control interno. El responsable de finanzas confirma cada registro en el SIF del INE.</p></div></details>';
  } else if (agSeg === 'ev') {
    const mon = addD(t, new Date(t + 'T12:00:00').getDay() === 1 ? 0 : (8 - new Date(t + 'T12:00:00').getDay()) % 7),
      batch = E.filter((e) => e.est !== 'cancel' && !e.sif && addD(e.f, -7) <= addD(mon, 6) && e.f >= t);
    h +=
      fzAl(A.filter((a) => a.go.indexOf('ev') === 0)) +
      '<div class="card fzbatch"><b>' +
      svgIc('inbox') +
      ' Carga semanal al SIF</b><div class="mut">' +
      batch.length +
      ' evento' +
      (batch.length === 1 ? '' : 's') +
      ' para la carga del ' +
      fdate(mon, { weekday: 'long', day: 'numeric', month: 'short' }) +
      '.</div><div class="row"><button class="btn sec sm" id="fzwa">' +
      svgIc('msg') +
      ' Al contador</button><button class="btn sec sm" id="fzcsv">' +
      svgIc('excel') +
      ' CSV</button>' +
      (batch.length
        ? '<button class="btn sm" id="fzmark">' + svgIc('check') + ' Marcar ' + batch.length + ' como registrados</button>'
        : '') +
      '</div></div>' +
      '<div class="chips ddf">' +
      [
        ['prox', 'Próximos'],
        ['sif', 'Por registrar'],
        ['past', 'Pasados'],
        ['canc', 'Cancelados'],
        ['all', 'Todos'],
      ]
        .map((a) => '<button data-ef="' + a[0] + '" class="' + (evFil === a[0] ? 'on' : '') + '">' + a[1] + '</button>')
        .join('') +
      '</div>';
    const L = E.filter(
        (e) =>
          evFil === 'all' ||
          (evFil === 'prox' && e.f >= t && e.est !== 'cancel') ||
          (evFil === 'sif' && !e.sif && e.est !== 'cancel' && e.f >= t) ||
          (evFil === 'past' && e.f < t && e.est !== 'cancel') ||
          (evFil === 'canc' && e.est === 'cancel'),
      ),
      Lv = (evFil === 'past' ? L.slice().reverse() : L).slice(0, 60);
    let wk = '';
    h += Lv.length
      ? Lv.map((e) => {
          const st = evSt(e),
            d = new Date(e.f + 'T12:00:00'),
            mo = addD(e.f, -((d.getDay() + 6) % 7));
          let hd = '';
          if (mo !== wk) {
            wk = mo;
            hd = '<h3>Semana del ' + fdate(mo, { day: 'numeric', month: 'long' }) + '</h3>';
          }
          const k = (typeof AGT !== 'undefined' && AGT[e.tp]) || ['pin', '#5f6670'];
          return (
            hd +
            '<div class="fzrow fzev" data-e="' +
            e.id +
            '" style="--c:' +
            st[1] +
            '"><span class="agnd" style="border-color:' +
            k[1] +
            '"><b>' +
            d.getDate() +
            '</b>' +
            d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '') +
            '</span><div class="fzm"><b>' +
            esc(e.tp === 'rec' ? 'Recorrido · ' + (e.n.includes('Mañana') ? 'mañana' : 'tarde') : e.n) +
            '</b><span>' +
            esc(e.hi || '') +
            ' · ' +
            (typeof agPlace === 'function' ? esc(agPlace(e)) : esc(e.lug || '')) +
            '</span><em>' +
            (e.est === 'hecho' ? 'Realizado · ' : '') +
            esc(st[0]) +
            '</em></div>' +
            svgIc('chev') +
            '</div>'
          );
        }).join('') + (L.length > 60 ? '<p class="mut">Mostrando 60 de ' + L.length + '.</p>' : '')
      : '<div class="agempty">' + svgIc('cal') + '<div>Sin eventos en este filtro</div></div>';
    h += '<button class="btn" id="evadd" style="margin-top:10px">' + svgIc('plus') + ' Nuevo evento</button>';
  } else if (agSeg === 'g') {
    const g = fzGauge(sp, T),
      bc = {};
    G.filter((x) => !x.pl).forEach((x) => (bc[x.cat] = (bc[x.cat] || 0) + (+x.m || 0)));
    const bk = Object.keys(bc).sort((a, b) => bc[b] - bc[a]),
      mx = bk.length ? bc[bk[0]] : 1;
    h +=
      fzAl(A.filter((a) => a.go === 'g')) +
      '<div class="fzhero sm"><div class="fzh1"><span>Gastado</span><b style="color:' +
      g.col +
      '">' +
      money(sp.s) +
      '</b><em>' +
      (T ? (100 * g.k).toFixed(1) + '% de ' + money(T) : '') +
      (sp.p ? ' · presupuestado ' + money(sp.p) : '') +
      '</em></div>' +
      g.h +
      '</div>' +
      '<div class="row"><button class="btn" id="gadd">' +
      svgIc('plus') +
      ' Nuevo gasto</button></div><div class="row" style="margin-top:6px"><button class="btn sec sm" id="gcsv">' +
      svgIc('excel') +
      ' CSV para el contador</button><button class="btn sec sm" id="gwa">' +
      svgIc('msg') +
      ' Pendientes al contador</button></div>';
    if (bk.length)
      h +=
        '<h2>En qué se ha gastado</h2><div class="ddpp fzcat">' +
        bk
          .map(
            (c) =>
              '<div><span>' +
              esc((GCAT[c] || c).replace(/\s*\(.*\)/, '')) +
              '</span><div class="obar"><i style="width:' +
              Math.round((100 * bc[c]) / mx) +
              '%;background:#c8102e"></i></div><b>' +
              money(bc[c]).replace(/\.\d\d$/, '') +
              '</b></div>',
          )
          .join('') +
        '</div>';
    const L = G.slice().sort((a, b) => b.f.localeCompare(a.f));
    h +=
      '<h2>Gastos <span class="mut">' +
      L.length +
      '</span></h2>' +
      (L.length
        ? L.map((x) => {
            const r = gReq(x),
              bad = r.some((y) => y[0] === 'r'),
              c = x.pl ? '#5f6670' : r.length ? (bad ? '#d93025' : '#f29900') : '#1a9d2b',
              d = new Date(x.f + 'T12:00:00');
            return (
              '<div class="fzrow fzg" data-g="' +
              x.id +
              '" style="--c:' +
              c +
              '"><span class="agnd" style="border-color:' +
              c +
              '"><b>' +
              d.getDate() +
              '</b>' +
              d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '') +
              '</span><div class="fzm"><b>' +
              money(x.m) +
              ' <small>' +
              esc(x.con || 'Sin concepto') +
              '</small></b><span>' +
              esc((GCAT[x.cat] || '').replace(/\s*\(.*\)/, '')) +
              ' · ' +
              esc(GPAGO[x.pago] || '') +
              '</span><em>' +
              (x.pl
                ? 'Presupuestado, aún sin pagar'
                : r.length
                  ? esc(r[0][1]) + (r.length > 1 ? ' (+' + (r.length - 1) + ')' : '')
                  : 'Completo') +
              '</em></div>' +
              svgIc('chev') +
              '</div>'
            );
          }).join('')
        : '<div class="agempty">' +
          svgIc('receipt') +
          '<div>Aún no hay gastos. Registra cada uno el mismo día: el SIF da 3 días.</div></div>');
  }
  panel.innerHTML = h;
  bindAg();
}
function openFis(seg) {
  if (!fzBoss()) return;
  agSeg = seg || 'fz';
  evFil = 'prox';
  tab = 'cal';
  render();
}
/* ----- gasto: lo esencial primero ----- */
function gOpen(id, evId) {
  const g = id
    ? S.fz.g.find((x) => x.id === id)
    : {
        id: 'g' + Date.now(),
        f: todayIso(),
        con: '',
        cat: 'prop',
        m: '',
        prov: '',
        rfc: '',
        uuid: '',
        pago: 'tr',
        ap: '',
        ev: evId || '',
        fac: false,
        evi: false,
        ctr: false,
        per: false,
        sif: false,
        pl: false,
        nt: '',
      };
  if (!g) return;
  const E = fzEvents(),
    r = id ? gReq(g) : [],
    tg = (k, l) =>
      '<label class="fzt" data-k="' +
      k +
      '"><input type="checkbox" id="g_' +
      k +
      '" ' +
      (g[k] ? 'checked' : '') +
      '><span>' +
      svgIc('check') +
      l +
      '</span></label>';
  $('mbox').innerHTML =
    '<div class="fzf"><h2>' +
    (id ? 'Gasto' : 'Nuevo gasto') +
    '</h2>' +
    (r.length
      ? '<div class="fzreq">' +
        r.map((x) => '<div class="' + x[0] + '">' + svgIc(x[0] === 'r' ? 'alert' : 'clock') + esc(x[1]) + '</div>').join('') +
        '</div>'
      : id
        ? '<div class="fzok">' + svgIc('checkc') + ' Gasto completo</div>'
        : '') +
    '<div class="fzamt"><span>$</span><input id="g_m" type="number" inputmode="decimal" min="0" step="0.01" placeholder="0.00" value="' +
    esc(g.m) +
    '"><em>con IVA</em></div>' +
    '<input id="g_con" placeholder="Concepto (ej. 5,000 volantes)" value="' +
    esc(g.con) +
    '">' +
    '<div class="cq2" style="grid-template-columns:1fr 1.4fr"><label class="ddlb" style="margin-top:4px">Fecha<input id="g_f" type="date" value="' +
    g.f +
    '"></label><label class="ddlb" style="margin-top:4px">Categoría<select id="g_cat">' +
    Object.keys(GCAT)
      .map((k) => '<option value="' + k + '"' + (g.cat === k ? ' selected' : '') + '>' + GCAT[k] + '</option>')
      .join('') +
    '</select></label></div>' +
    '<div class="ddlb">Forma de pago</div><div class="fzpay">' +
    Object.keys(GPAGO)
      .map(
        (k) =>
          '<button type="button" data-p="' +
          k +
          '" class="' +
          (g.pago === k ? 'on' : '') +
          '">' +
          GPAGO[k].replace(' nominativo', '').replace('Aportación en especie', 'En especie') +
          '</button>',
      )
      .join('') +
    '</div><div id="g_efw" class="fzwarn"></div>' +
    '<input id="g_ap" placeholder="Aportante: nombre y si es militante o simpatizante" value="' +
    esc(g.ap) +
    '">' +
    '<div class="ddlb">Documentos que ya tienes</div><div class="fzts">' +
    tg('fac', 'Factura (PDF y XML)') +
    tg('evi', 'Evidencia o foto') +
    tg('ctr', 'Contrato') +
    tg('per', 'Permiso de barda') +
    tg('sif', 'Registrado en el SIF') +
    '</div><div class="mut" style="font-size:12.5px">Límite para el SIF: ' +
    fdate(addD(g.f, 3), { weekday: 'short', day: 'numeric', month: 'short' }) +
    '</div>' +
    '<label class="btn sec" style="margin-top:8px">' +
    svgIc('camera') +
    ' Foto de la factura o evidencia<input id="g_ph" type="file" accept="image/*" style="display:none"></label><div id="g_th"></div>' +
    '<details class="sgfold"><summary>' +
    svgIc('file') +
    ' Datos fiscales y notas' +
    svgIc('chev') +
    '</summary><div class="sgmore"><label>Proveedor<input id="g_prov" value="' +
    esc(g.prov) +
    '"></label><label>RFC del proveedor<input id="g_rfc" autocapitalize="characters" value="' +
    esc(g.rfc) +
    '"></label><label>Folio fiscal (UUID)<input id="g_uuid" value="' +
    esc(g.uuid) +
    '"></label>' +
    '<label>Evento relacionado<select id="g_ev"><option value="">Ninguno</option>' +
    E.filter((e) => e.on || e.id === g.ev || !e.auto)
      .map((e) => '<option value="' + e.id + '"' + (g.ev === e.id ? ' selected' : '') + '>' + fdate(e.f) + ' · ' + esc(e.n) + '</option>')
      .join('') +
    '</select></label><label>Notas<textarea id="g_nt" rows="2">' +
    esc(g.nt) +
    '</textarea></label></div></details>' +
    '<label class="sw"><input type="checkbox" id="g_pl" ' +
    (g.pl ? 'checked' : '') +
    '> Es presupuesto: aún no se paga</label>' +
    '<button class="btn" id="g_save">Guardar gasto</button>' +
    (id ? '<button class="sglink" id="g_del" style="color:#d93025">Borrar gasto</button>' : '') +
    '</div>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  let pago = g.pago;
  const vis = () => {
    const m = +$('g_m').value || 0,
      cat = $('g_cat').value;
    $('g_efw').innerHTML =
      pago === 'ef' && m > lim90()
        ? svgIc('alert') + ' Más de 90 UMA (' + money(lim90()) + ') no se puede pagar en efectivo: usa transferencia o cheque.'
        : '';
    $('g_ap').style.display = pago === 'esp' ? 'block' : 'none';
    $('mbox').querySelector('[data-k=per]').style.display = cat === 'bar' ? '' : 'none';
    $('mbox').querySelector('[data-k=ctr]').style.display = cat === 'per' || pago === 'esp' ? '' : 'none';
    $('mbox').querySelector('[data-k=fac]').style.display = pago === 'esp' ? 'none' : '';
  };
  $('mbox')
    .querySelectorAll('[data-p]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          pago = b.dataset.p;
          $('mbox')
            .querySelectorAll('[data-p]')
            .forEach((z) => z.classList.toggle('on', z === b));
          vis();
        }),
    );
  $('g_m').oninput = vis;
  $('g_cat').onchange = vis;
  vis();
  const read = () => {
    Object.assign(g, {
      f: $('g_f').value || g.f,
      m: Math.max(0, +$('g_m').value || 0),
      con: $('g_con').value.trim(),
      cat: $('g_cat').value,
      pago,
      ap: $('g_ap').value.trim(),
      prov: $('g_prov').value.trim(),
      rfc: $('g_rfc').value.trim().toUpperCase(),
      uuid: $('g_uuid').value.trim(),
      ev: $('g_ev').value,
      nt: $('g_nt').value.trim(),
    });
    ['fac', 'evi', 'ctr', 'per', 'pl'].forEach((k) => (g[k] = $('g_' + k).checked));
    const s = $('g_sif').checked;
    if (s && !g.sif) g.sifF = todayIso();
    g.sif = s;
    return g;
  };
  $('g_save').onclick = () => {
    read();
    if (!g.m) {
      toast('Pon el monto');
      $('g_m').focus();
      return;
    }
    if (!S.fz.g.includes(g)) S.fz.g.push(g);
    save(true);
    const r2 = gReq(g);
    toast(
      g.pl
        ? 'Presupuesto guardado'
        : r2.length
          ? 'Guardado · faltan ' + r2.length + ' requisito' + (r2.length > 1 ? 's' : '')
          : 'Gasto completo',
    );
    closeModal();
    if (tab === 'cal') rAg();
  };
  const dl = $('g_del');
  if (dl)
    dl.onclick = () => {
      if (!confirm('¿Borrar este gasto?')) return;
      S.fz.g = S.fz.g.filter((x) => x !== g);
      save(true);
      closeModal();
      rAg();
    };
  $('g_ph').onchange = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    const b = await shrink(f);
    read();
    g.ph = (g.ph || 0) + 1;
    g.evi = true;
    $('g_evi').checked = true;
    if (!S.fz.g.includes(g)) S.fz.g.push(g);
    await putPhoto('g_' + g.id + '_' + (g.ph - 1), b);
    save(true);
    fzThumbs('g_th', 'g_' + g.id, g.ph);
    toast('Foto guardada');
  };
  fzThumbs('g_th', 'g_' + g.id, g.ph || 0);
  if (!id) setTimeout(() => $('g_m') && $('g_m').focus(), 350);
}
/* ----- ficha fiscal del evento ----- */
function evOpen(id) {
  if (!id) {
    agEdit(null);
    return;
  }
  const e = evGet(id);
  if (!e) return;
  const st = evSt(e),
    gs = S.fz.g.filter((g) => g.ev === e.id),
    k = (typeof AGT !== 'undefined' && AGT[e.tp]) || ['pin', '#5f6670'],
    d = new Date(e.f + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  let est = e.est || 'prog';
  $('mbox').innerHTML =
    '<div class="fzf"><div class="agvh" style="--c:' +
    k[1] +
    '"><i>' +
    svgIc(k[0]) +
    '</i><div><div class="mut">' +
    (d.charAt(0).toUpperCase() + d.slice(1)) +
    ' · ' +
    esc(e.hi || '') +
    '</div><h2>' +
    esc(e.tp === 'rec' ? 'Recorrido ' + (e.n.includes('Mañana') ? 'de la mañana' : 'de la tarde') : e.n) +
    '</h2></div></div>' +
    '<div class="mut" style="margin:-4px 0 8px">' +
    (typeof agPlace === 'function' ? esc(agPlace(e)) : esc(e.lug || '')) +
    ' · <a href="#" id="v_edit">Editar datos</a></div>' +
    '<div class="fzsif" style="--c:' +
    st[1] +
    '"><label class="fzt big"><input type="checkbox" id="v_sif" ' +
    (e.sif ? 'checked' : '') +
    '><span>' +
    svgIc('check') +
    'Registrado en el SIF</span></label><em>' +
    esc(st[0]) +
    (e.sifF ? ' · registrado el ' + fdate(e.sifF, { day: 'numeric', month: 'short' }) : '') +
    '</em><div class="mut">Límite: ' +
    fdate(addD(e.f, -7), { weekday: 'short', day: 'numeric', month: 'short' }) +
    ' (7 días antes del evento)</div></div>' +
    '<div class="ddlb">¿Qué pasó con el evento?</div><div class="fzpay three">' +
    [
      ['prog', 'Programado'],
      ['hecho', 'Se realizó'],
      ['cancel', 'Se canceló'],
    ]
      .map((a) => '<button type="button" data-e="' + a[0] + '" class="' + (est === a[0] ? 'on' : '') + '">' + a[1] + '</button>')
      .join('') +
    '</div>' +
    '<label class="fzt" id="v_crw" style="margin-top:6px"><input type="checkbox" id="v_cr" ' +
    (e.cr ? 'checked' : '') +
    '><span>' +
    svgIc('check') +
    'Cancelación reportada en el SIF</span></label>' +
    '<div class="fzts" style="margin-top:8px"><label class="fzt"><input type="checkbox" id="v_pub" ' +
    (e.pub ? 'checked' : '') +
    '><span>' +
    svgIc('check') +
    'Es público</span></label><label class="fzt"><input type="checkbox" id="v_on" ' +
    (e.on ? 'checked' : '') +
    '><span>' +
    svgIc('check') +
    'Tiene costo</span></label></div>' +
    '<div class="cq2" style="margin-top:6px"><input id="v_resp" placeholder="Responsable" value="' +
    esc(e.resp || '') +
    '"><input id="v_asis" type="number" inputmode="numeric" placeholder="Asistentes" value="' +
    esc(e.asis || '') +
    '"></div>' +
    '<label class="btn sec" style="margin-top:8px">' +
    svgIc('camera') +
    ' Foto de evidencia<input id="v_ph" type="file" accept="image/*" style="display:none"></label><div id="v_th"></div>' +
    '<div class="ddlb">Gastos de este evento (' +
    gs.length +
    ')</div>' +
    gs
      .map(
        (g) =>
          '<div class="fzrow fzg2" data-g="' +
          g.id +
          '" style="--c:#c8102e"><div class="fzm"><b>' +
          money(g.m) +
          ' <small>' +
          esc(g.con) +
          '</small></b></div>' +
          svgIc('chev') +
          '</div>',
      )
      .join('') +
    '<button class="btn sec" id="v_g">' +
    svgIc('plus') +
    ' Gasto de este evento</button>' +
    '<button class="btn" id="v_save">Guardar</button></div>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  const cw = () => {
    $('v_crw').style.display = est === 'cancel' ? '' : 'none';
  };
  cw();
  $('mbox')
    .querySelectorAll('[data-e]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          est = b.dataset.e;
          $('mbox')
            .querySelectorAll('[data-e]')
            .forEach((z) => z.classList.toggle('on', z === b));
          cw();
        }),
    );
  const read = () => {
    Object.assign(e, {
      pub: $('v_pub').checked ? 1 : 0,
      on: $('v_on').checked ? 1 : 0,
      resp: $('v_resp').value.trim(),
      asis: $('v_asis').value,
      est,
      cr: $('v_cr').checked,
    });
    const s = $('v_sif').checked;
    if (s && !e.sif) e.sifF = todayIso();
    e.sif = s;
    return e;
  };
  $('v_save').onclick = () => {
    read();
    evSet(e);
    toast('Evento guardado');
    closeModal();
    if (tab === 'cal') rAg();
  };
  $('v_edit').onclick = (ev) => {
    ev.preventDefault();
    read();
    evSet(e);
    agEdit(e);
  };
  $('v_g').onclick = () => {
    read();
    evSet(e);
    gOpen(null, e.id);
  };
  $('mbox')
    .querySelectorAll('.fzg2')
    .forEach(
      (x) =>
        (x.onclick = () => {
          read();
          evSet(e);
          gOpen(x.dataset.g);
        }),
    );
  $('v_ph').onchange = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    const b = await shrink(f);
    read();
    e.ph = (e.ph || 0) + 1;
    await putPhoto('ev_' + e.id + '_' + (e.ph - 1), b);
    evSet(e);
    fzThumbs('v_th', 'ev_' + e.id, e.ph);
    toast('Foto guardada');
  };
  fzThumbs('v_th', 'ev_' + e.id, e.ph || 0);
}
