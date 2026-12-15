/* Estructura de campaña, en dos partes:
   · Coordinación: la estructura del candidato (candidato, planilla, coordinación general, áreas y coordinadores de zona).
   · Territorio: en cada sección, la pirámide seccional → manzaneras → promotores → promovidos.
   Cada persona cuenta como un voto; la meta de cada sección sale de su meta de votos 2027. */

const ORG = _D.org || { zones: [], cas: {} };
S.org = S.org || { p: {}, c: {} };
S.org.mz = S.org.mz || {};
const AREAS = [
  ['cg', 'Coordinación general', 'Operación diaria y enlace con el partido'],
  ['a_ter', 'Territorio', 'Zonas, seccionales y su pirámide'],
  ['a_ges', 'Gestión ciudadana', 'Seguimiento a gestorías de calle'],
  ['a_com', 'Comunicación', 'Redes, prensa, fotos y mensaje del día'],
  ['a_log', 'Logística', 'Transporte, materiales, agenda, mercaditos'],
  ['a_fin', 'Finanzas', 'Gastos, comprobantes y tope de campaña'],
  ['a_dv', 'Defensa del voto', 'Representantes generales y de casilla (en Día D)'],
];
const casOf = (s) => ORG.cas[s] || ORG.cas[String(s)] || 0,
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

/* ---------- datos de la pirámide ---------- */
const nid = () => Math.random().toString(36).slice(2, 9);
/* arreglo de datos viejos: ids, "manzana que cubre" pasa a calle, promovidos sueltos a "sin promotor" */
Object.values(S.org.mz).forEach((L) =>
  L.forEach((m) => {
    m.id = m.id || nid();
    if (m.mz && !m.dir) m.dir = m.mz;
    delete m.mz;
    if (m.pr && m.pr.length) (m.pt = m.pt || []).push({ n: 'Sin promotor asignado', x: 1, pr: m.pr });
    delete m.pr;
    (m.pt || []).forEach((p) => {
      p.id = p.id || nid();
      (p.pr || []).forEach((v) => (v.id = v.id || nid()));
    });
  }),
);
const mzOf = (s) => S.org.mz['s' + s] || [],
  ptOf = (m) => (m && m.pt) || [],
  pvOf = (p) => (p && p.pr) || [],
  ptSec = (s) => mzOf(s).reduce((a, m) => a + ptOf(m).filter((p) => !p.x).length, 0),
  prOf = (m) => ptOf(m).reduce((a, p) => a.concat(pvOf(p)), []),
  prSec = (s) => mzOf(s).reduce((a, m) => a + prOf(m).length, 0);
/* metas de la sección: todos son voto. Cada promotor trae 10 promovidos (11 votos),
   cada manzanera 10 promotores (111 votos) y el seccional suma 1. */
function secNeed(s) {
  const V = (SB[s] && SB[s].meta) || 0;
  if (!V) return { V: 0, sc: 0, mz: 0, pt: 0, pv: 0 };
  const mz = Math.max(1, Math.ceil((V - 1) / 111)),
    pt = Math.max(0, Math.ceil((V - 1 - mz) / 11)),
    pv = Math.max(0, V - 1 - mz - pt);
  return { V, sc: 1, mz, pt, pv };
}
function secHave(s) {
  const sc = has('s' + s) ? 1 : 0,
    mz = mzOf(s).length,
    pt = ptSec(s),
    pv = prSec(s);
  return { sc, mz, pt, pv, tot: sc + mz + pt + pv };
}
const secPct = (s) => {
  const n = secNeed(s);
  return n.V ? Math.min(100, Math.round((100 * secHave(s).tot) / n.V)) : 0;
};
const secCol = (p) => (p >= 90 ? '#1a9d2b' : p >= 30 ? '#f29900' : '#d93025');
const prNeed = (s) => secNeed(s).pt;
function prCount(s) {
  try {
    return ptSec(s) || oc('pr' + s);
  } catch (e) {
    return +((S.org.c || {})['pr' + s]) || 0;
  }
}
/* las casas de seccionales y manzaneras solo se guardan en el servidor seguro, con permiso y vistas solo por estructura */
const casasOn = () => !!(window.SRV && window.SRV.casas);
function casaBtn(k) {
  return (
    '<button class="ocasa" data-casa="' +
    esc(k) +
    '" ' +
    (casasOn() ? '' : 'aria-disabled="true"') +
    '>' +
    svgIc('home') +
    (casasOn() ? ' Marcar su casa' : ' Su casa en el mapa') +
    '</button>'
  );
}

/* ---------- cada quien su rama ---------- */
/* seccional, manzanera y promotor solo ven lo suyo; la coordinación ve todo */
function rama() {
  const u = curUser();
  if (!u || !/^c[456]$/.test(u.rol) || !u.rama) return null;
  return u.rama;
}

