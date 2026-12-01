/* Estructura: organigrama, zonas, secciones, promotores, metas y búsqueda. */

const ORG = _D.org || { zones: [], cas: {} };
S.org = S.org || { p: {}, c: {} };
const AREAS = [
  ['cg', 'Coordinación general', 'Operación diaria y enlace con el partido'],
  ['a_ter', 'Territorio', '4 zonas, seccionales y promotores'],
  ['a_ges', 'Gestión ciudadana', 'Seguimiento a gestorías de calle'],
  ['a_com', 'Comunicación', 'Redes, prensa, fotos y mensaje del día'],
  ['a_dv', 'Defensa del voto', 'Representantes generales y de casilla'],
  ['a_log', 'Logística', 'Transporte, materiales, agenda, mercaditos'],
  ['a_dat', 'Datos y app', 'Respaldos, reportes y metas'],
];
const casOf = (s) => ORG.cas[s] || ORG.cas[String(s)] || 0,
  prNeed = (s) => Math.ceil((SB[s] ? SB[s].meta : 0) / 10),
  rcNeed = (s) => 2 * casOf(s);
const ZN = ORG.zones.map((z, i) => {
  const cas = z.secs.reduce((a, s) => a + casOf(s), 0);
  return {
    i,
    n: z.n,
    secs: z.secs.slice().sort((a, b) => a - b),
    cas,
    rg: Math.ceil(cas / 10),
    ln: z.secs.reduce((a, s) => a + (SB[s] ? SB[s].ln : 0), 0),
    meta: z.secs.reduce((a, s) => a + (SB[s] ? SB[s].meta : 0), 0),
  };
});
const zoneOf = (s) => ZN.find((z) => z.secs.indexOf(+s) >= 0);
const op = (k) => S.org.p[k] || null,
  oc = (k) => +S.org.c[k] || 0,
  has = (k) => !!(op(k) && op(k).n);