/* ---------- totales para el resto de la app ---------- */
function orgTot() {
  const r = { dir: [0, AREAS.length + 1], zon: [0, ZN.length], sec: [0, 0], mz: [0, 0], pro: [0, 0], pv: [0, 0], tot: [0, 0], rg: [0, 0], rc: [0, 0] };
  AREAS.forEach((a) => {
    if (has(a[0])) r.dir[0]++;
  });
  if (has('sup')) r.dir[0]++;
  ZN.forEach((z) => {
    if (has('z' + z.i)) r.zon[0]++;
    r.rg[1] += z.rg;
    for (let j = 0; j < z.rg; j++) if (has('rg' + z.i + '_' + j)) r.rg[0]++;
    z.secs.forEach((s) => {
      const n = secNeed(s),
        h = secHave(s);
      r.sec[1]++;
      r.sec[0] += h.sc;
      r.mz[1] += n.mz;
      r.mz[0] += Math.min(h.mz, n.mz);
      r.pro[1] += n.pt;
      r.pro[0] += Math.min(prCount(s), n.pt);
      r.pv[1] += n.pv;
      r.pv[0] += Math.min(h.pv, n.pv);
      r.tot[1] += n.V;
      r.tot[0] += Math.min(h.tot, n.V);
      r.rc[1] += rcNeed(s);
      r.rc[0] += Math.min(oc('rc' + s), rcNeed(s));
    });
  });
  return r;
}
/* representantes de casilla: salen de los nombres capturados en Día D */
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
function orgCsv() {
  const rows = [['Parte', 'Zona', 'Seccion', 'Puesto', 'Nombre', 'Telefono', 'Calle y numero', 'Tiene', 'Meta']],
    P = (k) => op(k) || {};
  rows.push(['Coordinacion', '', '', 'Candidato', 'Jorge Espronceda', '', '', '', '']);
  rows.push(['Coordinacion', '', '', 'Planilla', P('sup').n || '', P('sup').t || '', P('sup').dir || '', '', '']);
  AREAS.forEach((a) => rows.push(['Coordinacion', '', '', a[1], P(a[0]).n || '', P(a[0]).t || '', P(a[0]).dir || '', '', '']));
  ZN.forEach((z) => rows.push(['Coordinacion', 'Zona ' + (z.i + 1), '', 'Coordinador de zona', P('z' + z.i).n || '', P('z' + z.i).t || '', P('z' + z.i).dir || '', '', '']));
  ZN.forEach((z) =>
    z.secs.forEach((s) => {
      const n = secNeed(s),
        h = secHave(s),
        sc = P('s' + s);
      rows.push(['Territorio', 'Zona ' + (z.i + 1), pad(s), 'Seccional', sc.n || '', sc.t || '', sc.dir || '', h.tot + ' votos', n.V]);
      mzOf(s).forEach((m) => {
        rows.push(['Territorio', 'Zona ' + (z.i + 1), pad(s), 'Manzanera', m.n || '', m.t || '', m.dir || '', ptOf(m).filter((x) => !x.x).length + ' promotores', 10]);
        ptOf(m).forEach((p) =>
          rows.push(['Territorio', 'Zona ' + (z.i + 1), pad(s), 'Promotor · ' + (m.n || ''), p.x ? 'Sin promotor asignado' : p.n || '', p.t || '', p.dir || '', pvOf(p).length + ' promovidos', 10]),
        );
      });
    }),
  );
  shareFile('estructura_STGO2027.csv', '﻿' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
}

/* ---------- navegación ---------- */
let estv = { v: 'est' };
function openEst(v) {
  if (!can('estructura')) {
    toast('Tu usuario no tiene acceso a la estructura');
    return;
  }
  estv = v || { v: rama() ? 'ter' : 'est' };
  if (/^(metas|bus|zona)$/.test(estv.v)) estv = { v: 'ter', q: estv.q };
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
  estGo(estv.back || { v: estv.v === 'per' && /^s\d/.test(estv.k || '') ? 'sec' : estv.v === 'sec' ? 'ter' : 'est', s: estv.s });
}

/* ---------- pantallas ---------- */
function slot(k, role, sub, big) {
  const p = op(k),
    ok = p && p.n;
  return (
    '<button class="oslot v2' +
    (big ? ' big' : '') +
    (ok ? '' : ' empty') +
    '" data-k="' +
    k +
    '" data-r="' +
    esc(role) +
    '"><i class="oav">' +
    (ok ? esc(ini(p.n)) : svgIc('plus')) +
    '</i><span><span class="orole">' +
    esc(role) +
    '</span><b class="oname">' +
    (ok ? esc(p.n) : 'Sin asignar') +
    '</b>' +
    (sub ? '<em class="osub">' + sub + '</em>' : '') +
    '</span></button>'
  );
}
/* pirámide de colores: cada nivel con lo que hay contra la meta */
function pyrBar(L, click) {
  return (
    '<div class="pyr">' +
    L.map(
      (l, i) =>
        '<' +
        (click ? 'button data-pyl="' + l[0] + '"' : 'div') +
        ' class="pyl' +
        (l[3] && l[2] / l[3] >= 0.55 ? ' full' : '') +
        '" style="--c:' +
        l[4] +
        ';--w:' +
        (40 + (i + 1) * 15) +
        '%;--p:' +
        (l[3] ? Math.min(100, Math.round((100 * l[2]) / l[3])) : 0) +
        '%"><b>' +
        fmt(l[2]) +
        '<small>/' +
        fmt(l[3]) +
        '</small></b><span>' +
        l[1] +
        '</span></' +
        (click ? 'button' : 'div') +
        '>',
    ).join('') +
    '</div>'
  );
}
function rEst() {
  rcSync();
  const v = estv.v,
    R = rama();
  let h = '';
  const nav = R
    ? ''
    : '<div class="chips estnav">' +
      [
        ['est', 'users', 'Coordinación'],
        ['ter', 'map', 'Territorio'],
      ]
        .map((c) => '<button data-ev="' + c[0] + '" class="' + ((v === c[0] || (c[0] === 'ter' && v === 'sec')) ? 'on' : '') + '">' + svgIc(c[1]) + ' ' + c[2] + '</button>')
        .join('') +
      '</div>';
  const back = (l) => '<button class="btn sec sm bk2" id="oback">' + svgIc('chev', 'flip') + ' ' + l + '</button>';
  if (v === 'est' && !R) {
    const t = orgTot(),
      dirOk = t.dir[0] + t.zon[0],
      dirN = t.dir[1] + t.zon[1];
    h =
      '<h1>Estructura</h1>' +
      nav +
      '<div class="ddhero">' +
      ring(dirOk / dirN, '#c8102e', vPc(dirOk, dirN) + '%', 'completa') +
      '<div><b>' +
      dirOk +
      ' de ' +
      dirN +
      ' puestos de coordinación</b><span>Toca un puesto para poner nombre, teléfono y calle</span></div></div>' +
      '<div class="otree"><div class="oslot v2 big cand"><i class="oav dvav">' +
      DVSVG +
      '</i><span><span class="orole">Candidato · Presidencia municipal de Santiago</span><b class="oname">Jorge Espronceda</b><em class="osub">PRI · Fuerza y Corazón por Nuevo León</em></span></div><div class="oline"></div>' +
      slot('sup', 'Planilla (síndicos y regidores)', 'Planilla de Jorge', true) +
      '<div class="oline"></div>' +
      slot('cg', 'Coordinación general', AREAS[0][2], true) +
      '<div class="oline"></div><div class="ogrid">' +
      AREAS.slice(1)
        .map((a) => slot(a[0], a[1], a[2]))
        .join('') +
      '</div><div class="oline"></div><h2 class="ocz">Coordinadores de zona</h2><div class="ogrid">' +
      ZN.map((z) => slot('z' + z.i, 'Zona ' + (z.i + 1), z.secs.length + ' secciones · meta ' + fmt(z.meta) + ' votos')).join('') +
      '</div></div>' +
      (can('exportar') ? '<button class="btn sec" id="ocsv">' + svgIc('share') + ' Compartir estructura (CSV)</button>' : '');
  } else if (v === 'ter' || (v === 'est' && R)) {
    if (R && R.s && !estv.q) {
      estv = { v: 'sec', s: R.s };
      return rEst();
    }
    const t = orgTot(),
      q = (estv.q || '').trim();
    h =
      '<h1>Territorio</h1>' +
      nav +
      pyrBar(
        [
          ['sc', 'Seccionales', t.sec[0], t.sec[1], '#c8102e'],
          ['mz', 'Manzaneras', t.mz[0], t.mz[1], '#7b4fa0'],
          ['pt', 'Promotores', t.pro[0], t.pro[1], '#009a44'],
          ['pv', 'Promovidos', t.pv[0], t.pv[1], '#e8a200'],
        ],
        false,
      ) +
      '<div class="otot"><b>' +
      fmt(t.tot[0]) +
      '</b> votos en la estructura de <b>' +
      fmt(t.tot[1]) +
      '</b> de meta · ' +
      vPc(t.tot[0], t.tot[1]) +
      '%</div>' +
      '<div class="osrch">' +
      svgIc('search') +
      '<input id="oq" type="search" placeholder="Buscar nombre, teléfono o sección" value="' +
      esc(q) +
      '" autocomplete="off"></div><div id="oqr"></div>';
    if (!q) {
      h +=
        '<h2>Secciones <span class="mut">toca un cuadro</span></h2><div class="card ohm">' +
        ZN.map(
          (z) =>
            '<div class="ohz"><b>Zona ' +
            (z.i + 1) +
            (op('z' + z.i) && op('z' + z.i).n ? ' <span class="mut">· ' + esc(op('z' + z.i).n) + '</span>' : '') +
            '</b><div class="ohsq">' +
            z.secs
              .map((s) => {
                const p = secPct(s);
                return (
                  '<button class="ohc" data-s="' +
                  s +
                  '" style="--c:' +
                  secCol(p) +
                  ';--p:' +
                  p +
                  '%" aria-label="Sección ' +
                  pad(s) +
                  ', ' +
                  p +
                  '% de su meta"><b>' +
                  pad(s) +
                  '</b><i>' +
                  p +
                  '%</i></button>'
                );
              })
              .join('') +
            '</div></div>',
        ).join('') +
        '<div class="ohleg"><span><i style="background:#1a9d2b"></i>90% o más</span><span><i style="background:#f29900"></i>30 a 89%</span><span><i style="background:#d93025"></i>Menos de 30%</span></div></div>';
      /* los más atrasados primero */
      const S1 = Object.values(SB)
          .map((x) => ({ s: x.s, p: secPct(x.s), n: secNeed(x.s), h: secHave(x.s) }))
          .sort((a, b) => a.p - b.p || b.n.V - a.n.V)
          .slice(0, 8),
        Mz = [],
        Pt = [];
      Object.keys(S.org.mz).forEach((k) => {
        const s = +k.slice(1);
        mzOf(s).forEach((m) => {
          const np = ptOf(m).filter((x) => !x.x).length;
          if (np < 10) Mz.push({ s, m, np });
          ptOf(m).forEach((p) => {
            if (!p.x && pvOf(p).length < 10) Pt.push({ s, m, p, nv: pvOf(p).length });
          });
        });
      });
      h +=
        '<h2>Los más atrasados</h2><div class="card olate">' +
        S1.map(
          (r) =>
            '<button class="olr" data-s="' +
            r.s +
            '"><span class="olp" style="--c:' +
            secCol(r.p) +
            '">' +
            r.p +
            '%</span><span><b>Sección ' +
            pad(r.s) +
            '</b><em>' +
            fmt(r.h.tot) +
            ' de ' +
            fmt(r.n.V) +
            ' votos · ' +
            (has('s' + r.s) ? esc(op('s' + r.s).n) : 'sin seccional') +
            '</em></span>' +
            svgIc('chev') +
            '</button>',
        ).join('') +
        '</div>' +
        (Mz.length
          ? '<h3 class="oh3">Manzaneras con menos de 10 promotores</h3><div class="card olate">' +
            Mz.sort((a, b) => a.np - b.np)
              .slice(0, 6)
              .map(
                (r) =>
                  '<button class="olr" data-s="' + r.s + '" data-open="' + r.m.id + '"><span class="olp" style="--c:#7b4fa0">' + r.np + '/10</span><span><b>' + esc(r.m.n) + '</b><em>Sección ' + pad(r.s) + '</em></span>' + svgIc('chev') + '</button>',
              )
              .join('') +
            '</div>'
          : '') +
        (Pt.length
          ? '<h3 class="oh3">Promotores con menos de 10 promovidos</h3><div class="card olate">' +
            Pt.sort((a, b) => a.nv - b.nv)
              .slice(0, 6)
              .map(
                (r) =>
                  '<button class="olr" data-s="' +
                  r.s +
                  '" data-open="' +
                  r.m.id +
                  ',' +
                  r.p.id +
                  '"><span class="olp" style="--c:#009a44">' +
                  r.nv +
                  '/10</span><span><b>' +
                  esc(r.p.n) +
                  '</b><em>Sección ' +
                  pad(r.s) +
                  ' · manzanera ' +
                  esc(r.m.n) +
                  '</em></span>' +
                  svgIc('chev') +
                  '</button>',
              )
              .join('') +
            '</div>'
          : '');
    }
  } else if (v === 'sec') {
    const s = estv.s,
      x = SB[s],
      n = secNeed(s),
      hv = secHave(s);
    h =
      (R ? '' : back('Territorio')) +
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
      fmt(n.V) +
      '</b><span>meta de votos</span></div><div><b>' +
      fmt(hv.tot) +
      '</b><span>en la estructura</span></div><div><b style="color:' +
      secCol(secPct(s)) +
      '">' +
      secPct(s) +
      '%</b><span>de la meta</span></div></div>' +
      pyrBar(
        [
          ['sc', 'Seccional', hv.sc, 1, '#c8102e'],
          ['mz', 'Manzaneras', hv.mz, n.mz, '#7b4fa0'],
          ['pt', 'Promotores', hv.pt, n.pt, '#009a44'],
          ['pv', 'Promovidos', hv.pv, n.pv, '#e8a200'],
        ],
        true,
      ) +
      pyrTree(s, R) +
      (R ? '' : '<button class="btn sec" id="omap">' + svgIc('map') + ' Ver la sección en el mapa</button>');
  } else if (v === 'per') {
    const p = op(estv.k) || {},
      tel = String(p.t || '')
        .replace(/\D/g, '')
        .slice(-10);
    h =
      back('Volver') +
      '<h1>' +
      esc(estv.r) +
      '</h1><div class="mut" style="margin:-4px 0 8px">Nombre, teléfono y calle de quien está a cargo.</div>' +
      '<input id="on" placeholder="Nombre" value="' +
      esc(p.n || '') +
      '"><input id="ot" type="tel" inputmode="tel" placeholder="Teléfono (10 dígitos)" value="' +
      esc(p.t || '') +
      '"><input id="od" placeholder="Calle y número" value="' +
      esc(p.dir || '') +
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
      (/^s\d/.test(estv.k) ? '<div style="margin:4px 0 8px">' + casaBtn(estv.k) + '</div>' : '') +
      '<div class="row"><button class="btn" id="osave">Guardar</button>' +
      (p.n ? '<button class="btn sec" id="odel">Quitar</button>' : '') +
      '</div>';
  }
  panel.innerHTML = '<div class="estw">' + h + '</div>';
  bindEst();
}

/* ---------- árbol de la sección: se desdobla nivel por nivel ---------- */
function pyrTree(s, R) {
  let M = mzOf(s);
  const sc = op('s' + s),
    o = estv.op || {},
    ad = estv.ad || '',
    idx = (m) => mzOf(s).indexOf(m);
  if (R && R.m) M = M.filter((m) => m.id === R.m);
  const form = (k, fields, btn, consent) =>
    ad === k
      ? '<div class="pyf">' +
        fields.map((f) => '<input data-in="' + f[0] + '" placeholder="' + f[1] + '"' + (f[0] === 't' ? ' type="tel" inputmode="tel"' : '') + ' autocomplete="off">').join('') +
        (consent ? '<label class="sw"><input type="checkbox" data-in="ok"> Aceptó que guardemos su nombre y teléfono para la campaña</label>' : '') +
        '<div class="row"><button class="btn sm" data-save="' +
        k +
        '">Guardar</button><button class="btn sec sm" data-cancel="1">Cancelar</button></div></div>'
      : '<button class="pyadd" data-add="' + k + '">' + svgIc('plus') + ' ' + btn + '</button>';
  const F3 = (who) => [
    ['n', 'Nombre ' + who],
    ['t', 'Teléfono'],
    ['dir', 'Calle y número'],
  ];
  const tel = (t) => {
    const d = String(t || '')
      .replace(/\D/g, '')
      .slice(-10);
    return d ? '<a href="tel:' + d + '" aria-label="Llamar">' + svgIc('phone') + '</a><a href="https://wa.me/52' + d + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + svgIc('msg') + '</a>' : '';
  };
  const node = (k, cls, n, sub, count, open, kids) =>
    '<div class="pyn ' +
    cls +
    (open ? ' on' : '') +
    '"><div class="pyh" data-tg="' +
    k +
    '"><i class="oav sm">' +
    esc(ini(n || '?')) +
    '</i><div><b>' +
    esc(n || 'Sin nombre') +
    '</b><span class="mut">' +
    sub +
    '</span></div><em>' +
    count +
    '</em>' +
    svgIc('chev') +
    '</div>' +
    (open ? '<div class="pyk">' + kids + '</div>' : '') +
    '</div>';
  const rootOpen = o.root !== false;
  const canSc = !R,
    canMz = !R || !R.m,
    canPt = !R || !R.p;
  return (
    '<div class="pyt"><div class="pyn lv0' +
    (rootOpen ? ' on' : '') +
    '"><div class="pyh" data-tg="root"><i class="oav sm">' +
    (sc && sc.n ? esc(ini(sc.n)) : svgIc('plus')) +
    '</i><div><b>' +
    (sc && sc.n ? esc(sc.n) : 'Sin seccional') +
    '</b><span class="mut">Seccional' +
    (sc && sc.dir ? ' · ' + esc(sc.dir) : '') +
    ' · ' +
    mzOf(s).length +
    (mzOf(s).length === 1 ? ' manzanera' : ' manzaneras') +
    '</span></div>' +
    svgIc('chev') +
    '</div>' +
    (rootOpen
      ? '<div class="pyk">' +
        '<div class="pyacts">' +
        tel(sc && sc.t) +
        casaBtn('s' + s) +
        (canSc ? '<button class="pyed" data-per="s' + s + '">' + svgIc('pencil') + (sc && sc.n ? ' Editar seccional' : ' Poner seccional') + '</button>' : '') +
        '</div>' +
        M.map((m) => {
          const i = idx(m),
            km = 'm' + i;
          let P = ptOf(m);
          if (R && R.p) P = P.filter((p) => p.id === R.p);
          return node(
            km,
            'lv1',
            m.n,
            'Manzanera' + (m.dir ? ' · ' + esc(m.dir) : '') + (m.t ? ' · ' + esc(m.t) : ''),
            ptOf(m).filter((x) => !x.x).length + '/10 prom.',
            o[km] || (R && R.m),
            '<div class="pyacts">' +
              tel(m.t) +
              casaBtn('m' + s + '_' + m.id) +
              (canMz ? '<button class="pydel" data-del="' + km + '">Quitar</button>' : '') +
              '</div>' +
              P.map((pt) => {
                const j = ptOf(m).indexOf(pt),
                  kp = km + 'p' + j,
                  V = pvOf(pt);
                return node(
                  kp,
                  'lv2' + (pt.x ? ' sinp' : ''),
                  pt.n,
                  (pt.x ? 'Promovidos sin promotor' : 'Promotor') + (pt.dir ? ' · ' + esc(pt.dir) : '') + (pt.t ? ' · ' + esc(pt.t) : ''),
                  V.length + '/10 promov.',
                  o[kp] || (R && R.p),
                  '<div class="pyacts">' +
                    tel(pt.t) +
                    (pt.x || !canPt ? '' : '<button class="pydel" data-del="' + kp + '">Quitar</button>') +
                    '</div>' +
                    V.map(
                      (vv, q) =>
                        '<div class="pyv"><i>' +
                        esc(ini(vv.n || '?')) +
                        '</i><span>' +
                        esc(vv.n) +
                        (vv.dir ? '<small>' + esc(vv.dir) + '</small>' : '') +
                        (vv.by ? '<small class="pyby">Lo registró ' + esc(vv.by.split(' ')[0]) + (vv.at ? ' el ' + new Date(vv.at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '') + '</small>' : '') +
                        '</span><em>' +
                        esc(vv.t || '') +
                        '</em><button data-del="' +
                        kp +
                        'v' +
                        q +
                        '" aria-label="Quitar">' +
                        svgIc('x') +
                        '</button></div>',
                    ).join('') +
                    form(kp + 'v', F3('del promovido'), 'Agregar promovido', true),
                );
              }).join('') +
              (canPt ? form(km + 'p', F3('del promotor'), 'Agregar promotor') : ''),
          );
        }).join('') +
        (canMz ? form('m', F3('de la manzanera'), 'Agregar manzanera') : '') +
        '</div>'
      : '') +
    '</div></div><div class="mut pynote">Toca cada nombre para desdoblar el nivel de abajo. Cada manzanera lleva 10 promotores y cada promotor 10 promovidos. Las casas se marcan en el mapa cuando la app use el servidor seguro, con permiso de cada persona.</div>'
  );
}

/* ---------- acciones ---------- */
function bindEst() {
  const q = (sel, f) => panel.querySelectorAll(sel).forEach(f),
    v = estv.v,
    s = estv.s,
    keep = (f) => {
      const y = panel.scrollTop;
      f();
      rEst();
      panel.scrollTop = y;
    };
  q('.estnav button', (b) => (b.onclick = () => estGo({ v: b.dataset.ev })));
  q('.oslot[data-k]', (e) => (e.onclick = () => estGo({ v: 'per', k: e.dataset.k, r: e.dataset.r, back: { v: estv.v, s: estv.s } })));
  q('[data-per]', (e) => (e.onclick = () => estGo({ v: 'per', k: e.dataset.per, r: 'Seccional · sección ' + pad(s), back: { v: 'sec', s } })));
  q('.ohc[data-s], .olr[data-s]', (e) =>
    (e.onclick = () => {
      const op_ = { root: true },
        ids = (e.dataset.open || '').split(',').filter(Boolean),
        L = mzOf(+e.dataset.s);
      if (ids[0]) {
        const i = L.findIndex((m) => m.id === ids[0]);
        if (i >= 0) {
          op_['m' + i] = true;
          if (ids[1]) {
            const j = ptOf(L[i]).findIndex((p) => p.id === ids[1]);
            if (j >= 0) op_['m' + i + 'p' + j] = true;
          }
        }
      }
      estGo({ v: 'sec', s: +e.dataset.s, op: op_ });
    }),
  );
  const bk = $('oback');
  if (bk) bk.onclick = estBack;
  /* buscador */
  const oq = $('oq');
  if (oq) {
    const go = () => {
      const t = oq.value.trim().toLowerCase(),
        R = rama(),
        out = [];
      estv.q = oq.value;
      if (t.length >= 2) {
        const hit = (x) => x && ((x.n || '').toLowerCase().includes(t) || (x.t || '').replace(/\D/g, '').includes(t.replace(/\D/g, '') || '@@') || (x.dir || '').toLowerCase().includes(t));
        Object.values(SB).forEach((x) => {
          if (R && R.s && R.s !== x.s) return;
          if (pad(x.s).includes(t) || (x.col || '').toLowerCase().includes(t)) out.push(['Sección', pad(x.s) + ' · ' + (x.col || '').split(',')[0], x.s, '']);
          const sc = op('s' + x.s);
          if (hit(sc)) out.push(['Seccional', sc.n, x.s, '']);
          mzOf(x.s).forEach((m) => {
            if (hit(m)) out.push(['Manzanera', m.n, x.s, m.id]);
            ptOf(m).forEach((p) => {
              if (!p.x && hit(p)) out.push(['Promotor', p.n, x.s, m.id + ',' + p.id]);
              pvOf(p).forEach((vv) => {
                if (hit(vv)) out.push(['Promovido', vv.n, x.s, m.id + ',' + p.id]);
              });
            });
          });
        });
      }
      $('oqr').innerHTML =
        t.length < 2
          ? ''
          : out.length
            ? '<div class="card olate">' +
              out
                .slice(0, 30)
                .map((r) => '<button class="olr" data-s="' + r[2] + '" data-open="' + r[3] + '"><span class="olt">' + r[0] + '</span><span><b>' + esc(r[1]) + '</b><em>Sección ' + pad(r[2]) + '</em></span>' + svgIc('chev') + '</button>')
                .join('') +
              '</div>'
            : '<div class="mut" style="padding:8px 2px">Sin resultados</div>';
      bindEst2();
    };
    oq.oninput = () => {
      const had = !!estv.q;
      estv.q = oq.value;
      if (!!oq.value.trim() !== had) {
        const pos = oq.selectionStart;
        rEst();
        const o2 = $('oq');
        if (o2) {
          o2.focus();
          o2.setSelectionRange(pos, pos);
        }
      } else go();
    };
    if (oq.value.trim()) go();
  }
  /* persona de coordinación o seccional */
  const sv = $('osave');
  if (sv)
    sv.onclick = () => {
      const n = $('on').value.trim(),
        t = $('ot').value.trim(),
        k = estv.k;
      if (n || t) S.org.p[k] = { n, t, dir: $('od').value.trim(), x: $('onote').value.trim() };
      else delete S.org.p[k];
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
      const x = SB[s];
      sel = x;
      fitBounds(x.rings[0], 0.3);
      showPop(x);
      reqDraw();
    };
  const cs = $('ocsv');
  if (cs) cs.onclick = orgCsv;
  q('.ocasa', (b) =>
    (b.onclick = (ev) => {
      ev.stopPropagation();
      if (!casasOn()) {
        toast('Se activa al conectar el servidor seguro: así la casa queda protegida y solo la ve estructura');
        return;
      }
      casaPick(b.dataset.casa);
    }),
  );
  if (v !== 'sec') return;
  /* árbol */
  const path = (k) => {
    const m = k.match(/^m(\d+)(?:p(\d+))?(?:v(\d+))?$/);
    return m ? { i: +m[1], j: m[2] == null ? null : +m[2], v: m[3] == null ? null : +m[3] } : {};
  };
  estv.op = estv.op || {};
  q('[data-tg]', (e) =>
    (e.onclick = (ev) => {
      if (ev.target.closest('a,button')) return;
      const k = e.dataset.tg;
      keep(() => (estv.op[k] = k === 'root' ? estv.op[k] === false : !estv.op[k]));
    }),
  );
  q('[data-pyl]', (b) =>
    (b.onclick = () =>
      keep(() => {
        const L = b.dataset.pyl,
          M = mzOf(s);
        estv.op = { root: true };
        if (L === 'pt' || L === 'pv') M.forEach((m, i) => (estv.op['m' + i] = true));
        if (L === 'pv') M.forEach((m, i) => ptOf(m).forEach((p, j) => (estv.op['m' + i + 'p' + j] = true)));
      })),
  );
  q('[data-add]', (b) =>
    (b.onclick = () => {
      keep(() => (estv.ad = b.dataset.add));
      const i = panel.querySelector('.pyf [data-in="n"]');
      if (i) i.focus();
    }),
  );
  q('[data-cancel]', (b) => (b.onclick = () => keep(() => (estv.ad = ''))));
  q('[data-save]', (b) =>
    (b.onclick = () => {
      const k = b.dataset.save,
        box = b.closest('.pyf'),
        val = (n) => {
          const i = box.querySelector('[data-in="' + n + '"]');
          return i ? (i.type === 'checkbox' ? i.checked : i.value.trim()) : '';
        },
        n = val('n');
      if (!n) {
        toast('Escribe el nombre');
        return;
      }
      const L = (S.org.mz['s' + s] = S.org.mz['s' + s] || []),
        P = path(k.replace(/[pv]$/, ''));
      const rec = { id: nid(), n, t: val('t'), dir: val('dir'), by: meName(), at: Date.now() };
      const dup = orgDup(rec);
      if (dup && !confirm('Ya está en la estructura: ' + dup + '.\n\n¿Guardar de todos modos?')) {
        toast('No se guardó: ya estaba registrado');
        return;
      }
      if (k === 'm') L.push(rec);
      else if (/p$/.test(k)) {
        (L[P.i].pt = L[P.i].pt || []).push(rec);
        estv.op['m' + P.i] = true;
      } else if (/v$/.test(k)) {
        if (!val('ok')) {
          toast('Falta marcar que aceptó guardar sus datos');
          return;
        }
        rec.ok = Date.now();
        const pt = L[P.i].pt[P.j];
        (pt.pr = pt.pr || []).push(rec);
      }
      save(true);
      toast('Guardado');
      keep(() => (estv.ad = ''));
    }),
  );
  q('[data-del]', (b) =>
    (b.onclick = (ev) => {
      ev.stopPropagation();
      const P = path(b.dataset.del),
        L = mzOf(s);
      const nm = P.v != null ? L[P.i].pt[P.j].pr[P.v].n : P.j != null ? L[P.i].pt[P.j].n : L[P.i].n;
      if (!confirm('¿Quitar a ' + nm + (P.v == null ? ' y todo lo que tiene abajo' : '') + '?')) return;
      keep(() => {
        if (P.v != null) L[P.i].pt[P.j].pr.splice(P.v, 1);
        else if (P.j != null) L[P.i].pt.splice(P.j, 1);
        else L.splice(P.i, 1);
        if (!L.length) delete S.org.mz['s' + s];
        estv.op = { root: true };
        save(true);
      });
    }),
  );
}
/* resultados del buscador */
function bindEst2() {
  panel.querySelectorAll('#oqr .olr').forEach(
    (e) =>
      (e.onclick = () => {
        const ids = (e.dataset.open || '').split(',').filter(Boolean),
          L = mzOf(+e.dataset.s),
          o = { root: true };
        if (ids[0]) {
          const i = L.findIndex((m) => m.id === ids[0]);
          if (i >= 0) {
            o['m' + i] = true;
            if (ids[1]) {
              const j = ptOf(L[i]).findIndex((p) => p.id === ids[1]);
              if (j >= 0) o['m' + i + 'p' + j] = true;
            }
          }
        }
        estGo({ v: 'sec', s: +e.dataset.s, op: o, back: { v: 'ter', q: estv.q } });
      }),
  );
}
/* marcar la casa en el mapa (solo con servidor): se guarda en el servidor, nunca en el teléfono */
function casaPick(k) {
  pickOnMap(
    (p) => {
      try {
        window.SRV.casas.guardar(k, p[0], p[1]);
        toast('Casa marcada');
      } catch (e) {
        toast('No se pudo guardar la casa');
      }
      openEst(estv);
    },
    () => openEst(estv),
  );
}

/* ¿esta persona ya está en la estructura? por teléfono, o por nombre y domicilio */
function orgDup(r) {
  const nt = (t) => String(t || '').replace(/\D/g, '').slice(-10),
    nn = (t) =>
      String(t || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-z0-9 ]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    t = nt(r.t),
    n = nn(r.n),
    d = nn(r.dir);
  const same = (o) => (t.length === 10 && nt(o.t) === t) || (n && nn(o.n) === n && (!d || !nn(o.dir) || nn(o.dir) === d));
  for (const k in S.org.p || {}) {
    const o = S.org.p[k];
    if (o && o.n && same(o)) return o.n + (/^s\d+$/.test(k) ? ', seccional de la ' + pad(k.slice(1)) : ', en Coordinación');
  }
  for (const k in S.org.mz || {}) {
    const sec = pad(k.slice(1));
    for (const m of S.org.mz[k] || []) {
      if (same(m)) return m.n + ', manzanera en la ' + sec;
      for (const pt of m.pt || []) {
        if (!pt.x && same(pt)) return pt.n + ', promotor en la ' + sec;
        for (const v of pt.pr || []) if (same(v)) return v.n + ', promovido en la ' + sec + (pt.x ? '' : ' (de ' + String(pt.n || '').split(' ')[0] + ')');
      }
    }
  }
  return '';
}