function orgTot() {
  const r = { dir: [0, AREAS.length + 1], zon: [0, ZN.length], sec: [0, 0], pro: [0, 0], rg: [0, 0], rc: [0, 0] };
  AREAS.forEach((a) => {
    if (has(a[0])) r.dir[0]++;
  });
  if (has('sup')) r.dir[0]++;
  ZN.forEach((z) => {
    if (has('z' + z.i)) r.zon[0]++;
    r.rg[1] += z.rg;
    for (let j = 0; j < z.rg; j++) if (has('rg' + z.i + '_' + j)) r.rg[0]++;
    z.secs.forEach((s) => {
      r.sec[1]++;
      if (has('s' + s)) r.sec[0]++;
      r.pro[1] += prNeed(s);
      r.pro[0] += Math.min(oc('pr' + s), prNeed(s));
      r.rc[1] += rcNeed(s);
      r.rc[0] += Math.min(oc('rc' + s), rcNeed(s));
    });
  });
  return r;
}
function ctr(k, label, need, hint) {
  return (
    '<h3>' +
    label +
    '</h3><div class="row octr"><button class="btn sec" data-c="' +
    k +
    '" data-d="-1">−</button><input id="c_' +
    k +
    '" type="number" min="0" inputmode="numeric" value="' +
    oc(k) +
    '"><button class="btn sec" data-c="' +
    k +
    '" data-d="1">＋</button><span class="mut">de ' +
    need +
    '</span></div><div class="mut">' +
    hint +
    '</div>'
  );
}
/* una sola fuente para representantes de casilla: los nombres capturados en Día D */
function rcSync() {
  const m = {};
  CASL.forEach((c) => {
    const x = cg(c.id);
    m[c.s] = (m[c.s] || 0) + (x.np ? 1 : 0) + (x.ns ? 1 : 0);
  });
  Object.values(SB).forEach((x) => {
    S.org.c['rc' + x.s] = m[x.s] || 0;
  });
}
function slot(k, role, sub, big) {
  const p = op(k),
    has_ = p && p.n;
  return (
    '<div class="oslot v2' +
    (big ? ' big' : '') +
    (has_ ? '' : ' empty') +
    '" data-k="' +
    k +
    '" data-r="' +
    esc(role) +
    '"><i class="oav">' +
    (has_ ? esc(ini(p.n)) : svgIc('plus')) +
    '</i><div><span class="orole">' +
    esc(role) +
    '</span><b class="oname">' +
    (has_ ? esc(p.n) : 'Sin asignar') +
    '</b>' +
    (sub ? '<em class="osub">' + sub + '</em>' : '') +
    '</div></div>'
  );
}
function orgCsv() {
  rcSync();
  /* parte 1 · viene de: estructura y panel deslizable */
  parte1: {
    const rows = [['Nivel', 'Zona', 'Seccion', 'Puesto', 'Nombre', 'Telefono', 'Registrados', 'Requeridos']],
      P = (k) => op(k) || {};
    rows.push(['Direccion', '', '', 'Candidato propietario', 'Jorge Espronceda', '', '', '']);
    rows.push(['Direccion', '', '', 'Planilla (síndicos y regidores)', P('sup').n || '', P('sup').t || '', '', '']);
    AREAS.forEach((a) => rows.push(['Direccion', '', '', a[1], P(a[0]).n || '', P(a[0]).t || '', '', '']));
    ZN.forEach((z) => {
      rows.push(['Zona', z.n, '', 'Coordinacion de zona', P('z' + z.i).n || '', P('z' + z.i).t || '', '', '']);
      for (let j = 0; j < z.rg; j++)
        rows.push([
          'Defensa del voto',
          z.n,
          '',
          'Representante general ' + (j + 1),
          P('rg' + z.i + '_' + j).n || '',
          P('rg' + z.i + '_' + j).t || '',
          '',
          '',
        ]);
      z.secs.forEach((s) => {
        rows.push(['Seccion', z.n, pad(s), 'Coordinacion seccional', P('s' + s).n || '', P('s' + s).t || '', '', '']);
        rows.push(['Seccion', z.n, pad(s), 'Promotores', '', '', oc('pr' + s), prNeed(s)]);
        rows.push(['Seccion', z.n, pad(s), 'Representantes de casilla', '', '', oc('rc' + s), rcNeed(s)]);
      });
    });
    shareFile(
      'estructura_STGO2027.csv',
      '﻿' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'),
      'text/csv',
    );
  }
}
/* ---------- Estructura: organigrama, zonas, secciones, metas y búsqueda, en el panel ---------- */
let estv = { v: 'est' };
function openEst(v) {
  if (!can('estructura')) {
    toast('Tu usuario no tiene acceso a la estructura');
    return;
  }
  estv = v || { v: 'est' };
  closeModal();
  tab = 'est';
  render();
  if (panel.getBoundingClientRect().height < 140 && window.__sheet) window.__sheet('mid');
}
function estGo(v) {
  estv = v;
  render();
}
function estBack() {
  estGo(estv.back || (estv.v === 'sec' && zoneOf(estv.s) ? { v: 'zona', z: zoneOf(estv.s).i } : { v: 'est' }));
}
function rEst() {
  rcSync();
  const v = estv.v,
    pc = (a, b) => (b ? Math.min(100, Math.round((100 * a) / b)) : 0);
  let h = '';
  const mini = (l, a, b, c) =>
    '<div class="omini"><span>' +
    l +
    '</span><b>' +
    fmt(a) +
    '<small> / ' +
    fmt(b) +
    '</small></b><div class="obar"><i style="width:' +
    pc(a, b) +
    '%;background:' +
    c +
    '"></i></div></div>';
  const nav =
    '<div class="chips estnav">' +
    [
      ['est', 'building', 'Organigrama'],
      ['metas', 'target', 'Metas'],
      ['bus', 'search', 'Buscar sección'],
    ]
      .map((c) => '<button data-ev="' + c[0] + '" class="' + (v === c[0] ? 'on' : '') + '">' + svgIc(c[1]) + ' ' + c[2] + '</button>')
      .join('') +
    '</div>';
  const back = (l) => '<button class="btn sec sm bk2" id="oback">' + svgIc('chev', 'flip') + ' ' + l + '</button>';
  if (v === 'est') {
    const t = orgTot(),
      tot = t.dir[0] + t.zon[0] + t.sec[0] + t.rg[0],
      need = t.dir[1] + t.zon[1] + t.sec[1] + t.rg[1];
    h =
      '<h1>Estructura</h1>' +
      nav +
      '<div class="ddhero">' +
      ring(tot / need, '#c8102e', pc(tot, need) + '%', 'cubierto') +
      '<div><b>' +
      fmt(tot) +
      ' de ' +
      fmt(need) +
      ' puestos de mando</b><span>Dirección ' +
      t.dir[0] +
      '/' +
      t.dir[1] +
      ' · Zonas ' +
      t.zon[0] +
      '/' +
      t.zon[1] +
      ' · Seccionales ' +
      t.sec[0] +
      '/' +
      t.sec[1] +
      ' · Generales ' +
      t.rg[0] +
      '/' +
      t.rg[1] +
      '</span></div></div>' +
      '<div class="omn">' +
      mini('Promotores (1 por cada 10 votos)', t.pro[0], t.pro[1], '#009a44') +
      mini('Representantes de casilla', t.rc[0], t.rc[1], '#ce1126') +
      '</div>' +
      '<h2>Dirección <span class="mut">toca un puesto para poner nombre y teléfono</span></h2><div class="otree"><div class="oslot v2 big cand"><i class="oav dvav">' +
      DVSVG +
      '</i><div><span class="orole">Candidato · Presidencia municipal de Santiago</span><b class="oname">Jorge Espronceda</b><em class="osub">PRI · Fuerza y Corazón por Nuevo León</em></div></div><div class="oline"></div>' +
      slot('sup', 'Planilla (síndicos y regidores)', 'Planilla de Jorge', true) +
      '<div class="oline"></div>' +
      slot('cg', 'Coordinación general', AREAS[0][2], true) +
      '<div class="oline"></div><div class="ogrid">' +
      AREAS.slice(1)
        .map((a) => slot(a[0], a[1], a[2]))
        .join('') +
      '</div></div>' +
      '<h2>Territorio <span class="mut">4 zonas · toca una para ver sus secciones</span></h2>' +
      ZN.map((z) => {
        let sc = 0,
          pr = 0,
          pn = 0;
        z.secs.forEach((s) => {
          if (has('s' + s)) sc++;
          pn += prNeed(s);
          pr += Math.min(oc('pr' + s), prNeed(s));
        });
        const zc = op('z' + z.i),
          ok_ = zc && zc.n;
        return (
          '<div class="ozona v2" data-z="' +
          z.i +
          '"><div class="ozh"><i class="oav' +
          (ok_ ? '' : ' emp') +
          '">' +
          (ok_ ? esc(ini(zc.n)) : svgIc('plus')) +
          '</i><div><b>Zona ' +
          (z.i + 1) +
          ' · ' +
          esc(z.n) +
          '</b><span>' +
          (ok_ ? esc(zc.n) : '<em class="warn">Sin coordinador de zona</em>') +
          '</span></div>' +
          svgIc('chev') +
          '</div><div class="ozs"><span>' +
          z.secs.length +
          ' secciones</span><span>' +
          fmt(z.ln) +
          ' electores</span><span>meta ' +
          fmt(z.meta) +
          '</span><span>' +
          z.cas +
          ' casillas</span></div><div class="omn">' +
          mini('Seccionales', sc, z.secs.length, '#c8102e') +
          mini('Promotores', pr, pn, '#009a44') +
          '</div></div>'
        );
      }).join('') +
      '<h2>Defensa del voto <span class="mut">Día D</span></h2><div class="card"><div class="omn">' +
      mini('Representantes generales', t.rg[0], t.rg[1], '#ce1126') +
      mini('De casilla', t.rc[0], t.rc[1], '#ce1126') +
      '</div><div class="mut" style="margin-top:6px">Los generales se asignan dentro de cada zona. Los de casilla se cargan en Día D → Preparación (se pueden pegar desde Excel).</div>' +
      (can('diad') ? '<button class="btn sec sm" id="ogodd" style="margin-top:8px">' + svgIc('ballot') + ' Ir a Día D</button>' : '') +
      '</div>' +
      '<button class="btn sec" id="ocsv">' +
      svgIc('share') +
      ' Compartir estructura (CSV)</button>';
  } else if (v === 'zona') {
    const z = ZN[estv.z];
    h =
      back('Estructura') +
      '<h1>Zona ' +
      (z.i + 1) +
      ' · ' +
      esc(z.n) +
      '</h1>' +
      slot('z' + z.i, 'Coordinación de zona', z.secs.length + ' secciones · meta ' + fmt(z.meta) + ' votos', true) +
      '<h2>Representantes generales <span class="mut">' +
      z.rg +
      ' · uno por cada 10 casillas</span></h2><div class="ogrid">' +
      Array.from({ length: z.rg }, (_, j) => slot('rg' + z.i + '_' + j, 'General ' + (j + 1), '')).join('') +
      '</div>' +
      '<h2>Secciones <span class="mut">' +
      z.secs.length +
      ' · toca una para asignar</span></h2>' +
      z.secs
        .map((s) => {
          const x = SB[s],
            p = op('s' + s),
            pn = prNeed(s),
            rn = rcNeed(s),
            pr = Math.min(oc('pr' + s), pn),
            rc = Math.min(oc('rc' + s), rn);
          return (
            '<div class="item osec v2" data-s="' +
            s +
            '"><i class="oav sm' +
            (p && p.n ? '' : ' emp') +
            '" style="--c:' +
            CAT[x.cat].c +
            '">' +
            (p && p.n ? esc(ini(p.n)) : pad(s).slice(-2)) +
            '</i><div style="flex:1;min-width:0"><div class="t">' +
            pad(s) +
            ' · ' +
            (p && p.n ? esc(p.n) : '<span class="warn">sin seccional</span>') +
            '</div><div class="m">' +
            esc((x.col || '').split(',')[0]) +
            ' · meta ' +
            fmt(x.meta) +
            '</div><div class="osb"><span>Promotores ' +
            pr +
            '/' +
            pn +
            '</span><div class="obar"><i style="width:' +
            pc(pr, pn) +
            '%;background:#009a44"></i></div><span>Casilla ' +
            rc +
            '/' +
            rn +
            '</span><div class="obar"><i style="width:' +
            pc(rc, rn) +
            '%;background:#ce1126"></i></div></div></div>' +
            svgIc('chev') +
            '</div>'
          );
        })
        .join('');
  } else if (v === 'sec') {
    const s = estv.s,
      x = SB[s],
      p = op('s' + s) || {},
      z = zoneOf(s),
      rn = rcNeed(s),
      rc = Math.min(oc('rc' + s), rn),
      b = estv.back,
      tel = String(p.t || '')
        .replace(/\D/g, '')
        .slice(-10);
    h =
      back(
        b && b.v === 'bus'
          ? 'Buscar'
          : b && b.v === 'metas'
            ? 'Metas'
            : b && b.v === 'est'
              ? 'Estructura'
              : z
                ? 'Zona ' + (z.i + 1)
                : 'Estructura',
      ) +
      '<h1>Sección ' +
      pad(s) +
      '</h1><div class="mut" style="margin:-4px 0 8px">' +
      CAT[x.cat].n +
      ' · ' +
      esc((x.col || '').split(',').slice(0, 2).join(',')) +
      '</div>' +
      '<div class="ddk"><div><b>' +
      fmt(x.ln) +
      '</b><span>electores</span></div><div><b>' +
      fmt(x.meta) +
      '</b><span>meta 2027</span></div><div><b>+' +
      fmt(x.delta) +
      '</b><span>por sumar</span></div><div><b>' +
      casOf(s) +
      '</b><span>casillas</span></div></div>' +
      '<h2>Coordinador(a) seccional</h2><div class="cq2"><input id="on" placeholder="Nombre" value="' +
      esc(p.n || '') +
      '"><input id="ot" type="tel" inputmode="tel" placeholder="Teléfono" value="' +
      esc(p.t || '') +
      '"></div>' +
      (tel
        ? '<div class="sgcall" style="margin-top:6px"><a class="sgc1" href="tel:' +
          tel +
          '">' +
          svgIc('phone') +
          ' Llamar</a><a class="sgc2" target="_blank" rel="noopener" href="https://wa.me/52' +
          tel +
          '">' +
          svgIc('msg') +
          ' WhatsApp</a></div>'
        : '') +
      ctr('pr' + s, 'Promotores registrados', prNeed(s), 'Meta: 1 promotor por cada 10 votos de la meta') +
      '<h2>Representantes de casilla</h2><div class="card"><div class="row" style="justify-content:space-between"><span>' +
      casOf(s) +
      ' casillas × 2</span><b>' +
      rc +
      ' <span class="mut">/ ' +
      rn +
      '</span></b></div><div class="obar"><i style="width:' +
      pc(rc, rn) +
      '%;background:#ce1126"></i></div>' +
      (can('diad')
        ? '<button class="btn sec sm" id="ogocas" style="margin-top:6px">' + svgIc('ballot') + ' Asignar en Día D</button>'
        : '') +
      '</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" id="osave">Guardar</button><button class="btn sec" id="omap">' +
      svgIc('map') +
      ' Ver en mapa</button></div>';
  } else if (v === 'per') {
    const p = op(estv.k) || {},
      tel = String(p.t || '')
        .replace(/\D/g, '')
        .slice(-10);
    h =
      back('Volver') +
      '<h1>' +
      esc(estv.r) +
      '</h1><div class="mut" style="margin:-4px 0 8px">Anota quién es responsable y su teléfono.</div>' +
      '<input id="on" placeholder="Nombre" value="' +
      esc(p.n || '') +
      '"><input id="ot" type="tel" inputmode="tel" placeholder="Teléfono (10 dígitos)" value="' +
      esc(p.t || '') +
      '"><textarea id="onote" rows="2" placeholder="Notas (opcional)">' +
      esc(p.x || '') +
      '</textarea>' +
      (tel
        ? '<div class="sgcall" style="margin:6px 0"><a class="sgc1" href="tel:' +
          tel +
          '">' +
          svgIc('phone') +
          ' Llamar</a><a class="sgc2" target="_blank" rel="noopener" href="https://wa.me/52' +
          tel +
          '">' +
          svgIc('msg') +
          ' WhatsApp</a></div>'
        : '') +
      '<div class="row"><button class="btn" id="osave">Guardar</button>' +
      (p.n ? '<button class="btn sec" id="odel">Quitar</button>' : '') +
      '</div>';
  } else if (v === 'metas') {
    const L = Object.values(SB),
      M = L.reduce((a, x) => a + x.meta, 0),
      Dl = L.reduce((a, x) => a + x.delta, 0),
      base = L.reduce((a, x) => a + (x.fyc || 0), 0),
      top = L.slice()
        .sort((a, b) => b.delta - a.delta)
        .slice(0, 8),
      mx = top[0].delta;
    h =
      '<h1>Estructura</h1>' +
      nav +
      '<div class="fzhero"><div class="fzh1"><span>Meta 2027</span><b style="color:var(--acc)">' +
      fmt(M) +
      '</b><em>votos en ' +
      L.length +
      ' secciones</em></div><div class="omet"><i style="width:' +
      pc(base, M) +
      '%"></i><i class="p" style="width:' +
      (100 - pc(base, M)) +
      '%"></i></div><div class="omel"><span><i style="background:#c8102e"></i>Votos 2024: <b>' +
      fmt(base) +
      '</b></span><span><i class="p"></i>Por sumar: <b>+' +
      fmt(Dl) +
      '</b></span></div></div>' +
      '<h2>Por zona</h2>' +
      ZN.map((z) => {
        const d = z.secs.reduce((a, s) => a + (SB[s] ? SB[s].delta : 0), 0);
        return (
          '<div class="ozm" data-z="' +
          z.i +
          '"><div><b>Zona ' +
          (z.i + 1) +
          '</b><span>' +
          esc(z.n) +
          '</span></div><div class="obar"><i style="width:' +
          pc(z.meta - d, z.meta) +
          '%;background:#c8102e"></i></div><div class="ozn"><b>' +
          fmt(z.meta) +
          '</b><em>+' +
          fmt(d) +
          '</em></div></div>'
        );
      }).join('') +
      '<h2>Dónde hay más que sumar</h2>' +
      top
        .map(
          (x) =>
            '<div class="item osec v2" data-s="' +
            x.s +
            '"><i class="oav sm" style="--c:' +
            CAT[x.cat].c +
            '">' +
            pad(x.s).slice(-2) +
            '</i><div style="flex:1;min-width:0"><div class="t">' +
            pad(x.s) +
            ' · ' +
            esc((x.col || '').split(',')[0]) +
            '</div><div class="obar" style="margin:5px 0 2px"><i style="width:' +
            pc(x.delta, mx) +
            '%;background:#f29900"></i></div><div class="m">meta ' +
            fmt(x.meta) +
            '</div></div><b class="opl">+' +
            fmt(x.delta) +
            '</b></div>',
        )
        .join('');
  } else if (v === 'bus') {
    h =
      '<h1>Estructura</h1>' +
      nav +
      '<input id="oq" inputmode="search" placeholder="Número de sección o colonia. Ej. 2101 o El Barro" value="' +
      esc(estv.q || '') +
      '"><div id="oqr"></div>';
  }
  panel.innerHTML = '<div class="estw">' + h + '</div>';
  bindEst();
}
function bindEst() {
  const q = (s, f) => panel.querySelectorAll(s).forEach(f),
    v = estv.v;
  q('.estnav button', (b) => (b.onclick = () => estGo({ v: b.dataset.ev })));
  q('.oslot[data-k]', (e) => (e.onclick = () => estGo({ v: 'per', k: e.dataset.k, r: e.dataset.r, back: estv })));
  q('.ozona', (e) => (e.onclick = () => estGo({ v: 'zona', z: +e.dataset.z })));
  q('.ozm', (e) => (e.onclick = () => estGo({ v: 'zona', z: +e.dataset.z })));
  q('.osec', (e) => (e.onclick = () => estGo({ v: 'sec', s: +e.dataset.s, back: estv })));
  q(
    '[data-c]',
    (b) =>
      (b.onclick = () => {
        const i = $('c_' + b.dataset.c);
        i.value = Math.max(0, (+i.value || 0) + +b.dataset.d);
      }),
  );
  const bk = $('oback');
  if (bk) bk.onclick = estBack;
  const sv = $('osave');
  if (sv)
    sv.onclick = () => {
      const n = $('on').value.trim(),
        t = $('ot').value.trim(),
        k = v === 'sec' ? 's' + estv.s : estv.k;
      if (n || t) S.org.p[k] = { n, t, x: $('onote') ? $('onote').value.trim() : (S.org.p[k] || {}).x || '' };
      else delete S.org.p[k];
      if (v === 'sec') {
        const i = $('c_pr' + estv.s);
        if (i) S.org.c['pr' + estv.s] = Math.max(0, +i.value || 0);
      }
      save(true);
      toast('Guardado');
      estBack();
    };
  const dl = $('odel');
  if (dl)
    dl.onclick = () => {
      delete S.org.p[estv.k];
      save(true);
      estBack();
    };
  const mp = $('omap');
  if (mp)
    mp.onclick = () => {
      const x = SB[estv.s];
      sel = x;
      fitBounds(x.rings[0], 0.3);
      showPop(x);
      reqDraw();
    };
  const cs = $('ocsv');
  if (cs) cs.onclick = orgCsv;
  const gd = $('ogodd');
  if (gd)
    gd.onclick = () => {
      ddv = 'prep';
      tab = 'dd';
      render();
    };
  const gc = $('ogocas');
  if (gc)
    gc.onclick = () => {
      ddf = { z: 'all', st: 'all', q: pad(estv.s) };
      ddv = 'cas';
      tab = 'dd';
      render();
    };
  const oq = $('oq');
  if (oq) {
    const go = () => {
      const s = oq.value.trim().toUpperCase();
      estv.q = oq.value;
      const r =
        s.length < 2
          ? []
          : Object.values(SB)
              .filter((x) => pad(x.s).indexOf(s) >= 0 || (x.col || '').toUpperCase().indexOf(s) >= 0)
              .slice(0, 20);
      $('oqr').innerHTML =
        r
          .map((x) => {
            const p = op('s' + x.s);
            return (
              '<div class="item osec v2" data-s="' +
              x.s +
              '"><i class="oav sm' +
              (p && p.n ? '' : ' emp') +
              '" style="--c:' +
              CAT[x.cat].c +
              '">' +
              (p && p.n ? esc(ini(p.n)) : pad(x.s).slice(-2)) +
              '</i><div style="flex:1;min-width:0"><div class="t">' +
              pad(x.s) +
              ' · ' +
              (p && p.n ? esc(p.n) : 'sin seccional') +
              '</div><div class="m">' +
              esc((x.col || '').split(',').slice(0, 3).join(',')) +
              '</div></div>' +
              svgIc('chev') +
              '</div>'
            );
          })
          .join('') || (s.length >= 2 ? '<p class="mut">Sin resultados.</p>' : '<p class="mut">Escribe al menos 2 letras o números.</p>');
      $('oqr')
        .querySelectorAll('.osec')
        .forEach((e) => (e.onclick = () => estGo({ v: 'sec', s: +e.dataset.s, back: { v: 'bus', q: oq.value } })));
    };
    oq.oninput = go;
    go();
  }
}
